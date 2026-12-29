import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export const runtime = 'nodejs'

const ALLOWED_DEVICE = new Set(['desktop', 'mobile', 'tablet'])
const recentRequests = new Map<string, number[]>()
const WINDOW_MS = 60 * 1000
const MAX_PER_WINDOW = 40

function rateLimited(key: string) {
  const now = Date.now()
  const timestamps = (recentRequests.get(key) ?? []).filter((timestamp) => now - timestamp < WINDOW_MS)
  if (timestamps.length >= MAX_PER_WINDOW) return true
  timestamps.push(now)
  recentRequests.set(key, timestamps)
  if (recentRequests.size > 5000) {
    for (const [entryKey, entryTimestamps] of recentRequests) {
      if (!entryTimestamps.some((timestamp) => now - timestamp < WINDOW_MS)) {
        recentRequests.delete(entryKey)
      }
    }
  }
  return false
}

function deviceFromAgent(agent: string): 'desktop' | 'mobile' | 'tablet' {
  if (/iPad|Tablet/i.test(agent)) return 'tablet'
  if (/Mobi|Android|iPhone|iPod/i.test(agent)) return 'mobile'
  return 'desktop'
}

function isSameOrigin(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin) return true
  try {
    const originHost = new URL(origin).host
    const host = request.headers.get('host')
    const forwardedHost = request.headers
      .get('x-forwarded-host')
      ?.split(',')[0]
      ?.trim()
    return originHost === host || (Boolean(forwardedHost) && originHost === forwardedHost)
  } catch {
    return false
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new NextResponse(null, { status: 403 })

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return new NextResponse(null, { status: 400 })
  }

  const data = (payload ?? {}) as Record<string, unknown>
  const path = typeof data.path === 'string' ? data.path.split('?')[0].slice(0, 200) : ''
  if (
    !path.startsWith('/') ||
    path.startsWith('//') ||
    path.startsWith('/admin') ||
    path.startsWith('/api') ||
    path.startsWith('/auth')
  ) {
    return new NextResponse(null, { status: 204 })
  }

  const sessionId =
    typeof data.sessionId === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(data.sessionId)
      ? data.sessionId
      : null
  if (!sessionId) return new NextResponse(null, { status: 204 })

  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown'
  if (rateLimited(`${ip}:${sessionId}`)) return new NextResponse(null, { status: 204 })

  let referrerHost: string | null = null
  if (typeof data.referrer === 'string' && data.referrer) {
    try {
      const url = new URL(data.referrer)
      const host = url.hostname.replace(/^www\./, '')
      if (host && !host.endsWith('localhost') && host !== request.headers.get('host')) {
        referrerHost = host.slice(0, 120)
      }
    } catch {
      referrerHost = null
    }
  }

  const userAgent = request.headers.get('user-agent') ?? ''
  const deviceHeader = typeof data.device === 'string' ? data.device : ''
  const device = ALLOWED_DEVICE.has(deviceHeader) ? deviceHeader : deviceFromAgent(userAgent)

  const admin = createAdminClient()
  if (!admin) return new NextResponse(null, { status: 204 })

  // Respect the tracking switch in dashboard settings.
  const { data: setting } = await admin
    .from('site_content')
    .select('value')
    .eq('key', 'site.settings')
    .maybeSingle()
  if (setting?.value && typeof setting.value === 'object' && (setting.value as Record<string, unknown>).tracking_enabled === false) {
    return new NextResponse(null, { status: 204 })
  }

  const { error } = await admin.from('page_views').insert({
    path,
    referrer_host: referrerHost,
    device,
    session_id: sessionId,
  })
  if (error) console.error('Could not record page view', error)

  return new NextResponse(null, { status: 204 })
}
