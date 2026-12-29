import Link from 'next/link'
import {
  ArrowDown,
  ArrowUp,
  CircleCheck,
  CircleX,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react'
import { ConfirmSubmit } from '@/components/admin/confirm-submit'
import { DynamicForm } from '@/components/admin/dynamic-form'
import { Badge, Card, EmptyState, Flash, PageHeader, formatDay, statusLabel } from '@/components/admin/ui'
import {
  deleteEntityAction,
  moveEntityAction,
  toggleEntityFieldAction,
} from '@/app/admin/(dashboard)/actions/entities'
import { getEntity } from '@/lib/admin/entities'
import { ENQUIRY_CATEGORIES } from '@/lib/admin/entities'
import { recordToFormValues, listEntityRecords, resolveOptions } from '@/lib/admin/records'
import { requireStaff, serviceClient } from '@/lib/admin/server'
import type { Capability } from '@/lib/admin/roles'
import type { FieldOption } from '@/lib/admin/fields'

export type CrudSearchParams = {
  q?: string
  status?: string
  category?: string
  featured?: string
  new?: string
  edit?: string
  saved?: string
  deleted?: string
  error?: string
}

type EntityCrudProps = {
  entityKey: string
  basePath: string
  title: string
  eyebrow?: string
  description?: string
  searchParams: CrudSearchParams
  viewCapability?: Capability
  statusFilter?: boolean
  categoryFilter?: boolean
  createLabel?: string
  compact?: boolean
}

const MEDIA_CATEGORY_FILTERS: FieldOption[] = [
  { value: 'reading', label: 'Reading' },
  { value: 'digital', label: 'Digital' },
  { value: 'activities', label: 'Activities' },
  { value: 'community', label: 'Community' },
  { value: 'spaces', label: 'Spaces' },
]

async function loadOptionSets(
  client: NonNullable<ReturnType<typeof serviceClient>>,
  entityKey: string,
): Promise<Record<string, FieldOption[]>> {
  if (entityKey !== 'media') return {}
  const [albums, stories, categories] = await Promise.all([
    client.from('media_albums').select('id, name').order('sort_order', { ascending: true }),
    client.from('stories').select('id, title').order('updated_at', { ascending: false }).limit(200),
    client.from('story_categories').select('id, name').order('sort_order', { ascending: true }),
  ])
  return {
    albums: (albums.data ?? []).map((row) => ({ value: String(row.id), label: String(row.name) })),
    stories: (stories.data ?? []).map((row) => ({ value: String(row.id), label: String(row.title) })),
    categories: (categories.data ?? []).map((row) => ({ value: String(row.id), label: String(row.name) })),
  }
}

export async function EntityCrudPage({
  entityKey,
  basePath,
  title,
  eyebrow,
  description,
  searchParams,
  viewCapability,
  statusFilter = true,
  categoryFilter = false,
  createLabel,
  compact = false,
}: EntityCrudProps) {
  const def = getEntity(entityKey)
  if (!def) return <p>Unknown content type.</p>

  const session = await requireStaff(basePath)
  if (viewCapability && !session.can(viewCapability)) {
    return <Flash tone="error">Your role does not have permission to view this section.</Flash>
  }

  const client = serviceClient() ?? session.supabase
  const canManage = session.can(def.capability)

  const q = (searchParams.q ?? '').trim()
  const status = searchParams.status ?? 'all'
  const category = searchParams.category ?? 'all'
  const editId = searchParams.edit
  const isNew = searchParams.new === '1'
  const showForm = canManage && (isNew || Boolean(editId))

  const [records, optionSets] = await Promise.all([
    showForm && !editId
      ? Promise.resolve([])
      : listEntityRecords(client, def, {
          q,
          status,
          category,
          limit: 300,
        }),
    loadOptionSets(client, entityKey),
  ])

  let editRecord: Record<string, unknown> | null = null
  if (showForm && editId && /^[0-9a-f-]{36}$/i.test(editId)) {
    const { data } = await client.from(def.table).select('*').eq('id', editId).maybeSingle()
    editRecord = (data as Record<string, unknown> | null) ?? null
  }

  const searchInputId = `${entityKey}-search`
  const filterParams = (overrides: Record<string, string>) => {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    const next = { status, category, ...overrides }
    if (next.status && next.status !== 'all') params.set('status', next.status)
    if (next.category && next.category !== 'all') params.set('category', next.category)
    const query = params.toString()
    return query ? `${basePath}?${query}` : basePath
  }

  return (
    <>
      {!compact && (
        <PageHeader
          eyebrow={eyebrow ?? 'Manage'}
          title={title}
          description={description ?? def.description}
          actions={
            canManage && def.allowCreate !== false && !showForm ? (
              <Link href={`${basePath}?new=1`} className="admin-btn admin-btn-primary">
                <Plus size={16} aria-hidden="true" />
                {createLabel ?? `New ${def.label.toLowerCase()}`}
              </Link>
            ) : undefined
          }
        />
      )}

      {compact && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="admin-card-title">{title}</h2>
            {description && <p className="admin-card-sub">{description}</p>}
          </div>
          {canManage && def.allowCreate !== false && !showForm && (
            <Link href={`${basePath}?new=1`} className="admin-btn admin-btn-primary admin-btn-sm">
              <Plus size={15} aria-hidden="true" />
              {createLabel ?? `New ${def.label.toLowerCase()}`}
            </Link>
          )}
        </div>
      )}

      {searchParams.saved && <Flash>Changes saved successfully.</Flash>}
      {searchParams.deleted && <Flash>Record deleted.</Flash>}
      {searchParams.error === 'delete_failed' && (
        <Flash tone="error">That record could not be deleted. Please try again.</Flash>
      )}

      {showForm ? (
        <Card
          title={editRecord ? `Edit ${def.label.toLowerCase()}` : `New ${def.label.toLowerCase()}`}
          subtitle={editRecord ? `Editing “${String(editRecord[def.titleField] ?? '')}”` : def.description}
          actions={
            <Link href={basePath} className="admin-btn admin-btn-ghost admin-btn-sm">
              Cancel
            </Link>
          }
        >
          <DynamicForm
            mode="entity"
            kindKey={entityKey}
            fields={def.fields}
            values={recordToFormValues(def.fields, editRecord)}
            rawValues={editRecord ?? undefined}
            optionSets={optionSets}
            recordId={editRecord ? String(editRecord.id) : undefined}
            returnTo={basePath}
            submitLabel={editRecord ? 'Save changes' : `Create ${def.label.toLowerCase()}`}
          />
        </Card>
      ) : (
        <Card flush>
          <form method="get" action={basePath} className="admin-toolbar" role="search">
            {status !== 'all' && <input type="hidden" name="status" value={status} />}
            {category !== 'all' && <input type="hidden" name="category" value={category} />}
            <div className="grid flex-1 gap-1">
              <label htmlFor={searchInputId} className="admin-label">
                Search {def.plural.toLowerCase()}
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  id={searchInputId}
                  name="q"
                  type="search"
                  defaultValue={q}
                  placeholder={`Search by ${def.searchFields.slice(0, 2).join(' or ').replace(/_/g, ' ')}`}
                  className="admin-input min-w-52 flex-1"
                />
                <button type="submit" className="admin-btn admin-btn-outline">
                  <Search size={15} aria-hidden="true" />
                  Search
                </button>
                {q && (
                  <Link href={filterParams({})} className="admin-btn admin-btn-ghost">
                    Clear
                  </Link>
                )}
              </div>
            </div>
          </form>

          {statusFilter && def.statusField && def.statusOptions && (
            <nav className="admin-filter-bar" aria-label="Filter by status">
              <Link href={filterParams({ status: 'all' })} className="admin-chip" aria-current={status === 'all' ? 'true' : undefined}>
                All
              </Link>
              {def.statusOptions.map((option) => (
                <Link
                  key={option.value}
                  href={filterParams({ status: option.value })}
                  className="admin-chip"
                  aria-current={status === option.value ? 'true' : undefined}
                >
                  {option.label}
                </Link>
              ))}
            </nav>
          )}

          {categoryFilter && (
            <nav className="admin-filter-bar" aria-label="Filter by category">
              <Link href={filterParams({ category: 'all' })} className="admin-chip" aria-current={category === 'all' ? 'true' : undefined}>
                All categories
              </Link>
              {MEDIA_CATEGORY_FILTERS.map((option) => (
                <Link
                  key={option.value}
                  href={filterParams({ category: option.value })}
                  className="admin-chip"
                  aria-current={category === option.value ? 'true' : undefined}
                >
                  {option.label}
                </Link>
              ))}
            </nav>
          )}

          {records.length === 0 ? (
            <EmptyState
              icon={Search}
              title={q || status !== 'all' || category !== 'all' ? 'No matching records' : `No ${def.plural.toLowerCase()} yet`}
              action={
                canManage && def.allowCreate !== false && !q ? (
                  <Link href={`${basePath}?new=1`} className="admin-btn admin-btn-primary admin-btn-sm">
                    <Plus size={15} aria-hidden="true" />
                    {createLabel ?? `New ${def.label.toLowerCase()}`}
                  </Link>
                ) : undefined
              }
            >
              {q || status !== 'all' || category !== 'all'
                ? 'Try a different search term or clear the filters.'
                : `Create the first ${def.label.toLowerCase()} to get started.`}
            </EmptyState>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    {def.columns.map((column) => (
                      <th key={column.name} scope="col">
                        {column.label}
                      </th>
                    ))}
                    <th scope="col">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => {
                    const id = String(record.id)
                    const titleValue = String(record[def.titleField] ?? 'Untitled')
                    return (
                      <tr key={id}>
                        {def.columns.map((column) => {
                          const value = record[column.name]
                          if (column.kind === 'image') {
                            return (
                              <td key={column.name}>
                                {value ? (
                                  <img
                                    src={String(value)}
                                    alt=""
                                    className="admin-thumb"
                                    loading="lazy"
                                  />
                                ) : (
                                  <span className="text-[var(--admin-faint)]">—</span>
                                )}
                              </td>
                            )
                          }
                          if (column.kind === 'badge') {
                            return (
                              <td key={column.name}>
                                <Badge tone={String(value)}>{statusLabel(String(value ?? '—'))}</Badge>
                              </td>
                            )
                          }
                          if (column.kind === 'bool') {
                            return (
                              <td key={column.name}>
                                {value ? (
                                  <CircleCheck size={17} aria-label="Yes" className="text-[var(--admin-green)]" />
                                ) : (
                                  <CircleX size={17} aria-label="No" className="text-[var(--admin-faint)]" />
                                )}
                              </td>
                            )
                          }
                          if (column.kind === 'date') {
                            return <td key={column.name}>{formatDay(value)}</td>
                          }
                          if (column.kind === 'number') {
                            return <td key={column.name}>{value === null || value === undefined ? '—' : String(value)}</td>
                          }
                          return (
                            <td key={column.name} className={column.name === def.titleField ? 'admin-table-title' : undefined}>
                              <span className="line-clamp-2 max-w-105">{String(value ?? '—')}</span>
                            </td>
                          )
                        })}

                        <td>
                          <div className="flex items-center justify-end gap-1">
                            {canManage && (
                              <Link
                                href={`${basePath}?edit=${id}`}
                                className="admin-btn admin-btn-ghost admin-btn-sm"
                                aria-label={`Edit ${titleValue}`}
                              >
                                <Pencil size={14} aria-hidden="true" />
                                Edit
                              </Link>
                            )}

                            {canManage && def.featuredField && (
                              <form action={toggleEntityFieldAction}>
                                <input type="hidden" name="entity" value={entityKey} />
                                <input type="hidden" name="id" value={id} />
                                <input type="hidden" name="field" value={def.featuredField} />
                                <input type="hidden" name="returnTo" value={basePath} />
                                <button
                                  type="submit"
                                  className="admin-btn admin-btn-ghost admin-btn-sm"
                                  aria-label={record[def.featuredField] ? `Unfeature ${titleValue}` : `Feature ${titleValue}`}
                                  title={record[def.featuredField] ? 'Unfeature' : 'Feature'}
                                >
                                  <Star
                                    size={14}
                                    aria-hidden="true"
                                    className={record[def.featuredField] ? 'fill-current text-[var(--admin-amber)]' : undefined}
                                  />
                                </button>
                              </form>
                            )}

                            {canManage && def.fields.some((field) => field.name === 'is_published') && (
                              <form action={toggleEntityFieldAction}>
                                <input type="hidden" name="entity" value={entityKey} />
                                <input type="hidden" name="id" value={id} />
                                <input type="hidden" name="field" value="is_published" />
                                <input type="hidden" name="returnTo" value={basePath} />
                                <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm">
                                  {record.is_published ? 'Hide' : 'Publish'}
                                </button>
                              </form>
                            )}

                            {canManage && def.fields.some((field) => field.name === 'is_active') && (
                              <form action={toggleEntityFieldAction}>
                                <input type="hidden" name="entity" value={entityKey} />
                                <input type="hidden" name="id" value={id} />
                                <input type="hidden" name="field" value="is_active" />
                                <input type="hidden" name="returnTo" value={basePath} />
                                <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm">
                                  {record.is_active ? 'Deactivate' : 'Activate'}
                                </button>
                              </form>
                            )}

                            {canManage && def.orderField && (
                              <>
                                <form action={moveEntityAction}>
                                  <input type="hidden" name="entity" value={entityKey} />
                                  <input type="hidden" name="id" value={id} />
                                  <input type="hidden" name="direction" value="up" />
                                  <input type="hidden" name="returnTo" value={basePath} />
                                  <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm" aria-label={`Move ${titleValue} up`}>
                                    <ArrowUp size={14} aria-hidden="true" />
                                  </button>
                                </form>
                                <form action={moveEntityAction}>
                                  <input type="hidden" name="entity" value={entityKey} />
                                  <input type="hidden" name="id" value={id} />
                                  <input type="hidden" name="direction" value="down" />
                                  <input type="hidden" name="returnTo" value={basePath} />
                                  <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm" aria-label={`Move ${titleValue} down`}>
                                    <ArrowDown size={14} aria-hidden="true" />
                                  </button>
                                </form>
                              </>
                            )}

                            {canManage && (
                              <form action={deleteEntityAction}>
                                <input type="hidden" name="entity" value={entityKey} />
                                <input type="hidden" name="id" value={id} />
                                <input type="hidden" name="returnTo" value={basePath} />
                                <ConfirmSubmit
                                  message={`Delete "${titleValue}"? This cannot be undone.`}
                                  className="admin-btn admin-btn-ghost admin-btn-sm text-[var(--admin-danger)]"
                                >
                                  <Trash2 size={14} aria-hidden="true" />
                                  <span className="sr-only">Delete {titleValue}</span>
                                </ConfirmSubmit>
                              </form>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </>
  )
}

export { ENQUIRY_CATEGORIES, resolveOptions }
