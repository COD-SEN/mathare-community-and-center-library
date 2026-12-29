import type { Metadata } from 'next'
import { ContentPage } from '@/components/admin/content-page'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Navigation' }

export default async function AdminNavigationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <ContentPage
      contentKey="appearance.navigation"
      basePath="/admin/appearance/navigation"
      eyebrow="Appearance"
      title="Navigation"
      description="Rename, reorder and reorganise the primary navigation and the three footer link groups. Leave a list blank to use the existing links."
      saved={params.saved === '1'}
    />
  )
}
