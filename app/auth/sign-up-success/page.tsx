import Link from 'next/link'
import { AuthShell } from '@/components/auth-shell'

export default function SignUpSuccessPage() {
  return (
    <AuthShell>
      <div className="auth-card">
        <p className="auth-eyebrow">ONE MORE STEP</p>
        <h2 id="auth-title">Check your inbox</h2>
        <p className="auth-description">We sent a confirmation link to your email address. Confirm it before signing in to your student account.</p>
        <Link className="auth-submit auth-submit-link" href="/auth/login">Go to sign in</Link>
        <p className="auth-switch"><Link href="/student">Return to the student hub</Link></p>
      </div>
    </AuthShell>
  )
}
