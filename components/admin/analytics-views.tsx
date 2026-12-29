import Link from 'next/link'
import {
  BarChart3,
  BookOpen,
  Download,
  Eye,
  FileText,
  Image,
  Inbox,
  Mail,
  MousePointerClick,
  Smartphone,
  Users,
} from 'lucide-react'
import { Card, EmptyState, Flash, PageHeader, StatCard, formatDay } from '@/components/admin/ui'
import {
  loadAnalytics,
  loadContentMetrics,
  parseRange,
  percentChange,
} from '@/lib/admin/analytics'
import { requireCapability, serviceClient } from '@/lib/admin/server'

function RangeNav({ basePath, days }: { basePath: string; days: number }) {
  return (
    <nav aria-label="Date range" className="flex flex-wrap gap-2">
      {[7, 30, 90].map((option) => (
        <Link
          key={option}
          href={`${basePath}?days=${option}`}
          className="admin-chip"
          aria-current={days === option ? 'true' : undefined}
        >
          Last {option} days
        </Link>
      ))}
    </nav>
  )
}

function BarList({
  items,
  emptyLabel,
}: {
  items: { label: string; value: number; hint?: string }[]
  emptyLabel: string
}) {
  if (items.length === 0) {
    return <p className="text-sm text-[var(--admin-muted)]">{emptyLabel}</p>
  }
  const max = Math.max(...items.map((item) => item.value), 1)
  return (
    <ul className="grid gap-3">
      {items.map((item) => (
        <li key={item.label}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate font-medium text-[var(--admin-ink)]">{item.label}</span>
            <span className="shrink-0 text-xs text-[var(--admin-muted)]">
              {item.value.toLocaleString('en-GB')}
              {item.hint ? ` · ${item.hint}` : ''}
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--admin-neutral-soft)]">
            <div
              className="h-full rounded-full bg-[var(--admin-green-mid)]"
              style={{ width: `${Math.max(3, Math.round((item.value / max) * 100))}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

function DailyChart({ daily }: { daily: { day: string; views: number; visitors: number }[] }) {
  if (daily.length === 0) {
    return (
      <p className="text-sm text-[var(--admin-muted)]">
        No page views have been recorded in this period yet.
      </p>
    )
  }
  const max = Math.max(...daily.map((entry) => entry.views), 1)
  return (
    <div>
      <div className="flex h-44 items-end gap-1" role="img" aria-label="Daily page views">
        {daily.map((entry) => (
          <div
            key={entry.day}
            className="group relative flex h-full flex-1 items-end"
            title={`${entry.day}: ${entry.views} views, ${entry.visitors} visitors`}
          >
            <div
              className="w-full rounded-t bg-[var(--admin-green-mid)] opacity-80 transition-opacity group-hover:opacity-100"
              style={{ height: `${Math.max(2, Math.round((entry.views / max) * 100))}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-[var(--admin-faint)]">
        <span>{formatDay(daily[0]?.day)}</span>
        <span>{formatDay(daily[daily.length - 1]?.day)}</span>
      </div>
    </div>
  )
}

function AnalyticsUnavailable({ message }: { message: string }) {
  return (
    <Flash tone="error">
      {message} Page views are only counted from the moment the visitor tracker was enabled, and
      Vercel Web Analytics may also be enabled separately in the Vercel project.
    </Flash>
  )
}

export async function VisitorsView({ daysParam }: { daysParam?: string }) {
  const session = await requireCapability('analytics.view', '/admin/analytics/visitors')
  const client = serviceClient() ?? session.supabase
  const days = parseRange(daysParam)
  const [{ overview, error }, metrics] = await Promise.all([
    loadAnalytics(client, days),
    loadContentMetrics(client),
  ])

  return (
    <>
      <PageHeader
        eyebrow="Analytics"
        title="Website Visitors"
        description="Privacy-friendly visitor statistics collected by the library website itself: pages viewed, unique browser sessions, devices and traffic sources. No cookies or personal profiles are stored."
        actions={<RangeNav basePath="/admin/analytics/visitors" days={days} />}
      />

      {error && <AnalyticsUnavailable message={error} />}

      {overview && (
        <div className="grid gap-5">
          <section aria-label="Visitor summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Visitors"
              value={overview.visitors.toLocaleString('en-GB')}
              hint={`${percentChange(overview.visitors, overview.prev_visitors)} vs previous ${days} days`}
              icon={Users}
            />
            <StatCard
              label="Page views"
              value={overview.views.toLocaleString('en-GB')}
              hint={`${percentChange(overview.views, overview.prev_views)} vs previous ${days} days`}
              icon={Eye}
            />
            <StatCard label="Contact enquiries" value={metrics.enquiries} hint={`${metrics.newEnquiries} unread`} icon={Mail} href="/admin/engagement/enquiries" />
            <StatCard label="Story submissions" value={metrics.storySubmissions} icon={Inbox} href="/admin/submissions" />
          </section>

          <Card title="Page views per day" subtitle={`Last ${days} days`}>
            <DailyChart daily={overview.daily} />
          </Card>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card title="Traffic sources" subtitle="Referrer host; direct visits include typed URLs and apps">
              <BarList
                items={overview.referrers.map((entry) => ({
                  label: entry.source === 'direct' ? 'Direct visits' : entry.source,
                  value: Number(entry.views),
                }))}
                emptyLabel="No traffic recorded yet."
              />
            </Card>
            <Card title="Device categories" subtitle="Detected from the browser user agent">
              <BarList
                items={overview.devices.map((entry) => ({
                  label: entry.device.charAt(0).toUpperCase() + entry.device.slice(1),
                  value: Number(entry.views),
                }))}
                emptyLabel="No device data recorded yet."
              />
            </Card>
          </div>

          <Card title="How tracking works" subtitle="Honest, first-party measurement">
            <ul className="grid gap-2 text-sm leading-relaxed text-[var(--admin-muted)]">
              <li className="flex gap-2">
                <Smartphone size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--admin-green)]" />
                Each visit stores only the page path, the referring website domain, a device class
                and a random session id that resets when the browser tab closes.
              </li>
              <li className="flex gap-2">
                <MousePointerClick size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--admin-green)]" />
                Dashboard pages and API routes are never counted.
              </li>
              <li className="flex gap-2">
                <BarChart3 size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--admin-green)]" />
                Counting can be switched off at any time under Administration › Settings.
              </li>
            </ul>
          </Card>
        </div>
      )}
    </>
  )
}

