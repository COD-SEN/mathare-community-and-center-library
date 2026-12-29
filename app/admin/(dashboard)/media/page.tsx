import type { Metadata } from 'next'
import { EntityCrudPage } from '@/components/admin/entity-crud'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'All Photos' }

export default async function AdminMediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <EntityCrudPage
      entityKey="media"
      basePath="/admin/media"
      eyebrow="Media Library"
      title="All Photos"
      description="Every photograph stored for the website. Images are kept in the existing Supabase Storage bucket and linked to albums, website sections, stories and the homepage slideshow."
      searchParams={params}
      viewCapability="media.view"
      categoryFilter
      createLabel="Add photograph"
    />
  )
}
