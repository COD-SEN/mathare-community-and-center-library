import type { Metadata } from 'next'
import { ContentPage } from '@/components/admin/content-page'
import { EngagementNav } from '@/components/admin/engagement-nav'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Donations' }

export default async function AdminDonationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <ContentPage
      contentKey="get_involved.donations"
      basePath="/admin/engagement/donations"
      eyebrow="Engagement"
      title="Get Involved"
      description="Manage the donations information shown on the Get Involved page."
      saved={params.saved === '1'}
      formTitle="Donations"
    >
      <EngagementNav active="/admin/engagement/donations" />
    </ContentPage>
  )
}