export async function PopularView({ daysParam }: { daysParam?: string }) {
  const session = await requireCapability('analytics.view', '/admin/analytics/popular')
  const client = serviceClient() ?? session.supabase
  const days = parseRange(daysParam)
  const [{ overview, storyViews, error }, galleryResult, storyTitles] = await Promise.all([
    loadAnalytics(client, days),
    client
      .from('media_assets')
      .select('category')
      .eq('status', 'published'),
    client.from('stories').select('slug, title').eq('status', 'published'),
  ])

  const titleBySlug = new Map(
    ((storyTitles.data ?? []) as { slug: string; title: string }[]).map((story) => [
      String(story.slug),
      String(story.title),
    ]),
  )

  const galleryCounts = new Map<string, number>()
  for (const row of (galleryResult.data ?? []) as { category: string }[]) {
    galleryCounts.set(row.category, (galleryCounts.get(row.category) ?? 0) + 1)
  }

  const pageLabel = (path: string) => {
    if (path === '/') return 'Home'
    if (path.startsWith('/stories/')) {
      const slug = path.split('/')[2]
      return titleBySlug.get(slug) ? `Story: ${titleBySlug.get(slug)}` : path
    }
    return path.replace(/^\//, '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  }

  return (
    <>
      <PageHeader
        eyebrow="Analytics"
        title="Popular Pages"
        description="The pages visitors open most often, the most-read Our Stories articles and the spread of published gallery photographs across categories."
        actions={<RangeNav basePath="/admin/analytics/popular" days={days} />}
      />

      {error && <AnalyticsUnavailable message={error} />}

      <div className="grid gap-5">
        <Card title="Most-viewed pages" subtitle={`Last ${days} days`} flush>
          {!overview || overview.top_pages.length === 0 ? (
            <EmptyState icon={MousePointerClick} title="No page views recorded yet">
              Popular pages will be listed once visitors start browsing the public website.
            </EmptyState>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">Page</th>
                    <th scope="col">Path</th>
                    <th scope="col">Views</th>
                    <th scope="col">Visitors</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.top_pages.map((page) => (
                    <tr key={page.path}>
                      <td className="admin-table-title">{pageLabel(page.path)}</td>
                      <td className="text-xs text-[var(--admin-muted)]">{page.path}</td>
                      <td>{Number(page.views).toLocaleString('en-GB')}</td>
                      <td>{Number(page.visitors).toLocaleString('en-GB')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <div className="grid gap-5 lg:grid-cols-2">
          <Card title="Most-read stories" subtitle={`Our Stories page views, last ${days} days`} flush>
            {storyViews.length === 0 ? (
              <EmptyState icon={BookOpen} title="No story reads recorded yet">
                Story views are counted when visitors open a published Our Stories article.
              </EmptyState>
            ) : (
              <ul className="divide-y divide-[var(--admin-border)]">
                {storyViews.map((row) => (
                  <li key={row.slug} className="flex items-center justify-between gap-3 px-5 py-3">
                    <Link href={`/stories/${row.slug}`} target="_blank" className="admin-link truncate text-sm">
                      {titleBySlug.get(row.slug) ?? row.slug}
                    </Link>
                    <span className="shrink-0 text-xs text-[var(--admin-muted)]">
                      {row.views} views · {row.visitors} visitors
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Gallery categories" subtitle="Published photographs per category">
            <BarList
              items={Array.from(galleryCounts.entries()).map(([category, count]) => ({
                label: category.charAt(0).toUpperCase() + category.slice(1),
                value: count,
              }))}
              emptyLabel="No published photographs yet."
            />
          </Card>
        </div>
      </div>
    </>
  )
}

export async function ReportsView({ daysParam }: { daysParam?: string }) {
  const session = await requireCapability('analytics.view', '/admin/analytics/reports')
  const client = serviceClient() ?? session.supabase
  const days = parseRange(daysParam)
  const [{ overview, error }, metrics] = await Promise.all([
    loadAnalytics(client, days),
    loadContentMetrics(client),
  ])

  return (
    <>
      <PageHeader
        eyebrow="Analytics"
        title="Reports"
        description="A combined report of website content and visitor figures. Download the report as a CSV file for offline use."
        actions={
          <>
            <RangeNav basePath="/admin/analytics/reports" days={days} />
            <a href={`/admin/analytics/reports/export?days=${days}`} className="admin-btn admin-btn-primary">
              <Download size={16} aria-hidden="true" />
              Export CSV
            </a>
          </>
        }
      />

      {error && <AnalyticsUnavailable message={error} />}

      <div className="grid gap-5">
        <section aria-label="Content report" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Published stories" value={metrics.publishedStories} icon={BookOpen} href="/admin/stories?status=published" />
          <StatCard label="Draft stories" value={metrics.draftStories} icon={FileText} href="/admin/stories?status=draft" />
          <StatCard label="Published programmes" value={metrics.publishedProgrammes} icon={FileText} href="/admin/content/programmes" />
          <StatCard label="Upcoming events" value={metrics.upcomingEvents} icon={BarChart3} href="/admin/community/events" />
          <StatCard label="Photographs" value={metrics.photographs} icon={Image} href="/admin/media" />
          <StatCard label="Testimonials" value={metrics.publishedTestimonials} icon={Users} href="/admin/community/testimonials" />
          <StatCard label="Published FAQs" value={metrics.publishedFaqs} icon={FileText} href="/admin/community/faqs" />
          <StatCard label="Public documents" value={metrics.publicDocuments} icon={FileText} href="/admin/media/documents" />
        </section>

        <Card title="Visitor report" subtitle={overview ? `Last ${days} days compared with the previous ${days} days` : 'Unavailable'}>
          {overview ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">Measure</th>
                    <th scope="col">This period</th>
                    <th scope="col">Previous period</th>
                    <th scope="col">Change</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="admin-table-title">Visitors</td>
                    <td>{overview.visitors.toLocaleString('en-GB')}</td>
                    <td>{overview.prev_visitors.toLocaleString('en-GB')}</td>
                    <td>{percentChange(overview.visitors, overview.prev_visitors)}</td>
                  </tr>
                  <tr>
                    <td className="admin-table-title">Page views</td>
                    <td>{overview.views.toLocaleString('en-GB')}</td>
                    <td>{overview.prev_views.toLocaleString('en-GB')}</td>
                    <td>{percentChange(overview.views, overview.prev_views)}</td>
                  </tr>
                  <tr>
                    <td className="admin-table-title">Contact enquiries (all time)</td>
                    <td>{metrics.enquiries}</td>
                    <td>—</td>
                    <td>{metrics.newEnquiries} new</td>
                  </tr>
                  <tr>
                    <td className="admin-table-title">Story submissions (all time)</td>
                    <td>{metrics.storySubmissions}</td>
                    <td>—</td>
                    <td>—</td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-[var(--admin-muted)]">Visitor statistics could not be loaded.</p>
          )}
        </Card>
      </div>
    </>
  )
}
