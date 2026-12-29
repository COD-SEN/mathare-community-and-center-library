import { NextResponse } from 'next/server'
import { storySubmissionSchema } from '@/lib/stories-submission'
import {
  ACCEPTED_IMAGE_TYPES,
  IMAGE_MIME_EXTENSIONS,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_MB,
  normaliseLineBreaks,
  STORY_SUBMISSIONS_BUCKET,
} from '@/lib/stories'
import { createAdminClient } from '@/lib/supabase/admin'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { createClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'

const SUBMISSION_PHOTO_PATH = /^incoming\/[0-9a-f-]{36}\.(jpg|png|webp|avif)$/

const RATE_LIMIT_WINDOW_MS = 30 * 60 * 1000
const RATE_LIMIT_MAX = 4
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
  return (
    forwarded?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  )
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

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      {
        ok: false,
        code: 'bad_origin',
        message: 'This request could not be verified. Please reload the page and try again.',
      },
      { status: 403 },
    )
  }

  const contentType = request.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    return NextResponse.json(
      { ok: false, code: 'bad_request', message: 'Please submit the form from the Share your story page.' },
      { status: 415 },
    )
  }

  let payload: Record<string, unknown>
  try {
    const body: unknown = await request.json()
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Not an object')
    payload = body as Record<string, unknown>
  } catch {
    return NextResponse.json(
      { ok: false, code: 'bad_request', message: 'Please check the form and try again.' },
      { status: 400 },
    )
  }

  const field = (key: string) => (typeof payload[key] === 'string' ? (payload[key] as string) : '')
  const startedAtRaw = Number(payload.startedAt)
  const parsed = storySubmissionSchema.safeParse({
    fullName: field('fullName'),
    email: field('email').trim().toLowerCase(),
    relationshipKey: field('relationshipKey'),
    relationship: field('relationship'),
    title: field('title'),
    excerpt: field('excerpt'),
    body: field('body'),
    permission:
      payload.permission === true || payload.permission === 'true' || payload.permission === 'on',
    website: field('website'),
    startedAt: Number.isFinite(startedAtRaw) ? startedAtRaw : undefined,
  })

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form')
      if (key !== 'website' && key !== 'startedAt' && !fieldErrors[key]) {
        fieldErrors[key] = issue.message
      }
    }
    return NextResponse.json(
      {
        ok: false,
        code: 'invalid',
        message: 'Please check the highlighted fields and try again.',
        fieldErrors,
      },
      { status: 400 },
    )
  }

  const data = parsed.data

  // Honeypot filled: accept silently so bots learn nothing.
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json({
      ok: true,
      message: 'Thank you — your story has been sent to the library team.',
    })
  }

  if (data.startedAt && Date.now() - data.startedAt < 1500) {
    return NextResponse.json(
      {
        ok: false,
        code: 'too_fast',
        message: 'Please take a moment to review your story, then send it again.',
      },
      { status: 400 },
    )
  }

  if (isRateLimited(clientKey(request))) {
    return NextResponse.json(
      {
        ok: false,
        code: 'rate_limited',
        message:
          'Several stories have been submitted from this connection recently. Please wait a while before trying again.',
      },
      { status: 429 },
    )
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        code: 'not_configured',
        message: 'Online story submissions are not available yet. Please contact the library directly.',
      },
      { status: 503 },
    )
  }

  // The photograph was uploaded straight to the private submissions bucket with
  // a signed upload URL; confirm the stored object before linking it.
  const requestedPhotoPath = field('photoPath')
  const admin = createAdminClient()
  let photoPath: string | null = null

  if (requestedPhotoPath) {
    const photoFieldError = (
      message = 'Your photograph did not finish uploading. Please choose it again and resend your story.',
    ) =>
      NextResponse.json(
        {
          ok: false,
          code: 'invalid',
          message: 'Please check the highlighted fields and try again.',
          fieldErrors: { photo: message },
        },
        { status: 400 },
      )

    if (!SUBMISSION_PHOTO_PATH.test(requestedPhotoPath)) {
      return photoFieldError('Please choose a JPG, PNG, WebP or AVIF photograph.')
    }
    if (!admin) {
      return NextResponse.json(
        {
          ok: false,
          code: 'upload_unavailable',
          message: 'We could not receive your photograph right now. Please try again, or send your story without it.',
        },
        { status: 503 },
      )
    }

    const { data: photoObject, error: photoLookupError } = await admin.storage
      .from(STORY_SUBMISSIONS_BUCKET)
      .info(requestedPhotoPath)

    if (photoLookupError || !photoObject) return photoFieldError()

    const photoType = String(photoObject.contentType ?? '').toLowerCase()
    const photoExtension = requestedPhotoPath.slice(requestedPhotoPath.lastIndexOf('.') + 1)
    if (
      !(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(photoType) ||
      IMAGE_MIME_EXTENSIONS[photoType] !== photoExtension
    ) {
      return photoFieldError('Please choose a JPG, PNG, WebP or AVIF photograph.')
    }
    if (typeof photoObject.size === 'number' && photoObject.size > MAX_IMAGE_BYTES) {
      return photoFieldError(`Photographs must be ${MAX_IMAGE_MB} MB or smaller.`)
    }

    photoPath = requestedPhotoPath
  }

  try {
    const supabase = await createClient()
    const { error } = await supabase.from('story_submissions').insert({
      full_name: data.fullName,
      email: data.email,
      relationship_key: data.relationshipKey,
      relationship: data.relationship ?? null,
      title: normaliseLineBreaks(data.title),
      excerpt: data.excerpt ? normaliseLineBreaks(data.excerpt) : null,
      body: normaliseLineBreaks(data.body),
      photo_path: photoPath,
      permission_confirmed: true,
    })

    if (error) {
      console.error('Story submission insert failed', error)
      if (photoPath && admin) {
        await admin.storage.from(STORY_SUBMISSIONS_BUCKET).remove([photoPath]).catch(() => {})
      }
      return NextResponse.json(
        {
          ok: false,
          code: 'save_failed',
          message: 'We could not save your story right now. Please try again in a moment.',
        },
        { status: 500 },
      )
    }

    if (admin) {
      await admin
        .from('notifications')
        .insert({
          type: 'submission',
          title: 'New story submission',
          message: `${data.fullName} submitted “${normaliseLineBreaks(data.title)}” for review.`,
          link: '/admin/submissions',
          entity_type: 'story_submissions',
        })
        .then(() => undefined, () => undefined)
    }
  } catch (error) {
    console.error('Story submission failed', error)
    if (photoPath && admin) {
      await admin.storage.from(STORY_SUBMISSIONS_BUCKET).remove([photoPath]).catch(() => {})
    }
    return NextResponse.json(
      {
        ok: false,
        code: 'save_failed',
        message: 'We could not save your story right now. Please try again in a moment.',
      },
      { status: 500 },
    )
  }

  return NextResponse.json({
    ok: true,
    message:
      'Your story has been sent to the library team. If it is approved for publication, we will be in touch by email.',
  })
}
