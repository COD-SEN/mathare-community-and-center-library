import type { Metadata } from 'next'
import { ContentPage } from '@/components/admin/content-page'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Themes' }

export default async function AdminThemesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <ContentPage
      contentKey="appearance.theme"
      basePath="/admin/appearance/themes"
      eyebrow="Appearance"
      title="Themes"
      description="Choose the default green or red theme, decide whether visitors may switch between them, and maintain the approved brand colours. The existing theme switcher keeps working."
      saved={params.saved === '1'}
    />
  )
}
