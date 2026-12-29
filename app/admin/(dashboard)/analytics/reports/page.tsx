import type { Metadata } from 'next'
import { ReportsView } from '@/components/admin/analytics-views'

export const metadata: Metadata = { title: 'Reports' }

export default async function AdminAnalyticsReportsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const days = Array.isArray(params.days) ? params.days[0] : params.days
  return <ReportsView daysParam={days} />
}
