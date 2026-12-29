'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { RotateCcw, ShieldAlert } from 'lucide-react'

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Administrator area error', error)
  }, [error])

  return (
    <main className="grid min-h-[70vh] place-items-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-line bg-card p-6 text-center shadow-sm">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-muted text-forest">
          <ShieldAlert size={22} aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-serif text-2xl font-bold text-forest-deep">
          Something interrupted this page
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          The connection to the server dropped before your request finished. Anything you had
          already saved is safe. Try again, or go back to the dashboard.
        </p>
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <button type="button" onClick={reset} className="btn btn-primary w-full">
            <RotateCcw size={16} aria-hidden="true" />
            Try again
          </button>
          <Link href="/admin" className="btn btn-outline w-full">
            Back to dashboard
          </Link>
        </div>
      </div>
    </main>
  )
}
