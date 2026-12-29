import type { Metadata } from 'next'
import { EntityCrudPage } from '@/components/admin/entity-crud'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Documents' }

export default async function AdminDocumentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <EntityCrudPage
      entityKey="documents"
      basePath="/admin/media/documents"
      eyebrow="Media Library"
      title="Documents & Resources"
      description="Upload PDF documents and educational resources. Files are stored privately and are only downloadable from the website when marked public."
      searchParams={params}
      statusFilter={false}
      createLabel="Upload document"
    />
  )
}
