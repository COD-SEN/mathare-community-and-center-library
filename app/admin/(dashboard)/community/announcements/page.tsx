import type { Metadata } from 'next'
import { EntityCrudPage } from '@/components/admin/entity-crud'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Announcements' }

export default async function AdminAnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <EntityCrudPage
      entityKey="announcements"
      basePath="/admin/community/announcements"
      eyebrow="Community"
      title="Announcements"
      description="Share community announcements. Published announcements appear on the News & Updates page and in the homepage announcements section."
      searchParams={params}
      createLabel="New announcement"
    />
  )
}
