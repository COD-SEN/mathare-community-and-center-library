import type { Metadata } from 'next'
import { EntityCrudPage } from '@/components/admin/entity-crud'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Story Categories' }

export default async function AdminStoryCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <EntityCrudPage
      entityKey="story-categories"
      basePath="/admin/stories/categories"
      eyebrow="Our Stories"
      title="Story Categories"
      description="Categories group stories on the Our Stories page. Each category maps onto one of the existing contributor relationship types, so the public submission form and existing stories keep working unchanged."
      searchParams={params}
      statusFilter={false}
      createLabel="New category"
    />
  )
}
