import Link from 'next/link'
import { AuthShell } from '@/components/auth-shell'

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const params = await searchParams
  const code = typeof params.error === 'string' && /^[a-z0-9_]{1,64}$/i.test(params.error)
    ? params.error
    : null

  return (
    <AuthShell>
      <div className="auth-card">
        <p className="auth-eyebrow">ACCOUNT ACCESS</p>
        <h2 id="auth-title">We couldn&apos;t confirm that sign-in.</h2>
        <p className="auth-description">The link may have expired or already been used. Request a fresh confirmation email or sign in if your account is already active.</p>
        {code && <p className="auth-error-code">Reference: {code}</p>}
        <Link className="auth-submit auth-submit-link" href="/auth/login">Back to sign in</Link>
        <p className="auth-switch"><Link href="/auth/sign-up">Create a student account</Link></p>
      </div>
    </AuthShell>
  )
}
