'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { ADMIN_HOME_PATH, ADMIN_LOGIN_PATH, sanitizeNextPath } from '@/lib/auth/paths'
import { isStaffRole } from '@/lib/admin/roles'
import { logActivity } from '@/lib/admin/server'

export type AdminLoginState = { status: 'idle' | 'error'; message?: string }
export type PasswordState = { status: 'idle' | 'error' | 'success'; message?: string }

const MAX_FAILED_ATTEMPTS = 5
const ATTEMPT_WINDOW_MS = 10 * 60 * 1000
const GENERIC_ERROR = 'Incorrect username or password.'

async function clientIp() {
  try {
    const headerList = await headers()
    return (
      headerList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      headerList.get('x-real-ip') ||
      null
    )
  } catch {
    return null
  }
}

export async function adminSignIn(
  _prevState: AdminLoginState,
  formData: FormData,
): Promise<AdminLoginState> {
  if (!isSupabaseConfigured()) {
    return { status: 'error', message: 'Administrator sign-in is not configured on this deployment.' }
  }

  const identifier = String(formData.get('username') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  const requestedNext = String(formData.get('next') ?? '')

  if (!identifier || !password) {
    return { status: 'error', message: 'Enter your username and password.' }
  }

  const admin = createAdminClient()
  if (!admin) {
    return { status: 'error', message: 'Administrator sign-in is not configured on this deployment.' }
  }

  const ip = await clientIp()
  const since = new Date(Date.now() - ATTEMPT_WINDOW_MS).toISOString()

  try {
    const { count } = await admin
      .from('admin_login_attempts')
      .select('id', { count: 'exact', head: true })
      .eq('identifier', identifier)
      .eq('success', false)
      .gte('created_at', since)

    if ((count ?? 0) >= MAX_FAILED_ATTEMPTS) {
      return {
        status: 'error',
        message: 'Too many failed sign-in attempts. Please wait a few minutes before trying again.',
      }
    }

    const lookupColumn = identifier.includes('@') ? 'email' : 'username'
    const { data: profile } = await admin
      .from('profiles')
      .select('id, email, role, account_status, must_change_password')
      .eq(lookupColumn, identifier)
      .maybeSingle()

    const email = profile?.email ? String(profile.email) : null
    const isActiveStaff = Boolean(
      profile && email && profile.account_status === 'active' && isStaffRole(profile.role),
    )

    if (!isActiveStaff) {
      await admin.from('admin_login_attempts').insert({ identifier, ip, success: false })
      return { status: 'error', message: GENERIC_ERROR }
    }

    const supabase = await createClient()
    const { data, error } = await supabase.auth.signInWithPassword({ email: email!, password })

    if (error || !data.user) {
      await admin.from('admin_login_attempts').insert({ identifier, ip, success: false })
      return { status: 'error', message: GENERIC_ERROR }
    }

    // Confirm the authenticated account is the same profile that was looked up.
    if (data.user.id !== profile!.id) {
      await supabase.auth.signOut()
      await admin.from('admin_login_attempts').insert({ identifier, ip, success: false })
      return { status: 'error', message: GENERIC_ERROR }
    }

    await admin.from('admin_login_attempts').insert({ identifier, ip, success: true })
    await admin
      .from('profiles')
      .update({ last_login_at: new Date().toISOString() })
      .eq('id', data.user.id)
    await logActivity(admin, data.user.id, 'login', 'profile', data.user.id, { username: identifier })

    if (profile!.must_change_password) {
      redirect('/admin/change-password?first=1')
    }

    const next = sanitizeNextPath(requestedNext, ADMIN_HOME_PATH)
    redirect(next.startsWith('/admin') && !next.startsWith('/admin/login') ? next : ADMIN_HOME_PATH)
  } catch (error) {
    // redirect() throws NEXT_REDIRECT; let Next.js handle it.
    if (error && typeof error === 'object' && 'digest' in error) throw error
    console.error('Administrator sign-in failed', error)
    return { status: 'error', message: 'We could not sign you in right now. Please try again.' }
  }
}

export async function adminSignOut() {
  try {
    const supabase = await createClient()
    await supabase.auth.signOut()
  } catch {
    // The proxy clears the session on the next request if sign-out cannot reach Supabase.
  }
  redirect(ADMIN_LOGIN_PATH)
}

export async function changeAdminPassword(
  _prevState: PasswordState,
  formData: FormData,
): Promise<PasswordState> {
  if (!isSupabaseConfigured()) {
    return { status: 'error', message: 'Accounts are not available on this deployment.' }
  }

  const currentPassword = String(formData.get('currentPassword') ?? '')
  const newPassword = String(formData.get('newPassword') ?? '')
  const confirmPassword = String(formData.get('confirmPassword') ?? '')

  if (!currentPassword || !newPassword) {
    return { status: 'error', message: 'Enter your current password and a new password.' }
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
  if (newPassword === currentPassword) {
    return { status: 'error', message: 'Choose a password that is different from your current password.' }
  }

  try {
    const supabase = await createClient()
    const { data: userData, error: userError } = await supabase.auth.getUser()
    const user = userData.user
    if (userError || !user || !user.email) {
      return { status: 'error', message: 'Your session has expired. Please sign in again.' }
    }

    // Re-authenticate before changing the password.
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    })
    if (verifyError) {
      return { status: 'error', message: 'Your current password is incorrect.' }
    }

    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword })
    if (updateError) {
      console.error('Password update failed', updateError)
      return {
        status: 'error',
        message: 'Your password could not be changed. Choose a stronger password and try again.',
      }
    }

    const admin = createAdminClient()
    if (admin) {
      await admin
        .from('profiles')
        .update({ must_change_password: false })
        .eq('id', user.id)
      await logActivity(admin, user.id, 'password_changed', 'profile', user.id)
    }

    return { status: 'success', message: 'Your password has been updated.' }
  } catch (error) {
    console.error('Password change failed', error)
    return { status: 'error', message: 'We could not change your password right now. Please try again.' }
  }
}
