import { NextResponse } from 'next/server'
import { enquirySchema, topicDetails, type EnquiryInput } from '@/lib/enquiry'
import { site } from '@/lib/site'
import { createAdminClient } from '@/lib/supabase/admin'

export const runtime = 'nodejs'

const ENQUIRY_CATEGORY_BY_TOPIC: Record<string, string> = {
  general: 'General',
  visit: 'Visits and Tours',
  programmes: 'Educational Programmes',
  volunteer: 'Volunteering',
  partnership: 'Partnerships',
  donation: 'Donations',
  books: 'Donations',
  'student-hub': 'Educational Programmes',
}

/**
 * Saves the enquiry to the administrator dashboard inbox. Returns true when the
 * message was stored so the response can succeed even if email delivery fails.
 */
async function storeEnquiry(data: EnquiryInput): Promise<boolean> {
  const admin = createAdminClient()
  if (!admin) return false
  const category = ENQUIRY_CATEGORY_BY_TOPIC[data.topic] ?? 'Other'
  try {
    const { error } = await admin.from('enquiries').insert({
      name: data.name,
      email: data.email,
      phone: data.phone ?? null,
      topic: data.topic,
      category,
      message: data.message,
      status: 'new',
    })
    if (error) {
      console.error('Could not store contact enquiry', error)
      return false
    }
    await admin
      .from('notifications')
      .insert({
        type: 'enquiry',
        title: 'New contact enquiry',
        message: `${data.name} sent a ${category.toLowerCase()} enquiry through the website.`,
        link: '/admin/engagement/enquiries',
      })
      .then(() => undefined, () => undefined)
    return true
  } catch (error) {
    console.error('Could not store contact enquiry', error)
    return false
  }
}

function savedWithoutEmail() {
  return NextResponse.json({
    ok: true,
    delivered: false,
    stored: true,
    message: `Thank you — your message has been saved for the library team. If it is urgent, please call ${site.phone}.`,
  })
}

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX = 5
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
      { ok: false, code: 'bad_origin', message: 'This request could not be verified. Please reload the page and try again.' },
      { status: 403 },
    )
  }

  const contentType = request.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    return NextResponse.json(
      { ok: false, code: 'bad_request', message: 'Please check the form and try again.' },
      { status: 415 },
    )
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json(
      { ok: false, code: 'bad_request', message: 'Please check the form and try again.' },
      { status: 400 },
    )
  }

  const parsed = enquirySchema.safeParse(payload)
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
      delivered: true,
      message: 'Thank you — your message has been sent to the library team.',
    })
  }

  if (data.startedAt && Date.now() - data.startedAt < 1200) {
    return NextResponse.json(
      {
        ok: false,
        code: 'too_fast',
        message: 'Please take a moment to review your message, then send it again.',
      },
      { status: 400 },
    )
  }

  if (isRateLimited(clientKey(request))) {
    return NextResponse.json(
      {
        ok: false,
        code: 'rate_limited',
        message: `Too many messages have been sent from this connection. Please wait a few minutes, or email ${site.email}.`,
      },
      { status: 429 },
    )
  }

  const stored = await storeEnquiry(data)

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    if (stored) return savedWithoutEmail()
    return NextResponse.json(
      {
        ok: false,
        code: 'not_configured',
        message: `Online message delivery is not set up yet. Please email ${site.email} or call ${site.phone} instead.`,
        contact: { email: site.email, phone: site.phone },
      },
      { status: 503 },
    )
  }

  const to = process.env.CONTACT_TO_EMAIL || site.email
  const from = process.env.CONTACT_FROM_EMAIL || 'Library Website <onboarding@resend.dev>'
  const topic = topicDetails(data.topic)
  const safeName = data.name.replace(/[\r\n]+/g, ' ').trim()
  const text = [
    `New website enquiry: ${topic.label}`,
    '',
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    data.phone ? `Phone: ${data.phone}` : null,
    '',
    'Message:',
    data.message,
  ]
    .filter((line): line is string => line !== null)
    .join('\n')

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: data.email,
        subject: `[Website] ${topic.subject} — ${safeName}`,
        text,
      }),
    })

    if (!response.ok) {
      console.error('Enquiry email delivery failed', response.status, await response.text().catch(() => ''))
      if (stored) return savedWithoutEmail()
      return NextResponse.json(
        {
          ok: false,
          code: 'delivery_failed',
          message: `We could not send your message right now. Please email ${site.email} or call ${site.phone}.`,
        },
        { status: 502 },
      )
    }
  } catch (error) {
    console.error('Enquiry email request failed', error)
    if (stored) return savedWithoutEmail()
    return NextResponse.json(
      {
        ok: false,
        code: 'delivery_failed',
        message: `We could not send your message right now. Please email ${site.email} or call ${site.phone}.`,
      },
      { status: 502 },
    )
  }

  return NextResponse.json({
    ok: true,
    delivered: true,
    message: 'Thank you — your message has been sent to the library team.',
  })
}
