import type { Metadata } from 'next'
import { ActivityLogsView } from '@/components/admin/activity-view'

export const metadata: Metadata = { title: 'Activity' }

export default function AdminActivityPage() {
  return <ActivityLogsView eyebrow="Dashboard" title="Activity" />
}
