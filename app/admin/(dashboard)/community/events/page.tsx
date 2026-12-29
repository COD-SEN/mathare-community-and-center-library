import type { Metadata } from 'next'
import { EntityCrudPage } from '@/components/admin/entity-crud'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Events' }

export default async function AdminEventsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <EntityCrudPage
      entityKey="events"
      basePath="/admin/community/events"
      eyebrow="Community"
      title="Events"
      description="Manage upcoming and past events with posters, dates, times and venues. Published events appear on the News & Updates page and the homepage."
      searchParams={params}
      createLabel="New event"
    />
  )
}
