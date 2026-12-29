import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Activity,
  Archive,
  CalendarDays,
  FileText,
  GraduationCap,
  Image,
  Inbox,
  Mail,
  Megaphone,
  PenLine,
  Plus,
  Star,
  UploadCloud,
} from 'lucide-react'
import { PageHeader, StatCard, Card, EmptyState, Badge, Flash, TextLink, formatDateTime } from '@/components/admin/ui'
import { requireStaff } from '@/lib/admin/server'
import { createAdminClient } from '@/lib/supabase/admin'

export const metadata: Metadata = { title: 'Overview' }

type OverviewProps = { searchParams: Promise<{ denied?: string; welcome?: string }> }

function countOf(result: { count: number | null; error: unknown }) {
  if (result.error) console.error('Overview count failed', result.error)
  return result.count ?? 0
}

export default async function AdminOverviewPage({ searchParams }: OverviewProps) {
  const params = await searchParams
  const session = await requireStaff('/admin')
  const client = createAdminClient() ?? session.supabase

  const nowIso = new Date().toISOString()

  const [
    publishedStories,
    pendingSubmissions,
    draftStories,
    archivedStories,
    photographs,
    publishedProgrammes,
    upcomingEvents,
    unreadEnquiries,
    recentStories,
    pendingList,
    activity,
    notifications,
  ] = await Promise.all([
    client.from('stories').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    client.from('story_submissions').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    client.from('stories').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
    client.from('stories').select('id', { count: 'exact', head: true }).eq('status', 'archived'),
    client.from('media_assets').select('id', { count: 'exact', head: true }),
    client.from('programmes').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    client
      .from('events')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'published')
      .gte('starts_at', nowIso),
    client.from('enquiries').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    client
      .from('stories')
      .select('id, title, full_name, status, is_featured, publication_date, updated_at')
      .order('updated_at', { ascending: false })
      .limit(6),
    client
      .from('story_submissions')
      .select('id, full_name, title, created_at')
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(5),
    client
      .from('admin_audit_logs')
      .select('id, action, entity_type, created_at, actor_id, metadata')
      .order('created_at', { ascending: false })
      .limit(7),
    client
      .from('notifications')
      .select('id, title, message, link, is_read, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  const stories = recentStories.data ?? []
  const pending = pendingList.data ?? []
  const activityRows = activity.data ?? []
  const notificationRows = notifications.data ?? []

  // Resolve actor names for the activity list.
  const actorIds = Array.from(new Set(activityRows.map((row) => row.actor_id).filter(Boolean))) as string[]
  const actorNames = new Map<string, string>()
  if (actorIds.length > 0) {
    const { data: profiles } = await client.from('profiles').select('id, full_name, username').in('id', actorIds)
    for (const profile of profiles ?? []) {
      actorNames.set(String(profile.id), String(profile.full_name || profile.username || 'Administrator'))
    }
  }

  const quickActions = [
    { href: '/admin/stories/new', label: 'Add a story', icon: Plus, capability: 'stories.edit' as const },
    { href: '/admin/media/upload', label: 'Upload photographs', icon: UploadCloud, capability: 'media.manage' as const },
    { href: '/admin/submissions', label: 'Review submissions', icon: Inbox, capability: 'submissions.view' as const },
    { href: '/admin/community/events', label: 'Add an event', icon: CalendarDays, capability: 'community.manage' as const },
    { href: '/admin/content/programmes', label: 'Manage programmes', icon: GraduationCap, capability: 'content.manage' as const },
    { href: '/admin/homepage/hero-slideshow', label: 'Edit homepage', icon: FileText, capability: 'homepage.manage' as const },
  ].filter((action) => session.can(action.capability))

  return (
    <>
      <PageHeader
        eyebrow="Dashboard"
        title={`Welcome back, ${session.profile.fullName || 'Administrator'}`}
        description="A live overview of the library website — stories, submissions, media, programmes, events and enquiries, read directly from the database."
        actions={
          session.can('stories.edit') ? (
            <Link href="/admin/stories/new" className="admin-btn admin-btn-primary">
              <Plus size={16} aria-hidden="true" />
              Add story
            </Link>
          ) : null
        }
      />

      {params.denied === '1' && (
        <Flash tone="error">Your account does not have permission to open that section.</Flash>
      )}

      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Published stories" value={countOf(publishedStories)} icon={FileText} href="/admin/stories?status=published" />
        <StatCard label="Pending submissions" value={countOf(pendingSubmissions)} icon={Inbox} tone="amber" href="/admin/submissions" />
        <StatCard label="Draft stories" value={countOf(draftStories)} icon={PenLine} tone="amber" href="/admin/stories?status=draft" />
        <StatCard label="Archived stories" value={countOf(archivedStories)} icon={Archive} href="/admin/stories?status=archived" />
        <StatCard label="Uploaded photographs" value={countOf(photographs)} icon={Image} href="/admin/media" />
        <StatCard label="Published programmes" value={countOf(publishedProgrammes)} icon={GraduationCap} href="/admin/content/programmes" />
        <StatCard label="Upcoming events" value={countOf(upcomingEvents)} icon={CalendarDays} href="/admin/community/events" />
        <StatCard label="Unread enquiries" value={countOf(unreadEnquiries)} icon={Mail} tone="red" href="/admin/engagement/enquiries?status=new" />
      </section>

      {quickActions.length > 0 && (
        <section aria-label="Quick actions" className="mt-6 flex flex-wrap gap-2">
          {quickActions.map((action) => (
            <Link key={action.href} href={action.href} className="admin-btn admin-btn-outline admin-btn-sm">
              <action.icon size={15} aria-hidden="true" />
              {action.label}
            </Link>
          ))}
        </section>
      )}

      <div className="mt-6 grid gap-5 xl:grid-cols-3">
        <Card
          className="xl:col-span-2"
          title="Recently published stories"
          subtitle="Latest changes to Our Stories"
          flush
          actions={<TextLink href="/admin/stories">All stories</TextLink>}
        >
          {stories.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No stories yet"
              action={
                session.can('stories.edit') ? (
                  <Link href="/admin/stories/new" className="admin-btn admin-btn-primary admin-btn-sm">
                    <Plus size={15} aria-hidden="true" />
                    Add the first story
                  </Link>
                ) : undefined
              }
            >
              Community stories you publish will appear here.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-[var(--admin-border)]">
              {stories.map((story) => (
                <li key={String(story.id)}>
                  <Link
                    href={`/admin/stories/${story.id}`}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[#fafcfb]"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-[var(--admin-ink)]">
                        {story.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-[var(--admin-muted)]">
                        {story.full_name} · Updated {formatDateTime(story.updated_at)}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      {story.is_featured && <Star size={14} aria-label="Featured" className="text-[var(--admin-amber)]" />}
                      <Badge tone={String(story.status)}>{String(story.status)}</Badge>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Notifications"
          subtitle="Recent administrator alerts"
          flush
          actions={<TextLink href="/admin/administration/notifications">All</TextLink>}
        >
          {notificationRows.length === 0 ? (
            <EmptyState icon={Megaphone} title="Nothing new">
              New submissions, enquiries and system alerts will show up here.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-[var(--admin-border)]">
              {notificationRows.map((notification) => (
                <li key={String(notification.id)} className="px-5 py-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-[var(--admin-ink)]">{notification.title}</p>
                    {!notification.is_read && (
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[var(--admin-danger)]" aria-hidden="true" />
                    )}
                  </div>
                  {notification.message && (
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--admin-muted)]">
                      {notification.message}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] text-[var(--admin-faint)]">
                    {formatDateTime(notification.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card
          title="Latest submissions awaiting review"
          subtitle="Community stories shared through the website"
          flush
          actions={<TextLink href="/admin/submissions">Open inbox</TextLink>}
        >
          {pending.length === 0 ? (
            <EmptyState icon={Inbox} title="No submissions waiting">
              When a visitor shares their story, it will appear here for review.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-[var(--admin-border)]">
              {pending.map((submission) => (
                <li key={String(submission.id)}>
                  <Link
                    href="/admin/submissions"
                    className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[#fafcfb]"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-[var(--admin-ink)]">
                        {submission.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-[var(--admin-muted)]">
                        {submission.full_name} · {formatDateTime(submission.created_at)}
                      </span>
                    </span>
                    <Badge tone="amber">Pending</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Recent administrative activity"
          subtitle="Every dashboard action is recorded"
          flush
          actions={<TextLink href="/admin/administration/activity-logs">Full log</TextLink>}
        >
          {activityRows.length === 0 ? (
            <EmptyState icon={Activity} title="No activity recorded yet">
              Changes made in the dashboard will be logged here.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-[var(--admin-border)]">
              {activityRows.map((entry) => (
                <li key={String(entry.id)} className="flex items-start justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--admin-ink)]">
                      {String(entry.action).replace(/_/g, ' ')}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--admin-muted)]">
                      {entry.actor_id ? actorNames.get(String(entry.actor_id)) ?? 'Administrator' : 'System'} ·{' '}
                      {String(entry.entity_type).replace(/_/g, ' ')}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-[var(--admin-faint)]">
                    {formatDateTime(entry.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  )
}
