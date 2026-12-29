import type { Metadata } from 'next'
import { ShieldCheck } from 'lucide-react'
import { CreateAccountForm } from '@/components/admin/create-account-form'
import { Badge, Card, EmptyState, Flash, PageHeader, formatDateTime } from '@/components/admin/ui'
import { updateAdminAccountAction } from '@/app/admin/(dashboard)/actions/administration'
import { readParams } from '@/lib/admin/page-utils'
import { STAFF_ROLES, ROLE_LABELS } from '@/lib/admin/roles'
import { requireCapability, serviceClient } from '@/lib/admin/server'

export const metadata: Metadata = { title: 'Admin Accounts' }

const errors: Record<string, string> = {
  self: 'You cannot change your own role or status. Ask another super administrator.',
  super_admin: 'Only a super administrator can manage super administrator accounts.',
  update_failed: 'The account could not be updated. Please try again.',
}

export default async function AdminAccountsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  const session = await requireCapability('accounts.manage', '/admin/administration/accounts')
  const client = serviceClient() ?? session.supabase
  const isSuper = session.staffRole === 'super_admin'

  const { data, error } = await client
    .from('profiles')
    .select('id, full_name, email, username, role, account_status, must_change_password, last_login_at, created_at')
    .in('role', [...STAFF_ROLES])
    .order('created_at', { ascending: true })
  if (error) console.error('Could not load administrator accounts', error)
  const accounts = data ?? []

  const roleOptions = STAFF_ROLES.filter((role) => role !== 'super_admin' || isSuper).map((role) => ({
    value: role,
    label: ROLE_LABELS[role],
  }))

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Admin Accounts"
        description="Create dashboard accounts and assign role-based permissions. Accounts use the existing Supabase authentication; public registration is never available for administrators."
      />

      {params.updated && <Flash>Account updated.</Flash>}
      {params.error && <Flash tone="error">{errors[params.error] ?? 'That change could not be saved.'}</Flash>}

      <div className="grid gap-5">
        <Card title="Administrator accounts" subtitle={`${accounts.length} staff account${accounts.length === 1 ? '' : 's'}`} flush>
          {accounts.length === 0 ? (
            <EmptyState icon={ShieldCheck} title="No accounts found" />
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">Account</th>
                    <th scope="col">Role</th>
                    <th scope="col">Status</th>
                    <th scope="col">Last sign-in</th>
                    <th scope="col">
                      <span className="sr-only">Save</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map((account) => {
                    const id = String(account.id)
                    const isSelf = id === session.user.id
                    const targetIsSuper = account.role === 'super_admin'
                    const locked = isSelf || (targetIsSuper && !isSuper)
                    return (
                      <tr key={id}>
                        <td>
                          <p className="admin-table-title">
                            {String(account.full_name ?? 'Administrator')}
                            {isSelf ? ' (you)' : ''}
                          </p>
                          <p className="admin-table-sub">
                            {String(account.username ?? '—')} · {String(account.email ?? '')}
                          </p>
                          {account.must_change_password && (
                            <span className="mt-1 inline-block">
                              <Badge tone="amber">Must change password</Badge>
                            </span>
                          )}
                        </td>
                        <td>
                          {locked ? (
                            <Badge tone="green">{ROLE_LABELS[account.role as keyof typeof ROLE_LABELS] ?? String(account.role)}</Badge>
                          ) : (
                            <select
                              name="role"
                              form={`account-${id}`}
                              defaultValue={String(account.role)}
                              aria-label={`Role for ${String(account.full_name ?? account.username)}`}
                              className="admin-select !min-h-8 !py-1 !text-xs"
                            >
                              {roleOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          )}
                        </td>
                        <td>
                          {locked ? (
                            <Badge tone={account.account_status === 'active' ? 'green' : 'red'}>
                              {String(account.account_status)}
                            </Badge>
                          ) : (
                            <select
                              name="status"
                              form={`account-${id}`}
                              defaultValue={String(account.account_status)}
                              aria-label={`Status for ${String(account.full_name ?? account.username)}`}
                              className="admin-select !min-h-8 !py-1 !text-xs"
                            >
                              <option value="active">Active</option>
                              <option value="suspended">Suspended</option>
                            </select>
                          )}
                        </td>
                        <td className="whitespace-nowrap text-xs text-[var(--admin-muted)]">
                          {account.last_login_at ? formatDateTime(account.last_login_at) : 'Never'}
                        </td>
                        <td>
                          {!locked ? (
                            <form id={`account-${id}`} action={updateAdminAccountAction} className="flex justify-end">
                              <input type="hidden" name="id" value={id} />
                              <button type="submit" className="admin-btn admin-btn-outline admin-btn-sm">
                                Save
                              </button>
                            </form>
                          ) : (
                            <span className="block text-right text-xs text-[var(--admin-faint)]">
                              {isSelf ? 'Manage in Change Password' : 'Protected'}
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card
          title="Create an administrator account"
          subtitle="The account is active immediately with a temporary password"
        >
          <CreateAccountForm roleOptions={roleOptions} />
        </Card>
      </div>
    </>
  )
}
