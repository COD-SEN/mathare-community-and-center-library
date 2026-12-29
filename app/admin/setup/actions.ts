'use server'

import { redirect } from 'next/navigation'
import { getAdminSession } from '@/lib/admin'
import type { SetupState } from '@/lib/admin-types'
import { ADMIN_HOME_PATH, LOGIN_PATH } from '@/lib/auth/paths'

/**
 * Claims the one-time first administrator seat for the signed-in, email-confirmed
 * account. The database function refuses once any active administrator exists.
 */
export async function claimFirstAdmin(
  _prevState: SetupState,
  _formData: FormData,
): Promise<SetupState> {
  const session = await getAdminSession()
  if (!session) {
    return { status: 'error', message: 'Online accounts are not configured yet.' }
  }
  if (!session.user) {
    redirect(`${LOGIN_PATH}?next=/admin/setup`)
  }
  if (session.isAdmin) {
    redirect(ADMIN_HOME_PATH)
  }

  let result: string | null = null
  try {
    const { data, error } = await session.supabase.rpc('bootstrap_first_admin')
    if (error) {
      console.error('bootstrap_first_admin failed', error)
      return {
        status: 'error',
        message: 'We could not check administrator access right now. Please try again in a moment.',
      }
    }
    result = typeof data === 'string' ? data : null
  } catch (error) {
    console.error('bootstrap_first_admin request failed', error)
    return {
      status: 'error',
      message: 'We could not reach the account service right now. Please try again in a moment.',
    }
  }

  if (result === 'ok') {
    redirect(ADMIN_HOME_PATH)
  }
  if (result === 'not_authenticated') {
    redirect(`${LOGIN_PATH}?next=/admin/setup`)
  }
  if (result === 'email_unconfirmed') {
    return {
      status: 'error',
      message:
        'Please confirm your email address first. Open the confirmation link we emailed you, then come back to this page and try again.',
    }
  }
  if (result === 'already_configured') {
    return {
      status: 'error',
      message:
        'An administrator has already been set up for this library. If you need administrator access, ask an existing administrator.',
    }
  }

  return {
    status: 'error',
    message: 'We could not set up administrator access right now. Please try again.',
  }
}
