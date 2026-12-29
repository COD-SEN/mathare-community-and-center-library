import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ExternalLink, LogOut, ShieldAlert } from 'lucide-react'
import { signOut } from '@/app/auth/actions'
import { AuthShell } from '@/components/auth/auth-shell'
import { AdminNav } from '@/components/admin/admin-nav'
import { getAdminSession } from '@/lib/admin'
import { LOGIN_PATH } from '@/lib/auth/paths'
import { isSupabaseConfigured } from '@/lib/supabase/config'

export const metadata: Metadata = {
  title: { default: 'Administrator dashboard', template: '%s | Library Admin' },
  description: 'Manage Our Stories and story submissions for Mathare Community Centre Library.',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

function roleLabel(role: string) {
  return role === 'super_admin' ? 'Super administrator' : 'Administrator'
}

function AccessDenied({ email, status }: { email: string; status?: string }) {
  return (
    <AuthShell>
      <span className="auth-badge">
        <ShieldAlert size={22} aria-hidden="true" />
      </span>
      <p className="eyebrow auth-eyebrow">ADMINISTRATOR DASHBOARD</p>
      <h1>This area is for library administrators</h1>
      <p className="auth-lede">
        You are signed in as <strong>{email}</strong>, but this account does not have active
        administrator access
        {status === 'pending' ? ' yet — new accounts are reviewed before access is granted' : ''}.
        If you are the library&apos;s first administrator, use the one-time setup page to claim
        access.
      </p>
      <div className="grid gap-3">
        <Link href="/admin/setup" className="btn btn-primary w-full">
          Set up administrator access
        </Link>
        <Link href="/student/dashboard" className="btn btn-outline w-full">
          Go to my student dashboard
        </Link>
      </div>
      <form action={signOut} className="mt-4">
        <button type="submit" className="btn btn-outline w-full">
          <LogOut size={16} aria-hidden="true" />
          Sign out
        </button>
      </form>
    </AuthShell>
  )
}

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  if (!isSupabaseConfigured()) {
    return (
      <AuthShell>
        <p className="eyebrow auth-eyebrow">ADMINISTRATOR DASHBOARD</p>
        <h1>The administrator dashboard is not available yet</h1>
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

  if (!session || !session.user) {
    redirect(`${LOGIN_PATH}?next=/admin`)
  }

  if (!session.isAdmin) {
    return <AccessDenied email={session.user.email ?? 'your account'} status={session.profile?.accountStatus} />
  }

  const { count: pendingCount, error: pendingError } = await session.supabase
    .from('story_submissions')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'pending')

  if (pendingError) console.error('Could not count pending submissions', pendingError)

  const profileName = session.profile?.fullName || session.user.email || ''
  const role = roleLabel(session.profile?.role ?? 'admin')

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <header className="on-dark bg-forest-deep text-cream">
        <div className="container flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3.5">
          <Link href="/admin" className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-lg bg-cream font-serif text-sm font-bold text-forest-deep"
            >
              MC
            </span>
            <span className="leading-tight">
              <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-cream/75">
                Library Admin
              </span>
              <span className="block text-sm font-semibold text-cream">
                Mathare Community Centre Library
              </span>
            </span>
          </Link>

          <AdminNav pendingSubmissions={pendingCount ?? 0} />

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-cream/85 transition-colors hover:bg-cream/10 hover:text-cream"
            >
              <ExternalLink size={14} aria-hidden="true" />
              View site
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-line-dark px-3 py-2 text-sm font-semibold text-cream transition-colors hover:bg-cream/10"
              >
                <LogOut size={14} aria-hidden="true" />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="container flex-1 py-8 sm:py-10">{children}</main>

      <footer className="border-t border-line">
        <div className="container flex flex-wrap items-center justify-between gap-2 py-4 text-xs text-ink-soft">
          <p>
            Signed in as <span className="font-semibold text-ink">{profileName}</span> · {role}
          </p>
          <Link href="/" className="font-semibold text-forest hover:underline">
            Back to the library website
          </Link>
        </div>
      </footer>
    </div>
  )
}
