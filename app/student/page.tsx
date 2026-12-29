import Link from 'next/link'
import { ArrowLeft, ArrowRight, BookOpen, Laptop, Users, CalendarDays } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { site } from '@/lib/site'

const resources = [
  {
    icon: BookOpen,
    title: 'Find a good read',
    description: 'Explore books and reading support at the library.',
    href: '/programmes',
    label: 'Explore programmes',
  },
  {
    icon: Laptop,
    title: 'Build digital skills',
    description: 'Learn the practical technology skills you need for school and work.',
    href: '/programmes',
    label: 'See learning programmes',
  },
  {
    icon: CalendarDays,
    title: 'Join an activity',
    description: 'Take part in learning, chess, and community activities.',
    href: '/programmes',
    label: 'View activities',
  },
  {
    icon: Users,
    title: 'Meet a mentor',
    description: 'Connect with people who can encourage your next step.',
    href: '/contact',
    label: 'Connect with the team',
  },
]

export default async function StudentPage() {
  const configured = isSupabaseConfigured()
  const user = configured
    ? (await (await createClient()).auth.getUser()).data.user
    : null

  return (
    <main className="student-page">
      <div className="student-topbar">
        <Link href="/" className="student-back">
          <ArrowLeft size={17} /> Back to the library
        </Link>
        <span className="student-brand">MATHARE COMMUNITY CENTRE LIBRARY</span>
      </div>

      <section className="student-intro">
        <p className="eyebrow">FOR EVERY LEARNER</p>
        <h1>
          Your next chapter <em>starts here.</em>
        </h1>
        <p className="student-lede">
          A place to read, learn new skills, and find people who want to see you thrive.
        </p>
        <div className="student-cta-row">
          {!configured ? (
            <p className="auth-alert mb-0 max-w-xl">
              Online student accounts are being set up. To register or get help, call{' '}
              <a href={site.phoneHref} className="font-bold text-primary">
                {site.phone}
              </a>{' '}
              or visit{' '}
              <Link href="/contact" className="font-bold text-primary underline">
                our contact page
              </Link>
              .
            </p>
          ) : user ? (
            <Link href="/student/dashboard" className="button-red">
              Open my dashboard <ArrowRight size={16} />
            </Link>
          ) : (
            <>
              <Link href="/auth/login" className="button-red">
                Student login <ArrowRight size={16} />
              </Link>
              <Link href="/auth/sign-up" className="button-outline-dark">
                Create student account
              </Link>
            </>
          )}
          <Link href="/programmes" className="student-text-link">
            Explore library programmes <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <section className="student-resources" aria-labelledby="student-resources-title">
        <div className="student-section-heading">
          <div>
            <p className="eyebrow">YOUR LEARNING, OUR PRIORITY</p>
            <h2 id="student-resources-title">Start with what you need</h2>
          </div>
          <p>Visit us in Mathare to take part in activities and find support from the library team.</p>
        </div>
        <div className="resource-grid">
          {resources.map(({ icon: Icon, title, description, href, label }) => (
            <article className="resource-card" key={title}>
              <span className="resource-icon">
                <Icon size={22} />
              </span>
              <h3>{title}</h3>
              <p>{description}</p>
              <Link href={href}>
                {label}
                <ArrowRight size={15} />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="student-visit" id="visit">
        <div>
          <p className="eyebrow">COME LEARN WITH US</p>
          <h2>There&apos;s a place for you at the library.</h2>
        </div>
        <div className="student-visit-copy">
          <p>
            Find us in Mathare, Nairobi. Our team can help you discover the right programme and
            how to get involved.
          </p>
          <Link href="/contact" className="button-light">
            Visit the main site <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <footer className="student-footer">
        <span>Knowledge. Opportunity. Transformation.</span>
        <Link href="/">Mathare Community Centre Library</Link>
      </footer>
    </main>
  )
}
