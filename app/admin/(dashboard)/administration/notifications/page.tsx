import type { Metadata } from 'next'
import Link from 'next/link'
import { Bell, BellRing, Check } from 'lucide-react'
import { Card, EmptyState, PageHeader, Badge, formatDateTime } from '@/components/admin/ui'
import { markAllNotificationsRead, markNotificationRead } from '@/app/admin/(dashboard)/notifications-actions'
import { requireCapability, serviceClient } from '@/lib/admin/server'

export const metadata: Metadata = { title: 'Notifications' }

const TYPE_LABELS: Record<string, string> = {
  submission: 'Story submission',
  enquiry: 'Contact enquiry',
  media: 'Media upload',
  event: 'Event',
  account: 'Account',
  system: 'System',
}

export default async function AdminNotificationsPage() {
  const session = await requireCapability('notifications.view', '/admin/administration/notifications')
  const client = serviceClient() ?? session.supabase

  const { data, error } = await client
    .from('notifications')
    .select('id, type, title, message, link, is_read, created_at')
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) console.error('Could not load notifications', error)
  const notifications = data ?? []
  const unread = notifications.filter((notification) => !notification.is_read).length

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Notifications"
        description="Alerts for new story submissions, contact enquiries, uploads and account changes. Notifications are created automatically as activity happens."
        actions={
          unread > 0 ? (
            <form action={markAllNotificationsRead}>
              <button type="submit" className="admin-btn admin-btn-primary">
                <Check size={16} aria-hidden="true" />
                Mark all as read ({unread})
              </button>
            </form>
          ) : undefined
        }
      />

      <Card flush>
        {notifications.length === 0 ? (
          <EmptyState icon={Bell} title="No notifications yet">
            Alerts will appear here when new submissions, enquiries or uploads are received.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-[var(--admin-border)]">
            {notifications.map((notification) => (
              <li
                key={String(notification.id)}
                className="flex flex-wrap items-start justify-between gap-3 px-5 py-4"
              >
                <div className="flex min-w-0 gap-3">
                  <span
                    className="mt-1 grid size-8 shrink-0 place-items-center rounded-lg"
                    style={{
                      background: notification.is_read
                        ? 'var(--admin-neutral-soft)'
                        : 'var(--admin-green-soft)',
                      color: notification.is_read ? 'var(--admin-muted)' : 'var(--admin-green)',
                    }}
                  >
                    {notification.is_read ? (
                      <Bell size={15} aria-hidden="true" />
                    ) : (
                      <BellRing size={15} aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-[var(--admin-ink)]">{String(notification.title)}</p>
                      <Badge>{TYPE_LABELS[String(notification.type)] ?? String(notification.type)}</Badge>
                      {!notification.is_read && <Badge tone="red">Unread</Badge>}
                    </div>
                    {notification.message && (
                      <p className="mt-1 text-sm leading-relaxed text-[var(--admin-muted)]">
                        {String(notification.message)}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-[var(--admin-faint)]">
                      {formatDateTime(notification.created_at)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {notification.link && (
                    <Link href={String(notification.link)} className="admin-btn admin-btn-outline admin-btn-sm">
                      Open
                    </Link>
                  )}
                  {!notification.is_read && (
                    <form action={markNotificationRead}>
                      <input type="hidden" name="notificationId" value={String(notification.id)} />
                      <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm">
                        <Check size={14} aria-hidden="true" />
                        Mark read
                      </button>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  )
}
