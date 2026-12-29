import type { Metadata } from 'next'
import { ContentPage } from '@/components/admin/content-page'
import { EngagementNav } from '@/components/admin/engagement-nav'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Mentorship' }

export default async function AdminMentorshipPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <ContentPage
      contentKey="get_involved.mentorship"
      basePath="/admin/engagement/mentorship"
      eyebrow="Engagement"
      title="Get Involved"
      description="Manage the mentorship information shown on the Get Involved page."
      saved={params.saved === '1'}
      formTitle="Mentorship"
    >
      <EngagementNav active="/admin/engagement/mentorship" />
    </ContentPage>
  )
}
