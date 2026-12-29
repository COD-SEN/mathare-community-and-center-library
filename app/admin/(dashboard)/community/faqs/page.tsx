import type { Metadata } from 'next'
import { EntityCrudPage } from '@/components/admin/entity-crud'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'FAQs' }

export default async function AdminFaqsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <EntityCrudPage
      entityKey="faqs"
      basePath="/admin/community/faqs"
      eyebrow="Community"
      title="FAQs"
      description="Add questions and answers, organise them by category and reorder them. Published FAQs appear on the Contact page."
      searchParams={params}
      statusFilter={false}
      createLabel="New FAQ"
    />
  )
}
