import Link from 'next/link'
import { ArrowLeft, ArrowRight, BookOpen, Laptop, Users, CalendarDays } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

const learnerActions = [
  {
    icon: BookOpen,
    title: 'Find a good read',
    description: 'Explore books and reading support at the library.',
    href: '/#programmes',
    label: 'Explore programmes',
  },
  {
    icon: Laptop,
    title: 'Build digital skills',
    description: 'Learn the practical technology skills you need for school and work.',
    href: '/#programmes',
    label: 'See learning programmes',
  },
  {
    icon: CalendarDays,
    title: 'Join an activity',
    description: 'Take part in learning, chess, and community activities.',
    href: '/#programmes',
    label: 'View activities',
  },
  {
    icon: Users,
    title: 'Meet a mentor',
    description: 'Connect with people who can encourage your next step.',
    href: '/#get-involved',
    label: 'Connect with the team',
  },
]

function safeExternalUrl(value: string | null) {
  if (!value) return null

  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null
  } catch {
    return null
  }
}

export default async function StudentPage() {
  const supabase = await createClient()
  const [resourcesResult, opportunitiesResult] = await Promise.all([
    supabase
      .from('resources')
      .select('id, title, description, category, file_url')
      .eq('published', true)
      .order('created_at', { ascending: false }),
    supabase
      .from('opportunities')
      .select('id, title, provider, description, url, deadline, category')
      .eq('published', true)
      .order('deadline', { ascending: true, nullsFirst: false }),
  ])
  const publishedResources = resourcesResult.data ?? []
  const publishedOpportunities = opportunitiesResult.data ?? []
  const contentLoadFailed = Boolean(resourcesResult.error || opportunitiesResult.error)

  return (
    <main className="student-page">
      <div className="student-topbar">
        <Link href="/" className="student-back"><ArrowLeft size={17} /> Back to the library</Link>
        <div className="student-top-actions">
          <span className="student-brand">MATHARE COMMUNITY CENTRE LIBRARY</span>
          <Link href="/auth/login" className="student-back">Sign in <ArrowRight size={15} /></Link>
        </div>
      </div>

      <section className="student-intro">
        <p className="eyebrow">FOR EVERY LEARNER</p>
        <h1>Your next chapter <em>starts here.</em></h1>
        <p className="student-lede">A place to read, learn new skills, and find people who want to see you thrive. Create a student account to access published library materials and opportunities.</p>
        <div className="student-auth-actions">
          <Link href="/auth/sign-up" className="button-red">Create a student account <ArrowRight size={16} /></Link>
          <Link href="/auth/login" className="student-signin-link">Sign in</Link>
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
          {learnerActions.map(({ icon: Icon, title, description, href, label }) => (
            <article className="resource-card" key={title}>
              <span className="resource-icon"><Icon size={22} /></span>
              <h3>{title}</h3>
              <p>{description}</p>
              <Link href={href}>{label}<ArrowRight size={15} /></Link>
            </article>
          ))}
        </div>

        <section className="featured-resources" aria-labelledby="featured-resources-title">
          <div className="student-section-heading">
            <div>
              <p className="eyebrow">START EXPLORING</p>
              <h2 id="featured-resources-title">Published learning resources</h2>
            </div>
            <Link href="/auth/sign-up" className="preview-label">STUDENT ACCESS</Link>
          </div>
          {contentLoadFailed ? (
            <p className="student-empty" role="status">Published learning materials could not be loaded right now. Please try again later.</p>
          ) : publishedResources.length ? (
            <div className="resource-grid">
              {publishedResources.map((resource) => {
                const href = safeExternalUrl(resource.file_url)
                return (
                  <article className="featured-card" key={resource.id}>
                    <span className="featured-type">{resource.category}</span>
                    <h3>{resource.title}</h3>
                    <p>{resource.description || 'A resource shared by the library team.'}</p>
                    {href ? <a className="coming-soon" href={href} target="_blank" rel="noreferrer">Open resource <ArrowRight size={15} /></a> : <span className="coming-soon">Ask the library team</span>}
                  </article>
                )
              })}
            </div>
          ) : (
            <p className="student-empty">No learning resources have been published yet. Please check back soon.</p>
          )}
        </section>

        <section className="featured-resources" aria-labelledby="opportunities-title">
          <div className="student-section-heading">
            <div>
              <p className="eyebrow">TAKE YOUR NEXT STEP</p>
              <h2 id="opportunities-title">Published opportunities</h2>
            </div>
          </div>
          {contentLoadFailed ? (
            <p className="student-empty" role="status">Opportunities could not be loaded right now. Please try again later.</p>
          ) : publishedOpportunities.length ? (
            <div className="resource-grid">
              {publishedOpportunities.map((opportunity) => {
                const href = safeExternalUrl(opportunity.url)
                const deadline = opportunity.deadline
                  ? new Date(`${opportunity.deadline}T00:00:00`).toLocaleDateString('en-KE', { dateStyle: 'medium' })
                  : null
                return (
                  <article className="featured-card" key={opportunity.id}>
                    <span className="featured-type">{opportunity.category || 'Opportunity'}</span>
                    <h3>{opportunity.title}</h3>
                    <p>{opportunity.description || opportunity.provider || 'Details are available from the library team.'}</p>
                    {deadline && <p className="opportunity-deadline">Deadline: {deadline}</p>}
                    {href && <a className="coming-soon" href={href} target="_blank" rel="noreferrer">View opportunity <ArrowRight size={15} /></a>}
                  </article>
                )
              })}
            </div>
          ) : (
            <p className="student-empty">No opportunities have been published yet. Please check back soon.</p>
          )}
          <aside className="student-note">
            <h3>A note for students</h3>
            <p>Create an account to access the student portal. Your account receives student access by default; library staff manage published information and account roles.</p>
          </aside>
        </section>
      </section>

      <section className="student-visit" id="visit">
        <div>
          <p className="eyebrow">COME LEARN WITH US</p>
          <h2>There&apos;s a place for you at the library.</h2>
        </div>
        <div className="student-visit-copy">
          <p>Find us in Mathare, Nairobi. Our team can help you discover the right programme and how to get involved.</p>
          <Link href="/#contact" className="button-light">Visit the main site <ArrowRight size={15} /></Link>
        </div>
      </section>

      <footer className="student-footer">
        <span>Knowledge. Opportunity. Transformation.</span>
        <Link href="/">Mathare Community Centre Library</Link>
      </footer>
    </main>
  )
}
