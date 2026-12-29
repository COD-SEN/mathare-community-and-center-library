import type { Metadata } from 'next'
import { ContentPage } from '@/components/admin/content-page'
import { EngagementNav } from '@/components/admin/engagement-nav'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Volunteering' }

export default async function AdminVolunteeringPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <ContentPage
      contentKey="get_involved.volunteering"
      basePath="/admin/engagement/volunteering"
      eyebrow="Engagement"
      title="Get Involved"
      description="Keep volunteering, donations, partnerships, mentorship and community support information up to date. Details you add appear on the Get Involved page."
      saved={params.saved === '1'}
      formTitle="Volunteering"
    >
      <EngagementNav active="/admin/engagement/volunteering" />
    </ContentPage>
  )
}
