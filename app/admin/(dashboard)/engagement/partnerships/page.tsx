import type { Metadata } from 'next'
import { ContentPage } from '@/components/admin/content-page'
import { EngagementNav } from '@/components/admin/engagement-nav'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Partnerships' }

export default async function AdminPartnershipsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <ContentPage
      contentKey="get_involved.partnerships"
      basePath="/admin/engagement/partnerships"
      eyebrow="Engagement"
      title="Get Involved"
      description="Manage the partnerships information shown on the Get Involved page."
      saved={params.saved === '1'}
      formTitle="Partnerships"
    >
      <EngagementNav active="/admin/engagement/partnerships" />
    </ContentPage>
  )
}
