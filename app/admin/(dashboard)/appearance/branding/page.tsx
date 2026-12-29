import type { Metadata } from 'next'
import { ContentPage } from '@/components/admin/content-page'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Branding' }

export default async function AdminBrandingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <ContentPage
      contentKey="appearance.branding"
      basePath="/admin/appearance/branding"
      eyebrow="Appearance"
      title="Branding"
      description="Organisation name, motto, footer introduction and contact details used in the website header and footer."
      saved={params.saved === '1'}
    />
  )
}
