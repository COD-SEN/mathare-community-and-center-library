import { headers } from 'next/headers'

function trimTrailingSlashes(value: string) {
  return value.replace(/\/+$/, '')
}

function toOrigin(value: string) {
  try {
    return new URL(value).origin
  } catch {
    return null
  }
}

export async function getRequestOrigin(): Promise<string | null> {
  const headerStore = await headers()
  const forwardedHost = headerStore.get('x-forwarded-host')?.split(',')[0]?.trim()
  const host = forwardedHost ?? headerStore.get('host')?.trim()
  if (!host) return null
  const forwardedProto = headerStore.get('x-forwarded-proto')?.split(',')[0]?.trim()
  const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1')
  const proto = forwardedProto ?? (isLocal ? 'http' : 'https')
  return `${proto}://${host}`
}

/**
 * Canonical origin students should return to after confirming their email.
 * 1. NEXT_PUBLIC_SITE_URL (production domain, set in Vercel production env)
 * 2. Vercel production deployment → its stable production domain
 * 3. Otherwise the origin of the current request (previews, local development)
 */
export async function getSiteUrl(): Promise<string | null> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configured) return toOrigin(configured) ?? trimTrailingSlashes(configured)

  if (process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return toOrigin(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  }

  return getRequestOrigin()
}

/**
 * Value passed as `emailRedirectTo` when a student registers or requests a
 * new confirmation email. On production this is always
 * `${NEXT_PUBLIC_SITE_URL}/auth/confirm`. In v0 previews / local development
 * it routes through the v0 Supabase redirect proxy, which forwards to the
 * app's `/auth/callback` route.
 */
export async function getEmailRedirectTo(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configured) {
    const origin = toOrigin(configured) ?? trimTrailingSlashes(configured)
    return `${origin}/auth/confirm`
  }

  if (process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}/auth/confirm`
  }

  const devRedirect = process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL?.trim()
  if (devRedirect) return devRedirect

  const origin = await getRequestOrigin()
  return `${origin ?? ''}/auth/confirm`
}
