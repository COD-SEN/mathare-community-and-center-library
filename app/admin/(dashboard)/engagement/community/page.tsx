import type { Metadata } from 'next'
import { ContentPage } from '@/components/admin/content-page'
import { EngagementNav } from '@/components/admin/engagement-nav'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Community Support' }

export default async function AdminCommunitySupportPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <ContentPage
      contentKey="get_involved.community"
      basePath="/admin/engagement/community"
      eyebrow="Engagement"
      title="Get Involved"
      description="Manage the community support information shown on the Get Involved page."
      saved={params.saved === '1'}
      formTitle="Community support"
    >
      <EngagementNav active="/admin/engagement/community" />
    </ContentPage>
  )
}
