import { Activity, LogIn, ShieldCheck, ShieldX } from 'lucide-react'
import { Badge, Card, EmptyState, PageHeader, formatDateTime } from '@/components/admin/ui'
import { requireCapability, serviceClient } from '@/lib/admin/server'

function describe(action: string) {
  return action
    .replace(/[._]/g, ' ')
    .replace(/^\w/, (character) => character.toUpperCase())
}

export async function ActivityLogsView({
  eyebrow = 'Administration',
  title = 'Activity Logs',
}: {
  eyebrow?: string
  title?: string
}) {
  const session = await requireCapability('logs.view', '/admin/administration/activity-logs')
  const client = serviceClient() ?? session.supabase

  const [logsResult, loginsResult] = await Promise.all([
    client
      .from('admin_audit_logs')
      .select('id, actor_id, action, entity_type, entity_id, metadata, created_at')
      .order('created_at', { ascending: false })
      .limit(120),
    client
      .from('admin_login_attempts')
      .select('id, identifier, ip, success, created_at')
      .order('created_at', { ascending: false })
      .limit(50),
  ])

  const logs = logsResult.data ?? []
  const logins = loginsResult.data ?? []

  const actorIds = Array.from(new Set(logs.map((log) => log.actor_id).filter(Boolean))) as string[]
  const actorNames = new Map<string, string>()
  if (actorIds.length > 0) {
    const { data: profiles } = await client.from('profiles').select('id, full_name, username').in('id', actorIds)
    for (const profile of profiles ?? []) {
      actorNames.set(String(profile.id), String(profile.full_name || profile.username || 'Administrator'))
    }
  }

  return (
    <>
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description="A record of administrator actions, content modifications, publication history and sign-in attempts. Only staff with log access can view this page."
      />

      <div className="grid gap-5">
        <Card title="Administrator activity" subtitle={`${logs.length} most recent actions`} flush>
          {logs.length === 0 ? (
            <EmptyState icon={Activity} title="No activity recorded yet">
              Dashboard actions such as saving content, publishing stories and uploading photographs
              are recorded here.
            </EmptyState>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">When</th>
                    <th scope="col">Administrator</th>
                    <th scope="col">Action</th>
                    <th scope="col">Content</th>
                    <th scope="col">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => {
                    const metadata = (log.metadata ?? {}) as Record<string, unknown>
                    const detailEntries = Object.entries(metadata).filter(
                      ([, value]) => value !== null && value !== undefined && typeof value !== 'object',
                    )
                    return (
                      <tr key={String(log.id)}>
                        <td className="whitespace-nowrap text-xs text-[var(--admin-muted)]">
                          {formatDateTime(log.created_at)}
                        </td>
                        <td>{log.actor_id ? actorNames.get(String(log.actor_id)) ?? 'Administrator' : 'System'}</td>
                        <td className="admin-table-title">{describe(String(log.action))}</td>
                        <td>
                          <Badge>{String(log.entity_type).replace(/_/g, ' ')}</Badge>
                        </td>
                        <td>
                          <span className="block max-w-80 truncate text-xs text-[var(--admin-muted)]">
                            {detailEntries.length > 0
                              ? detailEntries.map(([key, value]) => `${key}: ${String(value)}`).join(' · ')
                              : '—'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title="Login history" subtitle="Recent administrator sign-in attempts" flush>
          {logins.length === 0 ? (
            <EmptyState icon={LogIn} title="No sign-in attempts recorded yet" />
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">When</th>
                    <th scope="col">Username or email</th>
                    <th scope="col">Result</th>
                    <th scope="col">IP address</th>
                  </tr>
                </thead>
                <tbody>
                  {logins.map((attempt) => (
                    <tr key={String(attempt.id)}>
                      <td className="whitespace-nowrap text-xs text-[var(--admin-muted)]">
                        {formatDateTime(attempt.created_at)}
                      </td>
                      <td className="admin-table-title">{String(attempt.identifier)}</td>
                      <td>
                        {attempt.success ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--admin-green)]">
                            <ShieldCheck size={15} aria-hidden="true" />
                            Successful
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--admin-danger)]">
                            <ShieldX size={15} aria-hidden="true" />
                            Failed
                          </span>
                        )}
                      </td>
                      <td className="text-xs text-[var(--admin-muted)]">{String(attempt.ip ?? '—')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </>
  )
}
