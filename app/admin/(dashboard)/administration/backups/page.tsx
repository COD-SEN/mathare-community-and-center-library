import type { Metadata } from 'next'
import {
  ArchiveRestore,
  Database,
  Download,
  FileJson,
  ShieldAlert,
  Trash2,
} from 'lucide-react'
import {
  createBackupAction,
  deleteBackupAction,
  restoreBackupAction,
} from '@/app/admin/(dashboard)/actions/administration'
import { ConfirmSubmit } from '@/components/admin/confirm-submit'
import { Card, EmptyState, Flash, PageHeader, formatDateTime } from '@/components/admin/ui'
import { readParams } from '@/lib/admin/page-utils'
import { BACKUP_TABLES } from '@/lib/admin/constants'
import { requireCapability, serviceClient } from '@/lib/admin/server'

export const metadata: Metadata = { title: 'Backups' }

const errors: Record<string, string> = {
  backup_failed: 'The backup could not be created. Please try again.',
  restore_failed: 'The backup could not be restored. No further changes were made after the error.',
  notfound: 'That backup could not be found.',
  super_admin: 'Only a super administrator can restore a backup.',
}

export default async function AdminBackupsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  const session = await requireCapability('backups.manage', '/admin/administration/backups')
  const client = serviceClient() ?? session.supabase
  const isSuper = session.staffRole === 'super_admin'

  const [backupsResult, liveCounts] = await Promise.all([
    client
      .from('content_backups')
      .select('id, label, row_counts, created_by, created_at')
      .order('created_at', { ascending: false })
      .limit(25),
    Promise.all(
      BACKUP_TABLES.map(async (table) => {
        const { count } = await client.from(table).select('id', { count: 'exact', head: true })
        return { table, count: count ?? 0 }
      }),
    ),
  ])

  const backups = backupsResult.data ?? []
  const creatorIds = Array.from(new Set(backups.map((backup) => backup.created_by).filter(Boolean))) as string[]
  const creatorNames = new Map<string, string>()
  if (creatorIds.length > 0) {
    const { data: profiles } = await client.from('profiles').select('id, full_name, username').in('id', creatorIds)
    for (const profile of profiles ?? []) {
      creatorNames.set(String(profile.id), String(profile.full_name || profile.username || 'Administrator'))
    }
  }

  const latest = backups[0]

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Backups"
        description="Create and download snapshots of website content. Backups contain content tables only — they exclude administrator accounts, submissions and private enquiry details."
      />

      {params.created && <Flash>Backup created and stored.</Flash>}
      {params.restored && <Flash>Content restored from the backup.</Flash>}
      {params.deleted && <Flash>Backup deleted.</Flash>}
      {params.error && <Flash tone="error">{errors[params.error] ?? 'That action could not be completed.'}</Flash>}

      <div className="grid gap-5">
        <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
          <Card title="Backup status" subtitle="Where the library's content lives">
            <dl className="grid gap-3 text-sm">
              <div className="flex items-start gap-3">
                <Database size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--admin-green)]" />
                <div>
                  <dt className="font-semibold text-[var(--admin-ink)]">Database</dt>
                  <dd className="text-[var(--admin-muted)]">
                    Supabase Postgres. The provider manages automatic database backups for the
                    project; those are restored from the Supabase dashboard.
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FileJson size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--admin-green)]" />
                <div>
                  <dt className="font-semibold text-[var(--admin-ink)]">Content snapshots</dt>
                  <dd className="text-[var(--admin-muted)]">
                    {latest
                      ? `Latest snapshot: “${String(latest.label)}” on ${formatDateTime(latest.created_at)}.`
                      : 'No content snapshot has been created yet.'}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldAlert size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--admin-amber)]" />
                <div>
                  <dt className="font-semibold text-[var(--admin-ink)]">Private by design</dt>
                  <dd className="text-[var(--admin-muted)]">
                    Backups and exports are only reachable by signed-in staff with backup access.
                    Photographs and documents remain in Supabase Storage buckets.
                  </dd>
                </div>
              </div>
            </dl>
          </Card>

          <Card title="Create a content snapshot" subtitle="Covers every content table">
            <form action={createBackupAction} className="grid gap-4">
              <div>
                <label htmlFor="backup-label" className="admin-label">
                  Backup label (optional)
                </label>
                <input
                  id="backup-label"
                  name="label"
                  type="text"
                  maxLength={120}
                  className="admin-input"
                  placeholder="e.g. Before homepage update"
                />
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--admin-muted)]">
                {liveCounts.map((entry) => (
                  <span key={entry.table}>
                    {entry.table.replace(/_/g, ' ')}: <strong>{entry.count}</strong>
                  </span>
                ))}
              </div>
              <div>
                <button type="submit" className="admin-btn admin-btn-primary">
                  <Database size={16} aria-hidden="true" />
                  Create backup
                </button>
              </div>
            </form>
          </Card>
        </div>

        <Card title="Saved backups" subtitle={`${backups.length} snapshot${backups.length === 1 ? '' : 's'}`} flush>
          {backups.length === 0 ? (
            <EmptyState icon={Database} title="No backups yet">
              Create a snapshot above to keep a restorable copy of the website content.
            </EmptyState>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">Backup</th>
                    <th scope="col">Created</th>
                    <th scope="col">Records</th>
                    <th scope="col">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {backups.map((backup) => {
                    const counts = (backup.row_counts ?? {}) as Record<string, number>
                    const total = Object.values(counts).reduce((sum, value) => sum + Number(value ?? 0), 0)
                    const id = String(backup.id)
                    return (
                      <tr key={id}>
                        <td>
                          <p className="admin-table-title">{String(backup.label)}</p>
                          <p className="admin-table-sub">
                            {backup.created_by ? creatorNames.get(String(backup.created_by)) ?? 'Administrator' : 'System'}
                          </p>
                        </td>
                        <td className="whitespace-nowrap text-xs text-[var(--admin-muted)]">
                          {formatDateTime(backup.created_at)}
                        </td>
                        <td className="text-xs text-[var(--admin-muted)]">{total} records</td>
                        <td>
                          <div className="flex flex-wrap items-center justify-end gap-1">
                            <a
                              href={`/admin/administration/backups/export?id=${id}`}
                              className="admin-btn admin-btn-outline admin-btn-sm"
                            >
                              <Download size={14} aria-hidden="true" />
                              Export JSON
                            </a>
                            {isSuper ? (
                              <form action={restoreBackupAction}>
                                <input type="hidden" name="id" value={id} />
                                <ConfirmSubmit
                                  message={`Restore "${String(backup.label)}"? Current content in the backed-up tables will be overwritten with the snapshot.`}
                                  className="admin-btn admin-btn-outline admin-btn-sm"
                                >
                                  <ArchiveRestore size={14} aria-hidden="true" />
                                  Restore
                                </ConfirmSubmit>
                              </form>
                            ) : null}
                            <form action={deleteBackupAction}>
                              <input type="hidden" name="id" value={id} />
                              <ConfirmSubmit
                                message={`Delete the backup "${String(backup.label)}"? This cannot be undone.`}
                                className="admin-btn admin-btn-ghost admin-btn-sm text-[var(--admin-danger)]"
                              >
                                <Trash2 size={14} aria-hidden="true" />
                                <span className="sr-only">Delete {String(backup.label)}</span>
                              </ConfirmSubmit>
                            </form>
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
      </div>
    </>
  )
}
