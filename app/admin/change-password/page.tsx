import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft, ShieldAlert } from 'lucide-react'
import { AuthShell } from '@/components/auth/auth-shell'
import { PasswordForm } from '@/components/admin/password-form'
import { getAdminSession } from '@/lib/admin'
import { ADMIN_LOGIN_PATH } from '@/lib/auth/paths'

export const metadata: Metadata = {
  title: 'Change Password',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

type ChangePasswordPageProps = {
  searchParams: Promise<{ first?: string }>
}

export default async function ChangePasswordPage({ searchParams }: ChangePasswordPageProps) {
  const params = await searchParams
  const session = await getAdminSession()

  if (!session || !session.user || !session.staffRole) {
    redirect(`${ADMIN_LOGIN_PATH}?next=/admin/change-password`)
  }

  const firstLogin = params.first === '1' || session.profile?.mustChangePassword
  const displayName = session.profile?.fullName || session.user.email || 'Administrator'

  return (
    <AuthShell>
      {firstLogin ? (
        <>
          <span className="auth-badge">
            <ShieldAlert size={22} aria-hidden="true" />
          </span>
          <p className="eyebrow auth-eyebrow">FIRST SIGN-IN</p>
          <h1>Choose your own password</h1>
          <p className="auth-lede">
            Welcome, {displayName}. For the library&apos;s security, replace the initial password
            with one that only you know before continuing to the dashboard.
          </p>
        </>
      ) : (
        <>
          <p className="eyebrow auth-eyebrow">ACCOUNT SECURITY</p>
          <h1>Change your password</h1>
          <p className="auth-lede">
            Signed in as <strong>{displayName}</strong>. Choose a strong password that you do not
            use on another website.
          </p>
        </>
      )}

      <PasswordForm redirectTo={firstLogin ? '/admin' : undefined} />

      {!firstLogin && (
        <p className="mt-5 text-center text-sm">
          <Link href="/admin" className="inline-flex items-center gap-2 font-semibold text-forest hover:underline">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to the dashboard
          </Link>
        </p>
      )}
    </AuthShell>
  )
}
