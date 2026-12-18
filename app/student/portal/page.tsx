import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, GraduationCap, LibraryBig, ScrollText } from 'lucide-react'
import { SignOutButton } from '@/components/sign-out-button'
import { createClient } from '@/lib/supabase/server'

function safeExternalUrl(value: string | null) {
  if (!value) return null

  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null
  } catch {
    return null
  }
}

function formatDeadline(value: string | null) {
  if (!value) return null
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString('en-KE', { dateStyle: 'medium' })
}

export default async function StudentPortalPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login?next=%2Fstudent%2Fportal')
  }

  const [profileResult, booksResult, resourcesResult, opportunitiesResult, programmesResult] = await Promise.all([
    supabase.from('profiles').select('full_name, role').eq('id', user.id).maybeSingle(),
    supabase.from('books').select('id, title, author, description, category, availability').order('title'),
    supabase.from('resources').select('id, title, description, category, file_url').eq('published', true).order('created_at', { ascending: false }),
    supabase.from('opportunities').select('id, title, provider, description, url, deadline, category').eq('published', true).order('deadline', { ascending: true, nullsFirst: false }),
    supabase.from('programmes').select('id, title, description, schedule_text').eq('published', true).order('created_at', { ascending: false }),
  ])

  const profile = profileResult.data
  const books = booksResult.data ?? []
  const resources = resourcesResult.data ?? []
  const opportunities = opportunitiesResult.data ?? []
  const programmes = programmesResult.data ?? []
  const hasContentError = Boolean(
    profileResult.error || booksResult.error || resourcesResult.error || opportunitiesResult.error || programmesResult.error,
  )
  const roleLabel = profile?.role ? String(profile.role).replaceAll('_', ' ') : 'student'

  return (
    <main className="portal-page">
      <header className="portal-header">
        <div className="portal-header-inner">
          <Link href="/student" className="student-back"><ArrowLeft size={16} /> Student hub</Link>
          <Link href="/" className="portal-brand"><BookOpen aria-hidden="true" /> MATHARE COMMUNITY CENTRE LIBRARY</Link>
          <SignOutButton />
        </div>
      </header>

      <section className="portal-welcome" aria-labelledby="portal-title">
        <div className="portal-welcome-inner">
          <p className="eyebrow">{roleLabel} access</p>
          <h1 id="portal-title">Welcome, {profile?.full_name || 'Student'}.</h1>
          <p>Explore the library catalogue and the latest resources, programmes, and opportunities published by the library team.</p>
          <span className="portal-account">Signed in as {user.email ?? 'your account'}</span>
        </div>
      </section>

      <div className="portal-content">
        {hasContentError && (
          <p className="portal-load-error" role="status">
            Some library information could not be loaded. You can still browse any sections that are available.
          </p>
        )}

        <section className="portal-section" aria-labelledby="books-title">
          <div className="portal-section-heading">
            <span className="portal-section-icon"><LibraryBig aria-hidden="true" /></span>
            <div><p className="eyebrow">THE COLLECTION</p><h2 id="books-title">Library books</h2></div>
          </div>
          {books.length ? (
            <div className="portal-grid">
              {books.map((book) => (
                <article className="portal-card" key={book.id}>
                  {book.category && <span className="portal-category">{book.category}</span>}
                  <h3>{book.title}</h3>
                  {book.author && <p className="portal-byline">{book.author}</p>}
                  {book.description && <p>{book.description}</p>}
                  <span className={`portal-status status-${book.availability}`}>
                    {String(book.availability).replaceAll('_', ' ')}
                  </span>
                </article>
              ))}
            </div>
          ) : <p className="portal-empty">No books are listed yet. Please check back or ask the library team.</p>}
        </section>

        <section className="portal-section" aria-labelledby="resources-title">
          <div className="portal-section-heading">
            <span className="portal-section-icon"><BookOpen aria-hidden="true" /></span>
            <div><p className="eyebrow">KEEP LEARNING</p><h2 id="resources-title">Learning resources</h2></div>
          </div>
          {resources.length ? (
            <div className="portal-grid">
              {resources.map((resource) => {
                const href = safeExternalUrl(resource.file_url)
                return (
                  <article className="portal-card" key={resource.id}>
                    <span className="portal-category">{resource.category}</span>
                    <h3>{resource.title}</h3>
                    {resource.description && <p>{resource.description}</p>}
                    {href && <a className="portal-card-link" href={href} target="_blank" rel="noreferrer">Open resource <ArrowRight aria-hidden="true" /></a>}
                  </article>
                )
              })}
            </div>
          ) : <p className="portal-empty">No learning resources have been published yet.</p>}
        </section>

        <section className="portal-section" aria-labelledby="opportunities-title">
          <div className="portal-section-heading">
            <span className="portal-section-icon"><GraduationCap aria-hidden="true" /></span>
            <div><p className="eyebrow">WHAT&apos;S NEXT</p><h2 id="opportunities-title">Opportunities</h2></div>
          </div>
          {opportunities.length ? (
            <div className="portal-grid">
              {opportunities.map((opportunity) => {
                const href = safeExternalUrl(opportunity.url)
                const deadline = formatDeadline(opportunity.deadline)
                return (
                  <article className="portal-card" key={opportunity.id}>
                    {opportunity.category && <span className="portal-category">{opportunity.category}</span>}
                    <h3>{opportunity.title}</h3>
                    {opportunity.provider && <p className="portal-byline">{opportunity.provider}</p>}
                    {opportunity.description && <p>{opportunity.description}</p>}
                    {deadline && <p className="portal-deadline">Deadline: {deadline}</p>}
                    {href && <a className="portal-card-link" href={href} target="_blank" rel="noreferrer">View opportunity <ArrowRight aria-hidden="true" /></a>}
                  </article>
                )
              })}
            </div>
          ) : <p className="portal-empty">No opportunities have been published yet.</p>}
        </section>

        <section className="portal-section" aria-labelledby="programmes-title">
          <div className="portal-section-heading">
            <span className="portal-section-icon"><CalendarDays aria-hidden="true" /></span>
            <div><p className="eyebrow">LEARN TOGETHER</p><h2 id="programmes-title">Programmes</h2></div>
          </div>
          {programmes.length ? (
            <div className="portal-grid">
              {programmes.map((programme) => (
                <article className="portal-card" key={programme.id}>
                  <span className="portal-category">Library programme</span>
                  <h3>{programme.title}</h3>
                  {programme.description && <p>{programme.description}</p>}
                  {programme.schedule_text && <p className="portal-deadline">{programme.schedule_text}</p>}
                </article>
              ))}
            </div>
          ) : <p className="portal-empty">No programmes have been published yet.</p>}
        </section>

        <p className="portal-footnote"><ScrollText aria-hidden="true" /> Library content is maintained by authorized staff. Contact the team if you need help accessing a resource.</p>
      </div>

      <footer className="portal-footer">
        <span>Knowledge. Opportunity. Transformation.</span>
        <Link href="/#contact">Contact the library <ArrowRight aria-hidden="true" /></Link>
      </footer>
    </main>
  )
}
