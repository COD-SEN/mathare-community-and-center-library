import type { Metadata } from 'next'
import { ContentPage } from '@/components/admin/content-page'
import { EntityCrudPage } from '@/components/admin/entity-crud'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Our History' }

export default async function AdminHistoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <>
      <ContentPage
        contentKey="history.page"
        basePath="/admin/content/history"
        eyebrow="Website Content"
        title="Our History"
        description="Add historical milestones with dates, descriptions and photographs. Published milestones appear on the Our History page alongside the existing chapters."
        saved={params.saved === '1'}
        formTitle="History page introduction"
        formSubtitle="Leave the introduction blank to keep the current text."
      >
        <div className="mb-6">
          <EntityCrudPage
            entityKey="milestones"
            basePath="/admin/content/history"
            title="Historical milestones"
            description="Milestones are listed chronologically by position."
            searchParams={params}
            compact
            statusFilter={false}
            createLabel="Add milestone"
          />
        </div>
      </ContentPage>
    </>
  )
}
