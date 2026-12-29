import type { Metadata } from 'next'
import Link from 'next/link'
import { ContentPage } from '@/components/admin/content-page'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Highlights' }

export default async function AdminHomepageHighlightsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <ContentPage
      contentKey="homepage.highlights"
      basePath="/admin/homepage/highlights"
      eyebrow="Homepage"
      title="Highlights"
      description="The “Who we are”, “Our Library” and “Our impact” sections of the homepage, including the list of what the library offers."
      saved={params.saved === '1'}
      headerActions={
        <>
          <Link href="/admin/content/programmes" className="admin-btn admin-btn-outline">
            Manage programmes
          </Link>
          <Link href="/admin/homepage/featured" className="admin-btn admin-btn-outline">
            Featured content
          </Link>
        </>
      }
    />
  )
}
