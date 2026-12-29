import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Laptop,
  LogOut,
  Users,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { signOut } from '@/app/auth/actions'
import { LOGIN_PATH, STUDENT_DASHBOARD_PATH } from '@/lib/auth/paths'

export const metadata: Metadata = {
  title: 'Student dashboard',
  description: 'Your Mathare Community Centre Library student dashboard.',
}

const quickLinks = [
  {
    icon: BookOpen,
    title: 'Find a good read',
    description: 'Explore books and reading support at the library.',
    href: '/programmes',
  },
  {
    icon: Laptop,
    title: 'Build digital skills',
    description: 'Practical technology skills for school and work.',
    href: '/programmes',
  },
  {
    icon: CalendarDays,
    title: 'Join an activity',
    description: 'Learning, chess, and community activities.',
    href: '/programmes',
  },
  {
    icon: Users,
    title: 'Meet a mentor',
    description: 'Connect with people who can encourage your next step.',
    href: '/contact',
  },
]

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Nairobi',
  }).format(date)
}

export default async function StudentDashboardPage() {
  if (!isSupabaseConfigured()) {
    redirect('/student')
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(`${LOGIN_PATH}?next=${encodeURIComponent(STUDENT_DASHBOARD_PATH)}`)
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role, created_at')
    .eq('id', user.id)
    .maybeSingle()

  const metadataName =
    typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : ''
  const fullName = (profile?.full_name || metadataName || '').trim()
  const firstName = fullName.split(/\s+/)[0] || 'student'
  const email = user.email ?? ''
  const rawRole = typeof profile?.role === 'string' && profile.role ? profile.role : 'student'
  const role = rawRole.charAt(0).toUpperCase() + rawRole.slice(1)
  const memberSince = formatDate(profile?.created_at ?? user.created_at ?? '')

  return (
    <main className="dashboard-shell">
      <div className="student-topbar">
        <Link href="/" className="student-back">
          <ArrowLeft size={17} /> Back to the library
        </Link>
        <span className="student-brand">MATHARE COMMUNITY CENTRE LIBRARY</span>
      </div>

      <section className="dashboard-hero">
        <div className="dashboard-hero-inner">
          <div>
            <p className="eyebrow dashboard-eyebrow">STUDENT PORTAL</p>
            <h1>
              Karibu, <em>{firstName}.</em>
            </h1>
            <p className="dashboard-lede">
              Your email is confirmed and your student account is active. Here is your learning
              home at the library.
            </p>
          </div>
          <form action={signOut}>
            <button type="submit" className="dashboard-signout">
              <LogOut size={16} aria-hidden="true" /> Sign out
            </button>
          </form>
        </div>
      </section>

      <div className="dashboard-content">
        <section className="dashboard-card" aria-labelledby="dashboard-profile-title">
          <h2 id="dashboard-profile-title">Student profile</h2>
          <dl className="dashboard-details">
            <div>
              <dt>Full name</dt>
              <dd>{fullName || 'Not provided'}</dd>
            </div>
            <div>
              <dt>Email address</dt>
              <dd>{email}</dd>
            </div>
            <div>
              <dt>Account type</dt>
              <dd>
                <span className="dashboard-chip">{role}</span>
              </dd>
            </div>
            {memberSince && (
              <div>
                <dt>Member since</dt>
                <dd>{memberSince}</dd>
              </div>
            )}
          </dl>
        </section>

        <section aria-labelledby="dashboard-links-title">
          <h2 id="dashboard-links-title" className="dashboard-section-title">
            Start with what you need
          </h2>
          <div className="resource-grid">
            {quickLinks.map(({ icon: Icon, title, description, href }) => (
              <article className="resource-card" key={title}>
                <span className="resource-icon">
                  <Icon size={22} />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
                <Link href={href}>
                  Explore <ArrowRight size={15} />
                </Link>
              </article>
            ))}
          </div>
        </section>
      </div>

      <footer className="student-footer">
        <span>Knowledge. Opportunity. Transformation.</span>
        <Link href="/">Mathare Community Centre Library</Link>
      </footer>
    </main>
  )
}
