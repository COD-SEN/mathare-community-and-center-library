import type { Metadata } from 'next'
import { ActivityLogsView } from '@/components/admin/activity-view'

export const metadata: Metadata = { title: 'Activity Logs' }

export default function AdminActivityLogsPage() {
  return <ActivityLogsView eyebrow="Administration" title="Activity Logs" />
}
