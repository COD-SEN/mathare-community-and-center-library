'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { isStaffRole } from '@/lib/admin/roles'
import { logActivity } from '@/lib/admin/server'
import { getEmailRedirectTo } from '@/lib/auth/site-url'
import { ADMIN_RESET_PASSWORD_PATH } from '@/lib/auth/paths'

export type ResetRequestState = { status: 'idle' | 'success' | 'error'; message?: string }
export type ResetPasswordState = { status: 'idle' | 'error' | 'success'; message?: string }

const GENERIC_RESET_MESSAGE =
  'If that account belongs to an active administrator, a password reset link is on its way to its registered email address. Check the inbox and spam folder.'

async function recoveryRedirectTo() {
  const base = await getEmailRedirectTo()
  try {
    const url = new URL(base)
    url.searchParams.set('next', ADMIN_RESET_PASSWORD_PATH)
    return url.toString()
  } catch {
    return base
  }
}

/**
 * Emails a Supabase recovery link to an active administrator. The response is
 * always the same so the form cannot be used to discover account details.
 */
export async function requestAdminPasswordReset(
  _prevState: ResetRequestState,
  formData: FormData,
): Promise<ResetRequestState> {
  if (!isSupabaseConfigured()) {
    return { status: 'error', message: 'Administrator password reset is not configured on this deployment.' }
  }

  const identifier = String(formData.get('identifier') ?? '').trim().toLowerCase()
  if (!identifier) {
    return { status: 'error', message: 'Enter your administrator username or email address.' }
  }
  if (identifier.length > 254) {
    return { status: 'error', message: 'Enter your administrator username or email address.' }
  }

  const admin = createAdminClient()
  if (!admin) {
    return { status: 'error', message: 'Administrator password reset is not configured on this deployment.' }
  }

  try {
    const lookupColumn = identifier.includes('@') ? 'email' : 'username'
    const { data: profile } = await admin
      .from('profiles')
      .select('id, email, role, account_status')
      .eq(lookupColumn, identifier)
      .maybeSingle()

    const email = profile?.email ? String(profile.email) : null
    const isActiveStaff = Boolean(
      profile && email && profile.account_status === 'active' && isStaffRole(profile.role),
    )

    if (isActiveStaff && email) {
      const supabase = await createClient()
      const redirectTo = await recoveryRedirectTo()
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo })
      if (error) {
        console.error('Administrator password reset email failed', error)
      } else {
        await logActivity(admin, profile!.id, 'password_reset_requested', 'profile', profile!.id)
      }
    }
  } catch (error) {
    console.error('Administrator password reset request failed', error)
  }

  return { status: 'success', message: GENERIC_RESET_MESSAGE }
}

/** Sets a new password for the signed-in administrator after a recovery link. */
export async function completeAdminPasswordReset(
  _prevState: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  if (!isSupabaseConfigured()) {
    return { status: 'error', message: 'Administrator password reset is not configured on this deployment.' }
  }

  const newPassword = String(formData.get('newPassword') ?? '')
  const confirmPassword = String(formData.get('confirmPassword') ?? '')

  if (!newPassword || !confirmPassword) {
    return { status: 'error', message: 'Enter and confirm your new password.' }
  }
  if (newPassword.length < 10) {
    return { status: 'error', message: 'Choose a new password with at least 10 characters.' }
  }
  if (newPassword.length > 72) {
    return { status: 'error', message: 'Keep the new password to 72 characters or fewer.' }
  }
  if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
    return { status: 'error', message: 'Include at least one letter and one number in the new password.' }
  }
  if (newPassword !== confirmPassword) {
    return { status: 'error', message: 'The new passwords do not match.' }
  }

  try {
    const supabase = await createClient()
    const { data: userData, error: userError } = await supabase.auth.getUser()
    const user = userData.user
    if (userError || !user) {
      return {
        status: 'error',
        message: 'Your reset link has expired. Request a new password reset link and try again.',
      }
    }

    const admin = createAdminClient()
    if (!admin) {
      return { status: 'error', message: 'Administrator password reset is not configured on this deployment.' }
    }

    const { data: profile } = await admin
      .from('profiles')
      .select('id, role, account_status')
      .eq('id', user.id)
      .maybeSingle()

    if (!profile || profile.account_status !== 'active' || !isStaffRole(profile.role)) {
      return { status: 'error', message: 'This account does not have active administrator access.' }
    }

    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword })
    if (updateError) {
      console.error('Administrator password reset failed', updateError)
      return {
        status: 'error',
        message: 'Your password could not be updated. Choose a stronger password and try again.',
      }
    }

    await admin.from('profiles').update({ must_change_password: false }).eq('id', user.id)
    await logActivity(admin, user.id, 'password_reset_completed', 'profile', user.id)

    return { status: 'success', message: 'Your password has been reset. Taking you to the dashboard…' }
  } catch (error) {
    console.error('Administrator password reset failed', error)
    return { status: 'error', message: 'We could not reset your password right now. Please try again.' }
  }
}
