import type { Metadata } from 'next'
import { EntityCrudPage } from '@/components/admin/entity-crud'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Programmes' }

export default async function AdminProgrammesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <EntityCrudPage
      entityKey="programmes"
      basePath="/admin/content/programmes"
      eyebrow="Website Content"
      title="Programmes"
      description="Create, edit, publish and reorder the library programmes shown on the homepage and the Programmes page."
      searchParams={params}
      createLabel="New programme"
    />
  )
}
