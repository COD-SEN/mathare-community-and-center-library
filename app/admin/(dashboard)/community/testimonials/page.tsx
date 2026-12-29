import type { Metadata } from 'next'
import { EntityCrudPage } from '@/components/admin/entity-crud'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Testimonials' }

export default async function AdminTestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <EntityCrudPage
      entityKey="testimonials"
      basePath="/admin/community/testimonials"
      eyebrow="Community"
      title="Testimonials"
      description="Review submitted testimonials, approve them for publication and feature the ones shown on the About page and homepage."
      searchParams={params}
      createLabel="New testimonial"
    />
  )
}
