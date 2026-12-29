import type { Metadata } from 'next'
import { ContentPage } from '@/components/admin/content-page'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'About Us' }

export default async function AdminAboutPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <ContentPage
      contentKey="about.page"
      basePath="/admin/content/about"
      eyebrow="Website Content"
      title="About Us"
      description="Manage the introduction, mission, vision, objectives, core values, founder information and Hope and Dignity Kenya details. The existing About page layout is preserved."
      saved={params.saved === '1'}
    />
  )
}
