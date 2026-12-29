import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { CircleCheck, Plus } from 'lucide-react'
import { getAdminSession } from '@/lib/admin'
import { ADMIN_HOME_PATH, LOGIN_PATH } from '@/lib/auth/paths'
import { formatDate } from '@/lib/format'
import { relationshipLabel } from '@/lib/stories'

export const metadata: Metadata = { title: 'Stories' }

type AdminStoriesPageProps = {
  searchParams: Promise<{ deleted?: string; error?: string }>
}

const errorMessages: Record<string, string> = {
  delete_failed: 'We could not delete that story. Please try again.',
  notfound: 'That story could not be found. It may already have been deleted.',
}

const badgeBase =
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.1em]'

export default async function AdminStoriesPage({ searchParams }: AdminStoriesPageProps) {
  const params = await searchParams

  const session = await getAdminSession()
  if (!session || !session.user) {
    redirect(`${LOGIN_PATH}?next=/admin/stories`)
  }
  if (!session.isAdmin) {
    redirect(ADMIN_HOME_PATH)
  }

  const { data: stories, error } = await session.supabase
    .from('stories')
    .select(
      'id, slug, title, full_name, relationship_key, status, is_featured, show_on_homepage, publication_date, updated_at',
    )
    .order('is_featured', { ascending: false })
    .order('publication_date', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) console.error('Could not load stories for admin list', error)

  const rows = stories ?? []
  const errorMessage = params.error ? errorMessages[params.error] : undefined

  return (
    <div>
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Our Stories</p>
          <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
            Stories
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
            Write, edit, publish and feature the community stories shown on Our Stories and the
            homepage.
          </p>
        </div>
        <Link href="/admin/stories/new" className="btn btn-primary shrink-0">
          <Plus size={16} aria-hidden="true" />
          New story
        </Link>
      </header>

      {params.deleted && (
        <p
          role="status"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-forest-mid/25 bg-white p-4 text-sm text-forest-deep"
        >
          <CircleCheck size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-forest-mid" />
          The story has been deleted.
        </p>
      )}
      {errorMessage && (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-destructive/30 bg-white p-4 text-sm text-destructive"
        >
          {errorMessage}
        </p>
      )}

      {rows.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line bg-white p-8 text-center sm:p-12">
          <h2 className="font-serif text-2xl font-bold leading-tight text-forest-deep">
            No stories yet
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-[15px] leading-relaxed text-ink-soft">
            Add the inaugural featured story — your own photograph, words and connection to the
            library. Nothing is written for you: fill in only what is accurate.
          </p>
          <Link href="/admin/stories/new" className="btn btn-primary mt-5">
            <Plus size={16} aria-hidden="true" />
            Add the first story
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-cream text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                <th scope="col" className="px-5 py-3.5">
                  Story
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Status
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Publication date
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Last updated
                </th>
                <th scope="col" className="px-5 py-3.5 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((story) => (
                <tr key={story.id} className="border-b border-line align-top last:border-b-0">
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/stories/${story.id}`}
                      className="font-semibold text-forest-deep hover:underline"
                    >
                      {story.title}
                    </Link>
                    <p className="mt-1 text-xs text-ink-soft">
                      {story.full_name} · {relationshipLabel(String(story.relationship_key))}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {story.status === 'published' ? (
                        <span className={`${badgeBase} bg-forest text-cream`}>Published</span>
                      ) : (
                        <span className={`${badgeBase} border border-line bg-cream text-ink-soft`}>
                          Draft
                        </span>
                      )}
                      {story.is_featured && (
                        <span className={`${badgeBase} bg-terracotta text-accent-foreground`}>
                          Featured
                        </span>
                      )}
                      {story.show_on_homepage && (
                        <span
                          className={`${badgeBase} border border-forest/30 bg-cream text-forest`}
                        >
                          Homepage
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-ink-soft">
                    {formatDate(String(story.publication_date))}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-ink-soft">
                    {formatDate(String(story.updated_at).slice(0, 10))}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/stories/${story.id}`}
                        className="btn btn-outline btn-sm"
                        aria-label={`Edit ${story.title}`}
                      >
                        Edit
                      </Link>
                      {story.status === 'published' && (
                        <Link
                          href={`/stories/${story.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline btn-sm"
                          aria-label={`View ${story.title} on the website`}
                        >
                          View
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
