import type { Metadata } from 'next'
import { PopularView } from '@/components/admin/analytics-views'

export const metadata: Metadata = { title: 'Popular Pages' }

export default async function AdminAnalyticsPopularPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const days = Array.isArray(params.days) ? params.days[0] : params.days
  return <PopularView daysParam={days} />
}
