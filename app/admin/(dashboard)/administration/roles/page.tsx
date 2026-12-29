import type { Metadata } from 'next'
import { Fragment } from 'react'
import {
  resetRoleDefaultsAction,
  saveRolesPermissionsAction,
} from '@/app/admin/(dashboard)/actions/administration'
import { ConfirmSubmit } from '@/components/admin/confirm-submit'
import { Card, Flash, PageHeader } from '@/components/admin/ui'
import { readParams } from '@/lib/admin/page-utils'
import {
  CAPABILITIES,
  ROLE_LABELS,
  STAFF_ROLES,
  resolveCapabilities,
  type RoleOverrides,
  type StaffRole,
} from '@/lib/admin/roles'
import { requireCapability, serviceClient } from '@/lib/admin/server'

export const metadata: Metadata = { title: 'Roles and Permissions' }

const EDITABLE_ROLES = STAFF_ROLES.filter((role) => role !== 'super_admin')

export default async function AdminRolesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await readParams(searchParams)
  const session = await requireCapability('roles.manage', '/admin/administration/roles')
  const client = serviceClient() ?? session.supabase

  const { data } = await client.from('site_content').select('value').eq('key', 'roles.permissions').maybeSingle()
  const overrides = (data?.value ?? null) as RoleOverrides | null
  const effective = Object.fromEntries(
    STAFF_ROLES.map((role) => [role, resolveCapabilities(role, overrides)]),
  ) as Record<StaffRole, string[]>

  const groups = Array.from(new Set(CAPABILITIES.map((capability) => capability.group)))

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Roles and Permissions"
        description="Fine-tune what each dashboard role can see and do. Super administrators always have full access. Database-level administrator rights for Our Stories remain restricted to Administrator and Super Administrator accounts."
      />

      {params.saved && <Flash>Role permissions saved. Changes apply immediately to signed-in staff.</Flash>}
      {params.error && <Flash tone="error">Permissions could not be saved. Please try again.</Flash>}

      <Card
        title="Permission matrix"
        subtitle="Tick a capability to grant it to that role"
        actions={
          <form action={resetRoleDefaultsAction}>
            <ConfirmSubmit
              message="Reset every role back to the default permissions?"
              className="admin-btn admin-btn-ghost admin-btn-sm"
            >
              Reset to defaults
            </ConfirmSubmit>
          </form>
        }
      >
        <form action={saveRolesPermissionsAction} className="grid gap-5">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Capability</th>
                  {EDITABLE_ROLES.map((role) => (
                    <th key={role} scope="col" className="text-center">
                      {ROLE_LABELS[role].replace(' Administrator', '')}
                    </th>
                  ))}
                  <th scope="col" className="text-center">
                    Super Admin
                  </th>
                </tr>
              </thead>
              <tbody>
                {groups.map((group) => (
                  <Fragment key={group}>
                    <tr>
                      <th
                        colSpan={EDITABLE_ROLES.length + 2}
                        scope="colgroup"
                        className="!bg-[var(--admin-neutral-soft)] !text-[var(--admin-ink)]"
                      >
                        {group}
                      </th>
                    </tr>
                    {CAPABILITIES.filter((capability) => capability.group === group).map((capability) => (
                      <tr key={capability.key}>
                        <td>{capability.label}</td>
                        {EDITABLE_ROLES.map((role) => (
                          <td key={role} className="text-center">
                            <input
                              type="checkbox"
                              name={`perm__${role}__${capability.key}`}
                              defaultChecked={effective[role].includes(capability.key)}
                              aria-label={`${capability.label} for ${ROLE_LABELS[role]}`}
                              className="size-4 accent-[var(--admin-green)]"
                            />
                          </td>
                        ))}
                        <td className="text-center">
                          <input
                            type="checkbox"
                            checked
                            readOnly
                            disabled
                            aria-label={`${capability.label} for Super Administrator (always granted)`}
                            className="size-4 accent-[var(--admin-green)]"
                          />
                        </td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className="admin-btn admin-btn-primary">
              Save permissions
            </button>
            <p className="admin-hint">
              Administrators and super administrators also keep their existing row-level security
              access to Our Stories and submissions.
            </p>
          </div>
        </form>
      </Card>
    </>
  )
}
