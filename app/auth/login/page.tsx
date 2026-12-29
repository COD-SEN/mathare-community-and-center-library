import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'
import { LoginForm } from '@/components/auth/login-form'
import { sanitizeNextPath } from '@/lib/auth/paths'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Student login',
  description: 'Log in to your Mathare Community Centre Library student account.',
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const params = await searchParams
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next
  const next = rawNext ? sanitizeNextPath(rawNext) : undefined

  if (!isSupabaseConfigured()) {
    return (
      <AuthShell>
        <p className="eyebrow auth-eyebrow">STUDENT HUB</p>
        <h1>Student accounts are not open yet</h1>
        <p className="auth-lede">
          Online student accounts are still being set up. To register or get help with your
          studies, please contact the library team.
        </p>
        <div className="auth-alert">
          Call <a href={site.phoneHref}>{site.phone}</a> or email{' '}
          <a href={`mailto:${site.email}`}>{site.email}</a>.
        </div>
        <div className="grid gap-3">
          <Link href="/student" className="btn btn-primary w-full">
            Back to Student Hub
          </Link>
          <Link href="/" className="btn btn-outline w-full">
            Visit the library website
          </Link>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <p className="eyebrow auth-eyebrow">WELCOME BACK</p>
      <h1>Student login</h1>
      <p className="auth-lede">Sign in to reach your dashboard, programmes, and library resources.</p>
      <LoginForm next={next} />
    </AuthShell>
  )
}
