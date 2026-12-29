import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LogOut, ShieldAlert } from 'lucide-react'
import { signOut } from '@/app/auth/actions'
import { AuthShell } from '@/components/auth/auth-shell'
import { AdminShell, type ShellNotification } from '@/components/admin/admin-shell'
import { getAdminSession } from '@/lib/admin'
import { ADMIN_LOGIN_PATH } from '@/lib/auth/paths'
import { visibleNav } from '@/lib/admin/nav'
import { ROLE_LABELS } from '@/lib/admin/roles'
import { createAdminClient } from '@/lib/supabase/admin'
import { isSupabaseConfigured } from '@/lib/supabase/config'

export const metadata: Metadata = {
  title: { default: 'Administrator dashboard', template: '%s | Library Admin' },
  description: 'Manage the Mathare Community Centre Library website.',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

function AccessDenied({ email, status }: { email: string; status?: string }) {
  return (
    <AuthShell>
      <span className="auth-badge">
        <ShieldAlert size={22} aria-hidden="true" />
      </span>
      <p className="eyebrow auth-eyebrow">ADMINISTRATOR DASHBOARD</p>
      <h1>This area is for library staff</h1>
      <p className="auth-lede">
        You are signed in as <strong>{email}</strong>, but this account does not have active
        dashboard access
        {status === 'pending' ? ' yet — new accounts are reviewed before access is granted' : ''}.
        Ask a super administrator to activate your account or assign a dashboard role.
      </p>
      <div className="grid gap-3">
        <Link href="/" className="btn btn-primary w-full">
          Back to the library website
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

function initialsFor(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'AD'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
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
    redirect(`${ADMIN_LOGIN_PATH}?next=/admin`)
  }

  if (!session.staffRole || !session.profile) {
    return <AccessDenied email={session.user.email ?? 'your account'} status={session.profile?.accountStatus} />
  }

  if (session.profile.mustChangePassword) {
    redirect('/admin/change-password?first=1')
  }

  const dataClient = createAdminClient() ?? session.supabase

  const [pendingResult, unreadResult, notificationsResult] = await Promise.all([
    dataClient
      .from('story_submissions')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending'),
    dataClient
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('is_read', false),
    dataClient
      .from('notifications')
      .select('id, title, message, link, type, is_read, created_at')
      .order('created_at', { ascending: false })
      .limit(6),
  ])

  if (pendingResult.error) console.error('Could not count pending submissions', pendingResult.error)
  if (unreadResult.error) console.error('Could not count notifications', unreadResult.error)

  const profileName = session.profile.fullName || session.user.email || 'Administrator'
  const roleLabel = ROLE_LABELS[session.staffRole]

  return (
    <AdminShell
      user={{
        name: profileName,
        email: session.profile.email || session.user.email || '',
        roleLabel,
        initials: initialsFor(profileName),
      }}
      groups={visibleNav(session.capabilities)}
      pendingSubmissions={pendingResult.count ?? 0}
      unreadNotifications={unreadResult.count ?? 0}
      notifications={(notificationsResult.data ?? []) as ShellNotification[]}
    >
      {children}
    </AdminShell>
  )
}
