import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ArrowLeft, CircleCheck, ExternalLink, Info, Trash2 } from 'lucide-react'
import { deleteStory } from '@/app/admin/actions'
import { setStoryCategoryAction } from '@/app/admin/(dashboard)/actions/stories'
import { AutoSubmitSelect } from '@/components/admin/auto-submit-select'
import { ConfirmSubmit } from '@/components/admin/confirm-submit'
import { Flash } from '@/components/admin/ui'
import { StoryEditor } from '@/components/admin/story-editor'
import type { EditorStory } from '@/lib/admin-types'
import { requireStaff, serviceClient } from '@/lib/admin/server'
import { formatDate } from '@/lib/format'
import { isRelationshipKey, type RelationshipKey } from '@/lib/stories'

export const metadata: Metadata = { title: 'Edit story' }

type EditStoryPageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ saved?: string; from?: string }>
}

type PhotoRow = {
  id: string
  image_url: string
  caption: string | null
  alt_text: string | null
  sort_order: number
}

const badgeBase =
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.1em]'

export default async function EditStoryPage({ params, searchParams }: EditStoryPageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams])

  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()

  const session = await requireStaff(`/admin/stories/${id}`)
  if (!session.can('stories.edit')) redirect('/admin/stories')

  const client = serviceClient() ?? session.supabase

  const [{ data: row, error }, categoriesResult] = await Promise.all([
    client
      .from('stories')
      .select(
        'id, slug, title, full_name, relationship_key, relationship, excerpt, body, cover_image_url, cover_image_alt, publication_date, is_featured, show_on_homepage, status, updated_at, category_id, story_photos ( id, image_url, caption, alt_text, sort_order )',
      )
      .eq('id', id)
      .maybeSingle(),
    client.from('story_categories').select('id, name').order('sort_order', { ascending: true }),
  ])

  if (error || !row) {
    if (error) console.error('Could not load story for editing', error)
    notFound()
  }

  const categories = categoriesResult.data ?? []

  const photoRows = ((row.story_photos ?? []) as PhotoRow[])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)

  const relationshipKey: RelationshipKey = isRelationshipKey(row.relationship_key)
    ? row.relationship_key
    : 'other'

  const story: EditorStory = {
    id: String(row.id),
    title: String(row.title),
    fullName: String(row.full_name),
    relationshipKey,
    relationship: String(row.relationship),
    excerpt: String(row.excerpt ?? ''),
    body: String(row.body ?? ''),
    coverImageUrl: (row.cover_image_url as string | null) ?? null,
    coverImageAlt: (row.cover_image_alt as string | null) ?? null,
    publicationDate: String(row.publication_date),
    isFeatured: Boolean(row.is_featured),
    showOnHomepage: Boolean(row.show_on_homepage),
    status: row.status === 'published' ? 'published' : 'draft',
    updatedAt: String(row.updated_at),
    photos: photoRows.map((photo) => ({
      id: photo.id,
      imageUrl: photo.image_url,
      caption: photo.caption,
      altText: photo.alt_text,
    })),
  }

  return (
    <div>
      <Link
        href="/admin/stories"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        Back to stories
      </Link>

      <header className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <p className="eyebrow">Our Stories</p>
          <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
            {story.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {story.status === 'published' ? (
              <span className={`${badgeBase} bg-forest text-cream`}>Published</span>
            ) : (
              <span className={`${badgeBase} border border-line bg-white text-ink-soft`}>Draft</span>
            )}
            {story.isFeatured && (
              <span className={`${badgeBase} bg-terracotta text-accent-foreground`}>Featured</span>
            )}
            {story.showOnHomepage && (
              <span className={`${badgeBase} border border-forest/30 bg-white text-forest`}>
                On homepage
              </span>
            )}
            <span className="text-sm text-ink-soft">
              Publication date {formatDate(story.publicationDate)}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {story.status === 'published' && (
            <Link
              href={`/stories/${String(row.slug)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm"
            >
              <ExternalLink size={15} aria-hidden="true" />
              View on site
            </Link>
          )}
          <form action={deleteStory}>
            <input type="hidden" name="storyId" value={story.id} />
            <ConfirmSubmit
              message={`Delete “${story.title}”? This cannot be undone.`}
              className="btn btn-outline btn-sm border-destructive text-destructive hover:bg-destructive hover:text-primary-foreground"
            >
              <Trash2 size={15} aria-hidden="true" />
              Delete
            </ConfirmSubmit>
          </form>
        </div>
      </header>

      {query.saved && (
        <p
          role="status"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-forest-mid/25 bg-white p-4 text-sm text-forest-deep"
        >
          <CircleCheck size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-forest-mid" />
          Your changes have been saved.
        </p>
      )}
      {query.from === 'submission' && (
        <p
          role="status"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-forest-mid/25 bg-white p-4 text-sm text-forest-deep"
        >
          <Info size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-forest-mid" />
          The submission was approved and copied into this private draft, along with its
          photograph. Review the details, add a short excerpt if needed, then publish it to Our
          Stories.
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-end gap-4 rounded-xl border border-line bg-white p-4">
        <form action={setStoryCategoryAction} className="min-w-56">
          <label htmlFor="story-category" className="admin-label">
            Story category
          </label>
          <input type="hidden" name="id" value={story.id} />
          <input type="hidden" name="returnTo" value={`/admin/stories/${story.id}`} />
          <AutoSubmitSelect
            name="categoryId"
            label="Story category"
            defaultValue={String((row as { category_id?: string | null }).category_id ?? '')}
            options={[
              { value: '', label: 'Uncategorised' },
              ...categories.map((category) => ({ value: String(category.id), label: String(category.name) })),
            ]}
          />
        </form>
        <p className="text-xs leading-relaxed text-ink-soft">
          Categories are managed under Stories › Categories and group the story on the Our Stories
          page. Changing the category saves immediately.
        </p>
      </div>

      <div className="mt-8">
        <StoryEditor key={story.updatedAt} story={story} />
      </div>
    </div>
  )
}
