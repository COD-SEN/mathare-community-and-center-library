import type { Metadata } from 'next'
import { ContentPage } from '@/components/admin/content-page'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Page Metadata' }

export default async function AdminSeoMetadataPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <ContentPage
      contentKey="seo.metadata"
      basePath="/admin/seo/metadata"
      eyebrow="SEO"
      title="Page Metadata"
      description="Manage page titles and meta descriptions for the main website pages, plus indexing preferences. Blank fields use the existing defaults."
      saved={params.saved === '1'}
    />
  )
}
