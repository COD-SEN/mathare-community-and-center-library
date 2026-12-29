import type { Metadata } from 'next'
import Link from 'next/link'
import { MailCheck } from 'lucide-react'
import { AuthShell } from '@/components/auth/auth-shell'
import { ResendConfirmationForm } from '@/components/auth/resend-confirmation-form'

export const metadata: Metadata = {
  title: 'Check your email | Mathare Community Centre Library',
  description: 'Confirm your email address to activate your student account.',
}

export default function SignUpSuccessPage() {
  return (
    <AuthShell>
      <span className="auth-badge" aria-hidden="true">
        <MailCheck size={22} />
      </span>
      <p className="eyebrow auth-eyebrow">ONE MORE STEP</p>
      <h1>Check your email</h1>
      <p className="auth-lede">
        We sent a confirmation link to your email address. Open the email and tap the confirmation
        button to activate your student account. You will then be taken straight to your student
        dashboard.
      </p>
      <div className="auth-alert auth-alert-info" role="status">
        The link can only be used once and expires after a short time. If it does not arrive within
        a few minutes, check your spam folder or request a new one below.
      </div>
      <ResendConfirmationForm idPrefix="success-resend" />
      <p className="auth-switch">
        Already confirmed? <Link href="/auth/login">Log in to your account</Link>
      </p>
    </AuthShell>
  )
}
