'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

function sessionId() {
  try {
    const existing = window.sessionStorage.getItem('mccl-visit-id')
    if (existing) return existing
    const generated =
      typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '')
        : Math.random().toString(36).slice(2) + Date.now().toString(36)
    window.sessionStorage.setItem('mccl-visit-id', generated)
    return generated
  } catch {
    return null
  }
}

/**
 * Sends a privacy-friendly page view count (path, referrer host, device class,
 * random session id) to the library's own analytics endpoint.
 */
export function PageViewTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin') || pathname.startsWith('/auth')) return
    const id = sessionId()
    if (!id) return

    const body = JSON.stringify({
      path: pathname,
      referrer: document.referrer || '',
      sessionId: id,
    })

    const timer = window.setTimeout(() => {
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      }).catch(() => undefined)
    }, 350)

    return () => window.clearTimeout(timer)
  }, [pathname])

  return null
}
