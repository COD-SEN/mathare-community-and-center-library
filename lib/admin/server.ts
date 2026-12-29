import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import type { SupabaseClient } from '@supabase/supabase-js'
import { getAdminSession, type AdminSession } from '@/lib/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { ADMIN_LOGIN_PATH } from '@/lib/auth/paths'
import type { Capability } from '@/lib/admin/roles'

export type StaffSession = AdminSession & {
  user: NonNullable<AdminSession['user']>
  profile: NonNullable<AdminSession['profile']>
  staffRole: NonNullable<AdminSession['staffRole']>
}

/** Returns the signed-in staff session, redirecting to login when unavailable. */
export async function requireStaff(next = '/admin'): Promise<StaffSession> {
  const session = await getAdminSession()
  if (!session || !session.user) {
    redirect(`${ADMIN_LOGIN_PATH}?next=${encodeURIComponent(next)}`)
  }
  if (!session.staffRole || !session.profile) {
    redirect(`${ADMIN_LOGIN_PATH}?denied=1`)
  }
  return session as StaffSession
}

/** Ensures the signed-in staff account has a capability or redirects to the dashboard. */
export async function requireCapability(capability: Capability, next = '/admin'): Promise<StaffSession> {
  const session = await requireStaff(next)
  if (!session.can(capability)) {
    redirect('/admin?denied=1')
  }
  return session
}

export function serviceClient(): SupabaseClient | null {
  return createAdminClient()
}

export function revalidatePaths(paths: string[]) {
  for (const path of paths) {
    if (!path) continue
    try {
      revalidatePath(path)
    } catch {
      // Revalidation is best-effort; the page will refresh on the next request.
    }
  }
}

/** Records an administrator action in the existing `admin_audit_logs` table. */
export async function logActivity(
  client: SupabaseClient | null,
  actorId: string | null,
  action: string,
  entityType: string,
  entityId: string | null = null,
  metadata: Record<string, unknown> = {},
) {
  if (!client) return
  const { error } = await client.from('admin_audit_logs').insert({
    actor_id: actorId,
    action,
    entity_type: entityType,
    entity_id: entityId && /^[0-9a-f-]{36}$/i.test(entityId) ? entityId : null,
    metadata,
  })
  if (error) console.error('Could not write activity log', error)
}

/** Adds an entry to the administrator notification centre. */
export async function createNotification(
  client: SupabaseClient | null,
  input: {
    type?: string
    title: string
    message?: string
    link?: string
    entityType?: string
    entityId?: string | null
  },
) {
  if (!client) return
  const { error } = await client.from('notifications').insert({
    type: input.type ?? 'system',
    title: input.title,
    message: input.message ?? null,
    link: input.link ?? null,
    entity_type: input.entityType ?? null,
    entity_id: input.entityId ?? null,
  })
  if (error) console.error('Could not create notification', error)
}
