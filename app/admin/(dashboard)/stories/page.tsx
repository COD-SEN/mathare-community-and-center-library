import type { Metadata } from 'next'
import Link from 'next/link'
import { Archive, ArchiveRestore, ExternalLink, Eye, EyeOff, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react'
import { AutoSubmitSelect } from '@/components/admin/auto-submit-select'
import { ConfirmSubmit } from '@/components/admin/confirm-submit'
import { Badge, Card, EmptyState, Flash, PageHeader, formatDay } from '@/components/admin/ui'
import {
  deleteStoryAction,
  setStoryCategoryAction,
  setStoryFeaturedAction,
  setStoryStatusAction,
  toggleStoryHomepageAction,
} from '@/app/admin/(dashboard)/actions/stories'
import { requireCapability, requireStaff, serviceClient } from '@/lib/admin/server'
import { relationshipLabel } from '@/lib/stories'

export const metadata: Metadata = { title: 'Stories' }

type StoriesPageProps = {
  searchParams: Promise<{
    q?: string
    status?: string
    category?: string
    updated?: string
    deleted?: string
    error?: string
  }>
}

const errorMessages: Record<string, string> = {
  incomplete: 'Add an excerpt (20+ characters) and the full story (50+ characters) before publishing.',
  feature_needs_published: 'Only a published story can be the featured story.',
  feature_failed: 'The featured story could not be changed. Please try again.',
  status_failed: 'The story status could not be changed. Please try again.',
  delete_failed: 'We could not delete that story. Please try again.',
  notfound: 'That story could not be found. It may already have been deleted.',
}

export default async function AdminStoriesPage({ searchParams }: StoriesPageProps) {
  const params = await searchParams
  const session = await requireCapability('stories.view', '/admin/stories')
  const client = serviceClient() ?? session.supabase

  const q = (params.q ?? '').trim()
  const status = params.status ?? 'all'
  const category = params.category ?? 'all'

  const [categoriesResult, storiesResult] = await Promise.all([
    client.from('story_categories').select('id, name, is_active').order('sort_order', { ascending: true }),
    (async () => {
      let query = client
        .from('stories')
        .select(
          'id, slug, title, full_name, relationship_key, status, is_featured, show_on_homepage, publication_date, updated_at, category_id, homepage_order',
        )
      if (q) {
        const term = q.replace(/[%,()]/g, ' ').trim()
        if (term) query = query.or(`title.ilike.%${term}%,full_name.ilike.%${term}%`)
      }
      if (status !== 'all') query = query.eq('status', status)
      if (category === 'none') query = query.is('category_id', null)
      else if (category !== 'all') query = query.eq('category_id', category)
      return query
        .order('is_featured', { ascending: false })
        .order('publication_date', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(300)
    })(),
  ])

  if (storiesResult.error) console.error('Could not load stories for admin list', storiesResult.error)

  const categories = categoriesResult.data ?? []
  const rows = storiesResult.data ?? []
  const categoryMap = new Map(categories.map((item) => [String(item.id), String(item.name)]))

  const canEdit = session.can('stories.edit')
  const canPublish = session.can('stories.publish')
  const canDelete = session.can('stories.delete')

  const buildHref = (overrides: Record<string, string>) => {
    const next = { q, status, category, ...overrides }
    const search = new URLSearchParams()
    if (next.q) search.set('q', next.q)
    if (next.status && next.status !== 'all') search.set('status', next.status)
    if (next.category && next.category !== 'all') search.set('category', next.category)
    const query = search.toString()
    return query ? `/admin/stories?${query}` : '/admin/stories'
  }

  const statusFilters = [
    { value: 'all', label: 'All stories' },
    { value: 'published', label: 'Published' },
    { value: 'draft', label: 'Drafts' },
    { value: 'archived', label: 'Archived' },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Our Stories"
        title="Stories"
        description="Search, filter and manage every community story. Publish, archive, feature and assign categories using the existing Our Stories backend."
        actions={
          canEdit ? (
            <Link href="/admin/stories/new" className="admin-btn admin-btn-primary">
              <Plus size={16} aria-hidden="true" />
              New story
            </Link>
          ) : undefined
        }
      />

      {params.updated && <Flash>Story updated.</Flash>}
      {params.deleted && <Flash>The story has been deleted.</Flash>}
      {params.error && <Flash tone="error">{errorMessages[params.error] ?? 'Something went wrong. Please try again.'}</Flash>}

      <Card flush>
        <form method="get" action="/admin/stories" className="admin-toolbar" role="search">
          {status !== 'all' && <input type="hidden" name="status" value={status} />}
          {category !== 'all' && <input type="hidden" name="category" value={category} />}
          <div className="grid flex-1 gap-1">
            <label htmlFor="story-search" className="admin-label">
              Search stories by title or contributor
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id="story-search"
                name="q"
                type="search"
                defaultValue={q}
                placeholder="Title or contributor name"
                className="admin-input min-w-56 flex-1"
              />
              <select name="category" defaultValue={category} aria-label="Filter by category" className="admin-select w-auto">
                <option value="all">All categories</option>
                <option value="none">Uncategorised</option>
                {categories.map((item) => (
                  <option key={String(item.id)} value={String(item.id)}>
                    {String(item.name)}
                  </option>
                ))}
              </select>
              <button type="submit" className="admin-btn admin-btn-outline">
                <Search size={15} aria-hidden="true" />
                Search
              </button>
              {q && (
                <Link href={buildHref({ q: '' })} className="admin-btn admin-btn-ghost">
                  Clear
                </Link>
              )}
            </div>
          </div>
        </form>

        <nav className="admin-filter-bar" aria-label="Filter stories by status">
          {statusFilters.map((filter) => (
            <Link
              key={filter.value}
              href={buildHref({ status: filter.value })}
              className="admin-chip"
              aria-current={status === filter.value ? 'true' : undefined}
            >
              {filter.label}
            </Link>
          ))}
        </nav>

        {rows.length === 0 ? (
          <EmptyState
            icon={Search}
            title={q || status !== 'all' || category !== 'all' ? 'No matching stories' : 'No stories yet'}
            action={
              canEdit && !q ? (
                <Link href="/admin/stories/new" className="admin-btn admin-btn-primary admin-btn-sm">
                  <Plus size={15} aria-hidden="true" />
                  Add the first story
                </Link>
              ) : undefined
            }
          >
            {q || status !== 'all' || category !== 'all'
              ? 'Try a different search or clear the filters.'
              : 'Community stories you create will appear here.'}
          </EmptyState>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Story</th>
                  <th scope="col">Category</th>
                  <th scope="col">Status</th>
                  <th scope="col">Publication date</th>
                  <th scope="col">Updated</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((story) => {
                  const id = String(story.id)
                  const title = String(story.title)
                  const storyStatus = String(story.status)
                  return (
                    <tr key={id}>
                      <td>
                        <Link
                          href={`/admin/stories/${id}`}
                          className="admin-table-title hover:underline"
                        >
                          {title}
                        </Link>
                        <p className="admin-table-sub">
                          {String(story.full_name)} · {relationshipLabel(String(story.relationship_key))}
                        </p>
                      </td>
                      <td>
                        {canEdit ? (
                          <form action={setStoryCategoryAction}>
                            <input type="hidden" name="id" value={id} />
                            <input type="hidden" name="returnTo" value="/admin/stories" />
                            <AutoSubmitSelect
                              name="categoryId"
                              label={`Category for ${title}`}
                              defaultValue={String(story.category_id ?? '')}
                              options={[
                                { value: '', label: 'Uncategorised' },
                                ...categories
                                  .filter((item) => item.is_active || String(item.id) === String(story.category_id))
                                  .map((item) => ({ value: String(item.id), label: String(item.name) })),
                              ]}
                              className="admin-select !min-h-8 !py-1 !text-xs"
                            />
                          </form>
                        ) : (
                          <span className="text-xs text-[var(--admin-muted)]">
                            {story.category_id ? categoryMap.get(String(story.category_id)) ?? '—' : '—'}
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="flex flex-wrap gap-1.5">
                          <Badge tone={storyStatus}>{storyStatus}</Badge>
                          {story.is_featured && <Badge tone="amber">Featured</Badge>}
                          {story.show_on_homepage && <Badge tone="green">Homepage</Badge>}
                        </div>
                      </td>
                      <td className="whitespace-nowrap">{formatDay(story.publication_date)}</td>
                      <td className="whitespace-nowrap">{formatDay(story.updated_at)}</td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          {canEdit && (
                            <Link
                              href={`/admin/stories/${id}`}
                              className="admin-btn admin-btn-ghost admin-btn-sm"
                              aria-label={`Edit ${title}`}
                            >
                              <Pencil size={14} aria-hidden="true" />
                              Edit
                            </Link>
                          )}
                          {storyStatus === 'published' && (
                            <Link
                              href={`/stories/${String(story.slug)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="admin-btn admin-btn-ghost admin-btn-sm"
                              aria-label={`View ${title} on the website`}
                            >
                              <ExternalLink size={14} aria-hidden="true" />
                            </Link>
                          )}
                          {canPublish && storyStatus !== 'published' && (
                            <form action={setStoryStatusAction}>
                              <input type="hidden" name="id" value={id} />
                              <input type="hidden" name="status" value="published" />
                              <input type="hidden" name="returnTo" value="/admin/stories" />
                              <button
                                type="submit"
                                className="admin-btn admin-btn-ghost admin-btn-sm"
                                aria-label={`Publish ${title}`}
                                title="Publish"
                              >
                                <Eye size={14} aria-hidden="true" />
                              </button>
                            </form>
                          )}
                          {canPublish && storyStatus === 'published' && (
                            <form action={setStoryStatusAction}>
                              <input type="hidden" name="id" value={id} />
                              <input type="hidden" name="status" value="draft" />
                              <input type="hidden" name="returnTo" value="/admin/stories" />
                              <button
                                type="submit"
                                className="admin-btn admin-btn-ghost admin-btn-sm"
                                aria-label={`Unpublish ${title}`}
                                title="Move to drafts"
                              >
                                <EyeOff size={14} aria-hidden="true" />
                              </button>
                            </form>
                          )}
                          {canPublish && storyStatus === 'published' && (
                            <form action={setStoryFeaturedAction}>
                              <input type="hidden" name="id" value={id} />
                              <input type="hidden" name="returnTo" value="/admin/stories" />
                              <button
                                type="submit"
                                className="admin-btn admin-btn-ghost admin-btn-sm"
                                aria-label={story.is_featured ? `Unfeature ${title}` : `Feature ${title}`}
                                title={story.is_featured ? 'Remove featured story' : 'Make featured story'}
                              >
                                <Star
                                  size={14}
                                  aria-hidden="true"
                                  className={story.is_featured ? 'fill-current text-[var(--admin-amber)]' : undefined}
                                />
                              </button>
                            </form>
                          )}
                          {canPublish && storyStatus === 'published' && (
                            <form action={toggleStoryHomepageAction}>
                              <input type="hidden" name="id" value={id} />
                              <input type="hidden" name="returnTo" value="/admin/stories" />
                              <button
                                type="submit"
                                className="admin-btn admin-btn-ghost admin-btn-sm"
                                aria-label={story.show_on_homepage ? `Remove ${title} from homepage` : `Show ${title} on homepage`}
                                title={story.show_on_homepage ? 'Remove from homepage' : 'Show on homepage'}
                              >
                                {story.show_on_homepage ? (
                                  <ArchiveRestore size={14} aria-hidden="true" />
                                ) : (
                                  <Archive size={14} aria-hidden="true" />
                                )}
                              </button>
                            </form>
                          )}
                          {canPublish && storyStatus !== 'archived' && (
                            <form action={setStoryStatusAction}>
                              <input type="hidden" name="id" value={id} />
                              <input type="hidden" name="status" value="archived" />
                              <input type="hidden" name="returnTo" value="/admin/stories" />
                              <button
                                type="submit"
                                className="admin-btn admin-btn-ghost admin-btn-sm"
                                aria-label={`Archive ${title}`}
                                title="Archive"
                              >
                                <Archive size={14} aria-hidden="true" />
                              </button>
                            </form>
                          )}
                          {canPublish && storyStatus === 'archived' && (
                            <form action={setStoryStatusAction}>
                              <input type="hidden" name="id" value={id} />
                              <input type="hidden" name="status" value="draft" />
                              <input type="hidden" name="returnTo" value="/admin/stories" />
                              <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm">
                                <ArchiveRestore size={14} aria-hidden="true" />
                                Restore
                              </button>
                            </form>
                          )}
                          {canDelete && (
                            <form action={deleteStoryAction}>
                              <input type="hidden" name="id" value={id} />
                              <input type="hidden" name="returnTo" value="/admin/stories" />
                              <ConfirmSubmit
                                message={`Delete "${title}"? Its photographs will also be removed. This cannot be undone.`}
                                className="admin-btn admin-btn-ghost admin-btn-sm text-[var(--admin-danger)]"
                              >
                                <Trash2 size={14} aria-hidden="true" />
                                <span className="sr-only">Delete {title}</span>
                              </ConfirmSubmit>
                            </form>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  )
}
