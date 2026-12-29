import type { Metadata } from 'next'
import Link from 'next/link'
import { ShieldCheck } from 'lucide-react'
import { AuthShell } from '@/components/auth/auth-shell'
import { AdminLoginForm } from '@/components/admin/admin-login-form'
import { sanitizeNextPath } from '@/lib/auth/paths'
import { isSupabaseConfigured } from '@/lib/supabase/config'

export const metadata: Metadata = {
  title: 'Administrator Login',
  description: 'Sign in to the Mathare Community Centre Library administrator dashboard.',
  robots: { index: false, follow: false },
}

type AdminLoginPageProps = {
  searchParams: Promise<{ next?: string | string[]; denied?: string }>
}

export default async function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  const params = await searchParams
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next
  const next = rawNext && rawNext.startsWith('/admin') ? sanitizeNextPath(rawNext, '/admin') : undefined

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

  return (
    <AuthShell>
      <span className="auth-badge">
        <ShieldCheck size={22} aria-hidden="true" />
      </span>
      <p className="eyebrow auth-eyebrow">ADMINISTRATOR ACCESS</p>
      <h1>Administrator sign in</h1>
      <p className="auth-lede">
        This area is reserved for authorised library administrators. Sign in with the username and
        password issued by the library team.
      </p>
      {params.denied === '1' && (
        <p role="alert" className="auth-alert">
          That account does not have active administrator access to the dashboard.
        </p>
      )}
      <AdminLoginForm next={next} />
      <p className="mt-5 text-center text-sm text-ink-soft">
        <Link href="/" className="font-semibold text-forest hover:underline">
          Back to the library website
        </Link>
      </p>
    </AuthShell>
  )
}
