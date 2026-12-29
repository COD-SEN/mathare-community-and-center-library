'use server'

import { redirect } from 'next/navigation'
import {
  DEFAULT_ROLE_CAPABILITIES,
  STAFF_ROLES,
  isStaffRole,
  type RoleOverrides,
  type StaffRole,
} from '@/lib/admin/roles'
import { CAPABILITIES } from '@/lib/admin/roles'
import { logActivity, requireCapability, revalidatePaths, serviceClient } from '@/lib/admin/server'
import { createNotification } from '@/lib/admin/server'
import { BACKUP_TABLES, RESTORE_SAFE_TABLES } from '@/lib/admin/constants'

const UUID = /^[0-9a-f-]{36}$/i

function formString(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

export async function updateAdminAccountAction(formData: FormData) {
  const session = await requireCapability('accounts.manage', '/admin/administration/accounts')
  const admin = serviceClient()
  if (!admin) return

  const id = formString(formData, 'id')
  const role = formString(formData, 'role')
  const status = formString(formData, 'status')
  if (!UUID.test(id) || !isStaffRole(role) || !['active', 'suspended'].includes(status)) return
  if (id === session.user.id) redirect('/admin/administration/accounts?error=self')

  const { data: target } = await admin
    .from('profiles')
    .select('id, role, account_status, full_name, username')
    .eq('id', id)
    .maybeSingle()
  if (!target) return

  if ((target.role === 'super_admin' || role === 'super_admin') && session.staffRole !== 'super_admin') {
    redirect('/admin/administration/accounts?error=super_admin')
  }

  const { error } = await admin
    .from('profiles')
    .update({ role, account_status: status })
    .eq('id', id)
  if (error) {
    console.error('Could not update staff account', error)
    redirect('/admin/administration/accounts?error=update_failed')
  }

  await logActivity(admin, session.user.id, 'accounts.update', 'profile', id, {
    username: target.username,
    fromRole: target.role,
    toRole: role,
    fromStatus: target.account_status,
    toStatus: status,
  })
  revalidatePaths(['/admin/administration/accounts'])
  redirect('/admin/administration/accounts?updated=1')
}

export async function saveRolesPermissionsAction(formData: FormData) {
  const session = await requireCapability('roles.manage', '/admin/administration/roles')
  const admin = serviceClient()
  if (!admin) return

  const overrides: RoleOverrides = {}
  for (const role of STAFF_ROLES) {
    if (role === 'super_admin') continue
    overrides[role] = CAPABILITIES.map((capability) => capability.key).filter(
      (key) => formData.get(`perm__${role}__${key}`) === 'on',
    )
  }

  const { error } = await admin
    .from('site_content')
    .upsert({ key: 'roles.permissions', value: overrides, updated_by: session.user.id }, { onConflict: 'key' })
  if (error) {
    console.error('Could not save role permissions', error)
    redirect('/admin/administration/roles?error=save_failed')
  }

  await logActivity(admin, session.user.id, 'roles.permissions_update', 'site_content', null, {
    roles: Object.keys(overrides),
  })
  revalidatePaths(['/admin', '/admin/administration/roles'])
  redirect('/admin/administration/roles?saved=1')
}

export async function resetRoleDefaultsAction() {
  const session = await requireCapability('roles.manage', '/admin/administration/roles')
  const admin = serviceClient()
  if (!admin) return

  const defaults: RoleOverrides = {}
  for (const role of STAFF_ROLES) {
    if (role === 'super_admin') continue
    defaults[role] = [...DEFAULT_ROLE_CAPABILITIES[role as StaffRole]]
  }
  await admin
    .from('site_content')
    .upsert({ key: 'roles.permissions', value: defaults, updated_by: session.user.id }, { onConflict: 'key' })
  await logActivity(admin, session.user.id, 'roles.permissions_reset', 'site_content', null)
  revalidatePaths(['/admin', '/admin/administration/roles'])
  redirect('/admin/administration/roles?saved=1')
}

// ---------------------------------------------------------------------------
// Backups
// ---------------------------------------------------------------------------

export async function createBackupAction(formData: FormData) {
  const session = await requireCapability('backups.manage', '/admin/administration/backups')
  const admin = serviceClient()
  if (!admin) return

  const label =
    formString(formData, 'label').trim().slice(0, 120) ||
    `Manual backup ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`

  const payload: Record<string, unknown[]> = {}
  const rowCounts: Record<string, number> = {}

  for (const table of BACKUP_TABLES) {
    const { data, error } = await admin.from(table).select('*')
    if (error) {
      console.error(`Backup read failed for ${table}`, error)
      redirect('/admin/administration/backups?error=backup_failed')
    }
    payload[table] = data ?? []
    rowCounts[table] = (data ?? []).length
  }

  const { error } = await admin.from('content_backups').insert({
    label,
    created_by: session.user.id,
    row_counts: rowCounts,
    payload,
  })
  if (error) {
    console.error('Could not create backup', error)
    redirect('/admin/administration/backups?error=backup_failed')
  }

  await logActivity(admin, session.user.id, 'backup.create', 'content_backups', null, { label, rowCounts })
  revalidatePaths(['/admin/administration/backups'])
  redirect('/admin/administration/backups?created=1')
}

export async function restoreBackupAction(formData: FormData) {
  const session = await requireCapability('backups.manage', '/admin/administration/backups')
  if (session.staffRole !== 'super_admin') {
    redirect('/admin/administration/backups?error=super_admin')
  }
  const admin = serviceClient()
  if (!admin) return

  const id = formString(formData, 'id')
  if (!UUID.test(id)) return

  const { data: backup } = await admin
    .from('content_backups')
    .select('id, label, payload')
    .eq('id', id)
    .maybeSingle()
  if (!backup) redirect('/admin/administration/backups?error=notfound')

  const payload = (backup.payload ?? {}) as Record<string, Record<string, unknown>[]>

  try {
    for (const table of BACKUP_TABLES) {
      const rows = payload[table]
      if (!Array.isArray(rows)) continue

      if (table === 'site_content') {
        if (rows.length > 0) {
          const { error } = await admin.from('site_content').upsert(rows, { onConflict: 'key' })
          if (error) throw error
        }
        continue
      }

      // Upsert in small batches so restored rows overwrite current content.
      const prepared: Record<string, unknown>[] =
        table === 'media_assets'
          ? rows.map((row) => ({ ...row, story_id: row.story_id ?? null }))
          : rows
      for (let index = 0; index < prepared.length; index += 100) {
        const batch = prepared.slice(index, index + 100)
        const { error } = await admin.from(table).upsert(batch, { onConflict: 'id' })
        if (error) throw error
      }

      if (RESTORE_SAFE_TABLES.has(table)) {
        const keepIds = new Set(prepared.map((row) => String(row.id)))
        const { data: current } = await admin.from(table).select('id')
        const stale = (current ?? [])
          .map((row) => String(row.id))
          .filter((currentId) => !keepIds.has(currentId))
        if (stale.length > 0) {
          const { error } = await admin.from(table).delete().in('id', stale)
          if (error) throw error
        }
      }
    }
  } catch (error) {
    console.error('Backup restore failed', error)
    redirect('/admin/administration/backups?error=restore_failed')
  }

  await logActivity(admin, session.user.id, 'backup.restore', 'content_backups', id, { label: backup.label })
  revalidatePaths(['/', '/admin', '/admin/administration/backups'])
  redirect('/admin/administration/backups?restored=1')
}

export async function deleteBackupAction(formData: FormData) {
  const session = await requireCapability('backups.manage', '/admin/administration/backups')
  const admin = serviceClient()
  if (!admin) return

  const id = formString(formData, 'id')
  if (!UUID.test(id)) return

  const { error } = await admin.from('content_backups').delete().eq('id', id)
  if (error) {
    console.error('Could not delete backup', error)
    return
  }
  await logActivity(admin, session.user.id, 'backup.delete', 'content_backups', id)
  revalidatePaths(['/admin/administration/backups'])
}
