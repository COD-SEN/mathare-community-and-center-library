import type { Metadata } from 'next'
import { ContentPage } from '@/components/admin/content-page'
import { readParams } from '@/lib/admin/page-utils'

export const metadata: Metadata = { title: 'Social Sharing' }

export default async function AdminSeoSocialPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  return (
    <ContentPage
      contentKey="seo.social"
      basePath="/admin/seo/social"
      eyebrow="SEO"
      title="Social Sharing"
      description="Open Graph and social sharing settings used when website links are shared."
      saved={params.saved === '1'}
    />
  )
}
