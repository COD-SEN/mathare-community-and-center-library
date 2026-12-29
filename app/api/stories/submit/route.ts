import { NextResponse } from 'next/server'
import { detectImageType, validateImageFile } from '@/lib/admin'
import { storySubmissionSchema } from '@/lib/stories-submission'
import { normaliseLineBreaks, STORY_SUBMISSIONS_BUCKET } from '@/lib/stories'
import { createAdminClient } from '@/lib/supabase/admin'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { createClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'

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
  if (!contentType.includes('multipart/form-data')) {
    return NextResponse.json(
      { ok: false, code: 'bad_request', message: 'Please submit the form from the Share your story page.' },
      { status: 415 },
    )
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json(
      { ok: false, code: 'bad_request', message: 'Please check the form and try again.' },
      { status: 400 },
    )
  }

  const startedAtRaw = Number(formData.get('startedAt'))
  const parsed = storySubmissionSchema.safeParse({
    fullName: String(formData.get('fullName') ?? ''),
    email: String(formData.get('email') ?? '').trim().toLowerCase(),
    relationshipKey: String(formData.get('relationshipKey') ?? ''),
    relationship: String(formData.get('relationship') ?? ''),
    title: String(formData.get('title') ?? ''),
    excerpt: String(formData.get('excerpt') ?? ''),
    body: String(formData.get('body') ?? ''),
    permission: formData.get('permission') === 'on' || formData.get('permission') === 'true',
    website: String(formData.get('website') ?? ''),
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

  const photoEntry = formData.get('photo')
  const photo =
    photoEntry && typeof photoEntry === 'object' && 'arrayBuffer' in photoEntry && 'size' in photoEntry
      ? (photoEntry as File)
      : null

  let photoPath: string | null = null
  const admin = createAdminClient()

  if (photo && photo.size > 0) {
    const photoError = await validateImageFile(photo)
    if (photoError) {
      return NextResponse.json(
        {
          ok: false,
          code: 'invalid',
          message: 'Please check the highlighted fields and try again.',
          fieldErrors: { photo: photoError },
        },
        { status: 400 },
      )
    }

    const detected = await detectImageType(photo)
    if (!detected || !admin) {
      return NextResponse.json(
        {
          ok: false,
          code: 'upload_unavailable',
          message: 'We could not receive your photograph right now. Please try again, or send your story without it.',
        },
        { status: 503 },
      )
    }

    const uploadPath = `incoming/${crypto.randomUUID()}.${detected.ext}`
    const { error: uploadError } = await admin.storage
      .from(STORY_SUBMISSIONS_BUCKET)
      .upload(uploadPath, await photo.arrayBuffer(), {
        contentType: detected.mime,
        cacheControl: '3600',
        upsert: false,
      })

    if (uploadError) {
      console.error('Story submission photo upload failed', uploadError)
      return NextResponse.json(
        {
          ok: false,
          code: 'upload_failed',
          message: 'We could not receive your photograph right now. Please try again, or send your story without it.',
        },
        { status: 502 },
      )
    }

    photoPath = uploadPath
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
