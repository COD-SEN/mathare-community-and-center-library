'use server'

import { revalidatePath } from 'next/cache'
import { requireStaff, serviceClient } from '@/lib/admin/server'

export async function markNotificationRead(formData: FormData) {
  const session = await requireStaff()
  if (!session.can('notifications.view')) return
  const id = String(formData.get('notificationId') ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(id)) return
  const client = serviceClient()
  if (!client) return
  await client.from('notifications').update({ is_read: true }).eq('id', id)
  revalidatePath('/admin', 'layout')
}

export async function markAllNotificationsRead() {
  const session = await requireStaff()
  if (!session.can('notifications.view')) return
  const client = serviceClient()
  if (!client) return
  await client.from('notifications').update({ is_read: true }).eq('is_read', false)
  revalidatePath('/admin', 'layout')
}
