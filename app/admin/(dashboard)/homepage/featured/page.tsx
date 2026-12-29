import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowDown, ArrowUp, Eye, EyeOff, Star } from 'lucide-react'
import { Badge, Card, EmptyState, Flash, PageHeader, formatDay } from '@/components/admin/ui'
import {
  moveHomepageStoryAction,
  setStoryFeaturedAction,
  toggleStoryHomepageAction,
} from '@/app/admin/(dashboard)/actions/stories'
import { requireCapability, serviceClient } from '@/lib/admin/server'
import { relationshipLabel } from '@/lib/stories'

export const metadata: Metadata = { title: 'Featured Content' }

type FeaturedPageProps = {
  searchParams: Promise<{ updated?: string; error?: string }>
}

const errors: Record<string, string> = {
  feature_needs_published: 'Only a published story can be the featured story.',
  feature_failed: 'The featured story could not be changed. Please try again.',
}

export default async function AdminFeaturedContentPage({ searchParams }: FeaturedPageProps) {
  const params = await searchParams
  const session = await requireCapability('homepage.manage', '/admin/homepage/featured')
  const client = serviceClient() ?? session.supabase
  const canManageStories = session.can('stories.publish')

  const [storiesResult, programmesResult] = await Promise.all([
    client
      .from('stories')
      .select('id, slug, title, full_name, relationship_key, status, is_featured, show_on_homepage, homepage_order, publication_date')
      .eq('status', 'published')
      .order('is_featured', { ascending: false })
      .order('homepage_order', { ascending: true })
      .order('publication_date', { ascending: false }),
    client
      .from('programmes')
      .select('id, title, subtitle, status, is_featured, sort_order')
      .eq('status', 'published')
      .order('sort_order', { ascending: true }),
  ])

  const stories = storiesResult.data ?? []
  const programmes = programmesResult.data ?? []

  const featured = stories.find((story) => story.is_featured) ?? null
  const homepageStories = stories
    .filter((story) => story.show_on_homepage)
    .sort((a, b) => {
      const order = Number(a.homepage_order ?? 0) - Number(b.homepage_order ?? 0)
      if (order !== 0 && (Number(a.homepage_order ?? 0) > 0 || Number(b.homepage_order ?? 0) > 0)) return order
      return String(b.publication_date).localeCompare(String(a.publication_date))
    })
  const otherStories = stories.filter((story) => !story.show_on_homepage)

  return (
    <>
      <PageHeader
        eyebrow="Homepage"
        title="Featured Content"
        description="Choose the single featured story shown at the top of Our Stories, arrange the stories that appear in the homepage Our Stories section, and review featured programmes."
      />

      {params.updated && <Flash>Homepage content updated.</Flash>}
      {params.error && <Flash tone="error">{errors[params.error] ?? 'That change could not be saved.'}</Flash>}

      <div className="grid gap-5">
        <Card
          title="Featured story"
          subtitle="The first featured story appears prominently on the Our Stories page and story listings."
        >
          {featured ? (
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[var(--admin-border)] bg-[#fafcfb] p-4">
              <span className="admin-stat-icon" data-tone="amber">
                <Star size={17} aria-hidden="true" className="fill-current" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[var(--admin-ink)]">{String(featured.title)}</p>
                <p className="mt-0.5 text-xs text-[var(--admin-muted)]">
                  {String(featured.full_name)} · {relationshipLabel(String(featured.relationship_key))} ·
                  Published {formatDay(featured.publication_date)}
                </p>
              </div>
              {canManageStories && (
                <form action={setStoryFeaturedAction}>
                  <input type="hidden" name="id" value={String(featured.id)} />
                  <input type="hidden" name="returnTo" value="/admin/homepage/featured" />
                  <button type="submit" className="admin-btn admin-btn-outline admin-btn-sm">
                    Remove featured status
                  </button>
                </form>
              )}
              <Link href={`/admin/stories/${String(featured.id)}`} className="admin-btn admin-btn-ghost admin-btn-sm">
                Edit story
              </Link>
            </div>
          ) : (
            <EmptyState icon={Star} title="No featured story yet">
              Choose one published story below to hold the featured spot.
            </EmptyState>
          )}

          {canManageStories && stories.length > 0 && (
            <div className="mt-4">
              <p className="admin-label">Make a published story the featured story</p>
              <div className="grid gap-2">
                {stories
                  .filter((story) => !story.is_featured)
                  .map((story) => (
                    <div
                      key={String(story.id)}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--admin-border)] px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--admin-ink)]">{String(story.title)}</p>
                        <p className="text-xs text-[var(--admin-muted)]">
                          {String(story.full_name)} · Published {formatDay(story.publication_date)}
                        </p>
                      </div>
                      <form action={setStoryFeaturedAction}>
                        <input type="hidden" name="id" value={String(story.id)} />
                        <input type="hidden" name="returnTo" value="/admin/homepage/featured" />
                        <button type="submit" className="admin-btn admin-btn-outline admin-btn-sm">
                          <Star size={14} aria-hidden="true" />
                          Feature
                        </button>
                      </form>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </Card>

        <Card
          title="Homepage Our Stories section"
          subtitle="Stories marked “Show on homepage” appear in this order. The first three are shown on the homepage."
        >
          {homepageStories.length === 0 ? (
            <EmptyState icon={Eye} title="No stories on the homepage yet">
              Add a published story to the homepage below.
            </EmptyState>
          ) : (
            <ol className="grid gap-2">
              {homepageStories.map((story, index) => (
                <li
                  key={String(story.id)}
                  className="flex flex-wrap items-center gap-3 rounded-lg border border-[var(--admin-border)] px-3 py-2.5"
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--admin-green-soft)] text-xs font-bold text-[var(--admin-green)]">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--admin-ink)]">{String(story.title)}</p>
                    <p className="text-xs text-[var(--admin-muted)]">
                      {String(story.full_name)} · Published {formatDay(story.publication_date)}
                    </p>
                  </div>
                  {story.is_featured && <Badge tone="amber">Featured</Badge>}
                  {canManageStories && (
                    <div className="flex items-center gap-1">
                      <form action={moveHomepageStoryAction}>
                        <input type="hidden" name="id" value={String(story.id)} />
                        <input type="hidden" name="direction" value="up" />
                        <input type="hidden" name="returnTo" value="/admin/homepage/featured" />
                        <button
                          type="submit"
                          className="admin-btn admin-btn-ghost admin-btn-sm"
                          aria-label={`Move ${String(story.title)} up`}
                          disabled={index === 0}
                        >
                          <ArrowUp size={14} aria-hidden="true" />
                        </button>
                      </form>
                      <form action={moveHomepageStoryAction}>
                        <input type="hidden" name="id" value={String(story.id)} />
                        <input type="hidden" name="direction" value="down" />
                        <input type="hidden" name="returnTo" value="/admin/homepage/featured" />
                        <button
                          type="submit"
                          className="admin-btn admin-btn-ghost admin-btn-sm"
                          aria-label={`Move ${String(story.title)} down`}
                          disabled={index === homepageStories.length - 1}
                        >
                          <ArrowDown size={14} aria-hidden="true" />
                        </button>
                      </form>
                      <form action={toggleStoryHomepageAction}>
                        <input type="hidden" name="id" value={String(story.id)} />
                        <input type="hidden" name="returnTo" value="/admin/homepage/featured" />
                        <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm">
                          <EyeOff size={14} aria-hidden="true" />
                          Remove
                        </button>
                      </form>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}

          {canManageStories && otherStories.length > 0 && (
            <div className="mt-5">
              <p className="admin-label">Add a published story to the homepage</p>
              <div className="grid gap-2">
                {otherStories.map((story) => (
                  <div
                    key={String(story.id)}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--admin-border)] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--admin-ink)]">{String(story.title)}</p>
                      <p className="text-xs text-[var(--admin-muted)]">
                        {String(story.full_name)} · Published {formatDay(story.publication_date)}
                      </p>
                    </div>
                    <form action={toggleStoryHomepageAction}>
                      <input type="hidden" name="id" value={String(story.id)} />
                      <input type="hidden" name="returnTo" value="/admin/homepage/featured" />
                      <button type="submit" className="admin-btn admin-btn-outline admin-btn-sm">
                        <Eye size={14} aria-hidden="true" />
                        Show on homepage
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        <Card
          title="Featured programmes"
          subtitle="Published programmes are shown on the homepage. Feature the ones you want to highlight."
          actions={
            session.can('content.manage') ? (
              <Link href="/admin/content/programmes" className="admin-btn admin-btn-outline admin-btn-sm">
                Manage programmes
              </Link>
            ) : undefined
          }
        >
          {programmes.length === 0 ? (
            <EmptyState title="No published programmes yet">
              Add programmes under Website Content › Programmes.
            </EmptyState>
          ) : (
            <ul className="grid gap-2">
              {programmes.map((programme) => (
                <li
                  key={String(programme.id)}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--admin-border)] px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--admin-ink)]">{String(programme.title)}</p>
                    <p className="text-xs text-[var(--admin-muted)]">{String(programme.subtitle ?? '')}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {programme.is_featured ? <Badge tone="amber">Featured</Badge> : <Badge>Standard</Badge>}
                    <span className="text-xs text-[var(--admin-faint)]">Position {String(programme.sort_order)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  )
}
