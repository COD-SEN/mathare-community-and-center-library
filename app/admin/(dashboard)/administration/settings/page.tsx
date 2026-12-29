import type { Metadata } from 'next'
import { ContentPage } from '@/components/admin/content-page'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Settings' }

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <ContentPage
      contentKey="site.settings"
      basePath="/admin/administration/settings"
      eyebrow="Administration"
      title="Settings"
      description="Library contact details and website tracking preferences. These values are used by the contact form and privacy-friendly visitor statistics."
      saved={params.saved === '1'}
    />
  )
}
