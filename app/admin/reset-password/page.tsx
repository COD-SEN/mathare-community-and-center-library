import type { Metadata } from 'next'
import Link from 'next/link'
import { KeyRound } from 'lucide-react'
import { AuthShell } from '@/components/auth/auth-shell'
import { ResetPasswordRequestForm } from '@/components/admin/reset-password-request-form'
import { ResetPasswordForm } from '@/components/admin/reset-password-form'
import { getAdminSession } from '@/lib/admin'
import { ADMIN_LOGIN_PATH } from '@/lib/auth/paths'
import { isSupabaseConfigured } from '@/lib/supabase/config'

export const metadata: Metadata = {
  title: 'Reset administrator password',
  description: 'Request a secure password reset for an administrator account.',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

type AdminResetPasswordPageProps = {
  searchParams: Promise<{ error?: string; error_code?: string }>
}

export default async function AdminResetPasswordPage({ searchParams }: AdminResetPasswordPageProps) {
  const params = await searchParams

  if (!isSupabaseConfigured()) {
    return (
      <AuthShell>
        <p className="eyebrow auth-eyebrow">ADMINISTRATOR ACCOUNT RECOVERY</p>
        <h1>Administrator password reset is not available yet</h1>
        <p className="auth-lede">
          Online accounts are still being set up. The public website continues to work as normal.
        </p>
        <Link href="/" className="btn btn-primary w-full">
          Back to the library website
        </Link>
      </AuthShell>
    )
  }

  const session = await getAdminSession()
  const canSetNewPassword = Boolean(session?.user && session.profile && session.staffRole)
  const displayEmail = session?.profile?.email || session?.user?.email || ''

  return (
    <AuthShell>
      <span className="auth-badge">
        <KeyRound size={22} aria-hidden="true" />
      </span>
      <p className="eyebrow auth-eyebrow">ADMINISTRATOR ACCOUNT RECOVERY</p>

      {canSetNewPassword ? (
        <>
          <h1>Choose a new password</h1>
          <p className="auth-lede">
            Signed in as <strong>{displayEmail}</strong>. Choose a new password for your
            administrator account. You will be taken to the dashboard once it is saved.
          </p>
          <ResetPasswordForm />
        </>
      ) : (
        <>
          <h1>Reset your administrator password</h1>
          <p className="auth-lede">
            Enter the username or email address for your administrator account. If it matches an
            active administrator, we will email a secure reset link to the address on file.
          </p>
          {params.error && (
            <p role="alert" className="auth-alert">
              That reset link is invalid or has expired. Request a new one below.
            </p>
          )}
          <ResetPasswordRequestForm />
          <p className="auth-switch mt-4">
            <Link href={ADMIN_LOGIN_PATH}>Back to administrator sign in</Link>
          </p>
        </>
      )}
    </AuthShell>
  )
}
