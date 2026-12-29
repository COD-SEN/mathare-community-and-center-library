/**
 * Runs a server action call from a client component and turns a dropped
 * connection (for example a dev-server restart or a brief network loss) into a
 * normal form error state instead of an uncaught "Failed to fetch" exception.
 *
 * Next.js signals redirects and not-found results by rejecting with a special
 * error, so those must be re-thrown for the router to handle them.
 */
export function isNextNavigationSignal(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const candidate = error as { digest?: unknown; handled?: unknown }
  if (candidate.handled === true) return true
  return (
    typeof candidate.digest === 'string' &&
    /^NEXT_(REDIRECT|HTTP_ERROR_FALLBACK)/.test(candidate.digest)
  )
}

export async function runClientAction<T>(run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run()
  } catch (error) {
    if (isNextNavigationSignal(error)) throw error
    console.warn('Server action request failed', error)
    return fallback
  }
}
