import type { Metadata } from 'next'
import { EntityCrudPage } from '@/components/admin/entity-crud'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Albums' }

export default async function AdminMediaAlbumsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <EntityCrudPage
      entityKey="albums"
      basePath="/admin/media/albums"
      eyebrow="Media Library"
      title="Albums"
      description="Group photographs into albums such as events, programmes or the library collection."
      searchParams={params}
      viewCapability="media.view"
      statusFilter={false}
      createLabel="New album"
    />
  )
}
