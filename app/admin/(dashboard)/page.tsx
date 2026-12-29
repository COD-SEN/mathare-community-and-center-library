import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowRight, FileText, Globe, Inbox, PenLine, Plus, Star } from 'lucide-react'
import { getAdminSession } from '@/lib/admin'
import { LOGIN_PATH } from '@/lib/auth/paths'
import { formatDate } from '@/lib/format'

export const metadata: Metadata = { title: 'Overview' }

type StatCardProps = {
  icon: typeof FileText
  label: string
  value: number | string
  hint?: string
}

function StatCard({ icon: Icon, label, value, hint }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-soft">{label}</p>
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-cream text-forest">
          <Icon size={17} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 font-serif text-4xl font-bold leading-none text-forest-deep">{value}</p>
      {hint && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{hint}</p>}
    </div>
  )
}

export default async function AdminOverviewPage() {
  const session = await getAdminSession()
  if (!session || !session.user) {
    redirect(`${LOGIN_PATH}?next=/admin`)
  }
  // The dashboard layout renders the access notice for signed-in non-admins.
  if (!session.isAdmin) return null
  const { supabase } = session

  const [storiesResult, submissionsResult, pendingResult] = await Promise.all([
    supabase
      .from('stories')
      .select('id, title, status, is_featured, show_on_homepage, publication_date, updated_at')
      .order('updated_at', { ascending: false }),
    supabase.from('story_submissions').select('id, status'),
    supabase
      .from('story_submissions')
      .select('id, full_name, title, created_at')
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  if (storiesResult.error) console.error('Could not load stories for overview', storiesResult.error)
  if (submissionsResult.error) {
    console.error('Could not load submissions for overview', submissionsResult.error)
  }

  const stories = storiesResult.data ?? []
  const submissions = submissionsResult.data ?? []
  const recentPending = pendingResult.data ?? []

  const published = stories.filter((story) => story.status === 'published')
  const drafts = stories.filter((story) => story.status === 'draft')
  const featured = published.find((story) => story.is_featured)
  const onHomepage = published.filter((story) => story.show_on_homepage)
  const pendingCount = submissions.filter((submission) => submission.status === 'pending').length

  return (
    <div className="grid gap-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Administrator dashboard</p>
          <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
            Our Stories
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
            Write and feature community stories, review stories submitted by visitors, and decide
            what appears in the homepage Our Stories section.
          </p>
        </div>
        <Link href="/admin/stories/new" className="btn btn-primary shrink-0">
          <Plus size={16} aria-hidden="true" />
          New story
        </Link>
      </header>

      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={FileText} label="Published stories" value={published.length} />
        <StatCard icon={PenLine} label="Drafts" value={drafts.length} />
        <StatCard
          icon={Inbox}
          label="Awaiting review"
          value={pendingCount}
          hint={pendingCount > 0 ? 'Visitor submissions waiting in the inbox.' : undefined}
        />
        <StatCard
          icon={Globe}
          label="On the homepage"
          value={onHomepage.length}
          hint={
            featured
              ? `Featured story: ${featured.title}`
              : 'No story is featured at the top of Our Stories yet.'
          }
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="overview-stories-heading"
          className="rounded-2xl border border-line bg-white p-5 sm:p-6"
        >
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Stories</p>
              <h2
                id="overview-stories-heading"
                className="mt-3 font-serif text-2xl font-bold text-forest-deep"
              >
                Recent stories
              </h2>
            </div>
            <Link href="/admin/stories" className="link-arrow shrink-0 text-sm">
              Manage
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {stories.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-line bg-cream p-5">
              <p className="flex items-center gap-2 font-serif text-lg font-bold text-forest-deep">
                <Star size={17} aria-hidden="true" className="text-terracotta-dark" />
                Start with the inaugural story
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                Add your own story — your photograph, your words and your connection to the
                library. You decide whether to feature it on Our Stories and whether it appears on
                the homepage.
              </p>
              <Link href="/admin/stories/new" className="btn btn-primary btn-sm mt-4">
                <Plus size={15} aria-hidden="true" />
                Add the first story
              </Link>
            </div>
          ) : (
            <>
              <ul className="mt-4 grid gap-2">
                {stories.slice(0, 5).map((story) => (
                  <li key={story.id}>
                    <Link
                      href={`/admin/stories/${story.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-line bg-cream px-4 py-3 transition-colors hover:border-forest-mid"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-forest-deep">
                          {story.title}
                        </span>
                        <span className="mt-0.5 block text-xs text-ink-soft">
                          {story.status === 'published'
                            ? `Published ${formatDate(story.publication_date)}`
                            : 'Draft'}
                          {story.is_featured ? ' · Featured' : ''}
                          {story.show_on_homepage ? ' · Homepage' : ''}
                        </span>
                      </span>
                      <ArrowRight
                        size={15}
                        aria-hidden="true"
                        className="shrink-0 text-forest-mid"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/admin/stories/new" className="btn btn-outline btn-sm mt-4">
                <Plus size={15} aria-hidden="true" />
                Add a story
              </Link>
            </>
          )}
        </section>

        <section
          aria-labelledby="overview-submissions-heading"
          className="rounded-2xl border border-line bg-white p-5 sm:p-6"
        >
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Submission inbox</p>
              <h2
                id="overview-submissions-heading"
                className="mt-3 font-serif text-2xl font-bold text-forest-deep"
              >
                Waiting for review
              </h2>
            </div>
            <Link href="/admin/submissions" className="link-arrow shrink-0 text-sm">
              Open inbox
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {recentPending.length === 0 ? (
            <p className="mt-5 rounded-xl border border-dashed border-line bg-cream p-5 text-sm leading-relaxed text-ink-soft">
              No stories are waiting for review. When a visitor shares their story on the website,
              it will appear here for approval before it is published.
            </p>
          ) : (
            <>
              <ul className="mt-4 grid gap-2">
                {recentPending.map((submission) => (
                  <li key={submission.id}>
                    <Link
                      href="/admin/submissions"
                      className="flex items-center justify-between gap-3 rounded-xl border border-line bg-cream px-4 py-3 transition-colors hover:border-forest-mid"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-forest-deep">
                          {submission.title}
                        </span>
                        <span className="mt-0.5 block text-xs text-ink-soft">
                          {submission.full_name} · Received{' '}
                          {formatDate(String(submission.created_at).slice(0, 10))}
                        </span>
                      </span>
                      <ArrowRight
                        size={15}
                        aria-hidden="true"
                        className="shrink-0 text-forest-mid"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/admin/submissions" className="btn btn-primary btn-sm mt-4">
                Review {pendingCount} submission{pendingCount === 1 ? '' : 's'}
              </Link>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
