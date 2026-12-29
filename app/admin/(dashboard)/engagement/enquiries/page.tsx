import type { Metadata } from 'next'
import Link from 'next/link'
import { Mail, Search } from 'lucide-react'
import { DynamicForm } from '@/components/admin/dynamic-form'
import { Badge, Card, EmptyState, Flash, PageHeader, formatDateTime } from '@/components/admin/ui'
import { getEntity, ENQUIRY_CATEGORIES } from '@/lib/admin/entities'
import { recordToFormValues } from '@/lib/admin/records'
import { readParams } from '@/lib/admin/page-utils'
import { requireCapability, serviceClient } from '@/lib/admin/server'

export const metadata: Metadata = { title: 'Contact Enquiries' }

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'pending', label: 'Pending' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'archived', label: 'Archived' },
]

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  const session = await requireCapability('engagement.view', '/admin/engagement/enquiries')
  const client = serviceClient() ?? session.supabase
  const def = getEntity('enquiries')!
  const canManage = session.can('engagement.manage')

  const q = (params.q ?? '').trim()
  const status = params.status ?? 'all'
  const category = params.category ?? 'all'

  let query = client
    .from('enquiries')
    .select('id, name, email, phone, topic, category, message, status, admin_notes, follow_up_action, follow_up_at, created_at')
  if (status !== 'all') query = query.eq('status', status)
  if (category !== 'all') query = query.eq('category', category)
  if (q) query = query.or(`name.ilike.%${q.replace(/[%,()]/g, ' ')}%,email.ilike.%${q.replace(/[%,()]/g, ' ')}%,message.ilike.%${q.replace(/[%,()]/g, ' ')}%`)
  const { data, error } = await query.order('created_at', { ascending: false }).limit(200)
  if (error) console.error('Could not load enquiries', error)
  const enquiries = data ?? []

  const buildHref = (overrides: Record<string, string>) => {
    const next = { q, status, category, ...overrides }
    const search = new URLSearchParams()
    if (next.q) search.set('q', next.q)
    if (next.status && next.status !== 'all') search.set('status', next.status)
    if (next.category && next.category !== 'all') search.set('category', next.category)
    const queryString = search.toString()
    return queryString ? `/admin/engagement/enquiries?${queryString}` : '/admin/engagement/enquiries'
  }

  return (
    <>
      <PageHeader
        eyebrow="Engagement"
        title="Contact Enquiries"
        description="Every message sent through the website contact form is stored here. Read, categorise, add internal notes and record follow-up actions. Contributors are replied to by email."
      />

      {params.saved && <Flash>Enquiry updated.</Flash>}

      <Card flush>
        <form method="get" action="/admin/engagement/enquiries" className="admin-toolbar" role="search">
          {status !== 'all' && <input type="hidden" name="status" value={status} />}
          {category !== 'all' && <input type="hidden" name="category" value={category} />}
          <div className="grid flex-1 gap-1">
            <label htmlFor="enquiry-search" className="admin-label">
              Search enquiries
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id="enquiry-search"
                name="q"
                type="search"
                defaultValue={q}
                placeholder="Name, email or message"
                className="admin-input min-w-56 flex-1"
              />
              <select name="category" defaultValue={category} aria-label="Filter by category" className="admin-select w-auto">
                <option value="all">All categories</option>
                {ENQUIRY_CATEGORIES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button type="submit" className="admin-btn admin-btn-outline">
                <Search size={15} aria-hidden="true" />
                Search
              </button>
              {q && (
                <Link href={buildHref({ q: '' })} className="admin-btn admin-btn-ghost">
                  Clear
                </Link>
              )}
            </div>
          </div>
        </form>

        <nav className="admin-filter-bar" aria-label="Filter by status">
          {STATUS_FILTERS.map((filter) => (
            <Link
              key={filter.value}
              href={buildHref({ status: filter.value })}
              className="admin-chip"
              aria-current={status === filter.value ? 'true' : undefined}
            >
              {filter.label}
            </Link>
          ))}
        </nav>

        {enquiries.length === 0 ? (
          <EmptyState icon={Mail} title={q || status !== 'all' || category !== 'all' ? 'No matching enquiries' : 'No enquiries yet'}>
            Messages sent through the public contact form will appear here.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-[var(--admin-border)]">
            {enquiries.map((enquiry) => {
              const id = String(enquiry.id)
              return (
                <li key={id} className="grid gap-4 px-5 py-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-serif text-lg font-bold text-[var(--admin-ink)]">{String(enquiry.name)}</h2>
                        <Badge tone={String(enquiry.status)}>{String(enquiry.status)}</Badge>
                        <Badge>{String(enquiry.category)}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-[var(--admin-muted)]">
                        <a href={`mailto:${String(enquiry.email)}`} className="admin-link">{String(enquiry.email)}</a>
                        {enquiry.phone ? ` · ${String(enquiry.phone)}` : ''} · Received {formatDateTime(enquiry.created_at)}
                      </p>
                    </div>
                  </div>

                  <p className="whitespace-pre-line rounded-lg border border-[var(--admin-border)] bg-[#fafcfb] p-4 text-sm leading-relaxed text-[var(--admin-ink)]">
                    {String(enquiry.message)}
                  </p>

                  {enquiry.follow_up_at || enquiry.follow_up_action ? (
                    <p className="text-xs text-[var(--admin-muted)]">
                      Follow-up: {String(enquiry.follow_up_action ?? '—')}
                      {enquiry.follow_up_at ? ` · due ${formatDateTime(enquiry.follow_up_at)}` : ''}
                    </p>
                  ) : null}

                  {canManage ? (
                    <details>
                      <summary className="admin-link cursor-pointer text-sm">Manage enquiry</summary>
                      <div className="mt-3 rounded-lg border border-[var(--admin-border)] p-4">
                        <DynamicForm
                          mode="entity"
                          kindKey="enquiries"
                          fields={def.fields}
                          values={recordToFormValues(def.fields, enquiry)}
                          rawValues={enquiry}
                          recordId={id}
                          returnTo="/admin/engagement/enquiries"
                          submitLabel="Save enquiry"
                        />
                      </div>
                    </details>
                  ) : (
                    enquiry.admin_notes && (
                      <p className="text-xs text-[var(--admin-muted)]">Internal notes: {String(enquiry.admin_notes)}</p>
                    )
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </Card>
    </>
  )
}
