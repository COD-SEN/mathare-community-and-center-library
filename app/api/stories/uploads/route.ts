import { NextResponse } from 'next/server'
import {
  ACCEPTED_IMAGE_TYPES,
  IMAGE_MIME_EXTENSIONS,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_MB,
  STORY_SUBMISSIONS_BUCKET,
} from '@/lib/stories'
import { createAdminClient } from '@/lib/supabase/admin'
import { isSupabaseConfigured } from '@/lib/supabase/config'

export const runtime = 'nodejs'

const RATE_LIMIT_WINDOW_MS = 30 * 60 * 1000
const RATE_LIMIT_MAX = 6
const recentRequests = new Map<string, number[]>()

function isRateLimited(key: string) {
  const now = Date.now()
  const timestamps = (recentRequests.get(key) ?? []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS,
  )

  if (timestamps.length >= RATE_LIMIT_MAX) {
    recentRequests.set(key, timestamps)
    return true
  }

  timestamps.push(now)
  recentRequests.set(key, timestamps)

  if (recentRequests.size > 2000) {
    for (const [entryKey, entryTimestamps] of recentRequests) {
      if (!entryTimestamps.some((timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS)) {
        recentRequests.delete(entryKey)
      }
    }
  }

  return false
}

function clientKey(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')
  return forwarded?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown'
}

function isSameOrigin(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin) return true

  try {
    return new URL(origin).host === request.headers.get('host')
  } catch {
    return false
  }
}

/**
 * Hands the Share your story form a short-lived signed upload URL so the
 * photograph goes straight from the browser to the private submissions
 * bucket instead of through a request body limit.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { ok: false, message: 'This request could not be verified. Please reload the page and try again.' },
      { status: 403 },
    )
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, message: 'Online story submissions are not available yet.' },
      { status: 503 },
    )
  }

  const admin = createAdminClient()
  if (!admin) {
    return NextResponse.json(
      { ok: false, message: 'We could not receive your photograph right now. Please try again.' },
      { status: 503 },
    )
  }

  let payload: { type?: unknown; size?: unknown }
  try {
    payload = (await request.json()) as { type?: unknown; size?: unknown }
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Please choose your photograph again and try once more.' },
      { status: 400 },
    )
  }

  const type = String(payload?.type ?? '').toLowerCase()
  const size = Number(payload?.size)
  const extension = IMAGE_MIME_EXTENSIONS[type]
  if (
    !extension ||
    !(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(type) ||
    !Number.isFinite(size) ||
    size <= 0 ||
    size > MAX_IMAGE_BYTES
  ) {
    return NextResponse.json(
      { ok: false, message: `Please choose a JPG, PNG, WebP or AVIF photograph up to ${MAX_IMAGE_MB} MB.` },
      { status: 400 },
    )
  }

  if (isRateLimited(clientKey(request))) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Several photographs have been uploaded from this connection recently. Please wait a while before trying again.',
      },
      { status: 429 },
    )
  }

  const path = `incoming/${crypto.randomUUID()}.${extension}`
  const { data, error } = await admin.storage
    .from(STORY_SUBMISSIONS_BUCKET)
    .createSignedUploadUrl(path, { upsert: false })

  if (error || !data) {
    console.error('Could not prepare a submission photograph upload', error)
    return NextResponse.json(
      { ok: false, message: 'We could not receive your photograph right now. Please try again.' },
      { status: 503 },
    )
  }

  return NextResponse.json({ ok: true, path: data.path, token: data.token })
}
