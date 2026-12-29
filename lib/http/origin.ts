/**
 * Confirms a browser request came from this site. Behind a reverse proxy (the
 * v0 preview tunnel, Vercel's edge), the Host header can be rewritten to the
 * internal address while the browser still reports the public Origin, so the
 * forwarded host and the request URL are checked as well.
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return true

  let originHost: string
  try {
    originHost = new URL(origin).host.toLowerCase()
  } catch {
    return false
  }

  const host = request.headers.get('host')?.trim().toLowerCase() || null
  const forwardedHost =
    request.headers.get('x-forwarded-host')?.split(',')[0]?.trim().toLowerCase() || null

  let requestHost: string | null = null
  try {
    requestHost = new URL(request.url).host.toLowerCase()
  } catch {
    requestHost = null
  }

  return [host, forwardedHost, requestHost].some((candidate) => candidate === originHost)
}
