import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth/auth-shell'
import { LoginForm } from '@/components/auth/login-form'
import { sanitizeNextPath } from '@/lib/auth/paths'

export const metadata: Metadata = {
  title: 'Student login | Mathare Community Centre Library',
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

  return (
    <AuthShell>
      <p className="eyebrow auth-eyebrow">WELCOME BACK</p>
      <h1>Student login</h1>
      <p className="auth-lede">Sign in to reach your dashboard, programmes, and library resources.</p>
      <LoginForm next={next} />
    </AuthShell>
  )
}
