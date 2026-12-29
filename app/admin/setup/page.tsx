import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ShieldCheck } from 'lucide-react'
import { AuthShell } from '@/components/auth/auth-shell'
import { SetupClaimForm } from '@/components/admin/setup-claim-form'
import { getAdminSession } from '@/lib/admin'
import { ADMIN_HOME_PATH, LOGIN_PATH } from '@/lib/auth/paths'

export const metadata: Metadata = {
  title: 'Administrator setup',
  description: 'Claim the first administrator seat for Mathare Community Centre Library.',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

const steps = [
  'Create an account (or log in) with the email address that should manage Our Stories.',
  'Confirm your email address using the link sent to your inbox.',
  'Return to this page and claim the administrator seat.',
]

export default async function AdminSetupPage() {
  const session = await getAdminSession()

  if (session?.isAdmin) {
    redirect(ADMIN_HOME_PATH)
  }

  const user = session?.user ?? null

  return (
    <AuthShell>
      <span className="auth-badge">
        <ShieldCheck size={22} aria-hidden="true" />
      </span>
      <p className="eyebrow auth-eyebrow">ONE-TIME ADMINISTRATOR SETUP</p>
      <h1>Claim the first administrator seat</h1>

      {!session ? (
        <>
          <p className="auth-lede">
            Online accounts are not configured yet, so administrator setup is unavailable. The
            public website continues to work as normal.
          </p>
          <Link href="/" className="btn btn-primary w-full">
            Back to the library website
          </Link>
        </>
      ) : !user ? (
        <>
          <p className="auth-lede">
            This one-time step gives the library&apos;s first administrator access to the
            dashboard for Our Stories. Sign in to an account — or create one — then come back to
            this page.
          </p>
          <ol className="mb-6 grid gap-2.5 text-sm leading-relaxed text-ink-soft">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-2.5">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-forest text-[11px] font-bold text-cream">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <div className="grid gap-3">
            <Link href={`${LOGIN_PATH}?next=/admin/setup`} className="btn btn-primary w-full">
              Log in
            </Link>
            <Link href="/auth/sign-up" className="btn btn-outline w-full">
              Create an account
            </Link>
          </div>
          <p className="auth-switch mt-4">
            <Link href="/">Back to the library website</Link>
          </p>
        </>
      ) : (
        <>
          <p className="auth-lede">
            You are signed in as <strong>{user.email}</strong>. This one-time step makes your
            account the library&apos;s first administrator so you can publish the inaugural Our
            Stories story, review visitor submissions and manage what appears on the homepage.
          </p>
          <p className="auth-lede">
            It only works while no active administrator exists, and it needs a confirmed email
            address. If you just created your account, open the confirmation link we emailed you
            first.
          </p>
          <SetupClaimForm />
          <p className="auth-switch mt-4">
            <Link href="/">Back to the library website</Link>
          </p>
        </>
      )}
    </AuthShell>
  )
}
