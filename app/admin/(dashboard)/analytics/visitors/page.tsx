import type { Metadata } from 'next'
import { VisitorsView } from '@/components/admin/analytics-views'

export const metadata: Metadata = { title: 'Website Visitors' }

export default async function AdminAnalyticsVisitorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const days = Array.isArray(params.days) ? params.days[0] : params.days
  return <VisitorsView daysParam={days} />
}
