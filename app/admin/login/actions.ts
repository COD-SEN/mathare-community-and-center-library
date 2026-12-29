'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { ADMIN_HOME_PATH, ADMIN_LOGIN_PATH, sanitizeNextPath } from '@/lib/auth/paths'
import { ADMIN_USERNAME, isAuthorisedAdministrator } from '@/lib/admin/account'
import { logActivity } from '@/lib/admin/server'

export type AdminLoginState = { status: 'idle' | 'error'; message?: string }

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

    if (identifier !== ADMIN_USERNAME) {
      await admin.from('admin_login_attempts').insert({ identifier, ip, success: false })
      return { status: 'error', message: GENERIC_ERROR }
    }

    const { data: profile } = await admin
      .from('profiles')
      .select('id, email, role, account_status, username')
      .eq('username', ADMIN_USERNAME)
      .maybeSingle()

    const identity = profile
      ? {
          username: profile.username ? String(profile.username) : null,
          role: String(profile.role ?? ''),
          accountStatus: String(profile.account_status ?? ''),
        }
      : null
    const email = profile?.email ? String(profile.email) : null

    if (!profile || !email || !isAuthorisedAdministrator(identity)) {
      await admin.from('admin_login_attempts').insert({ identifier, ip, success: false })
      return { status: 'error', message: GENERIC_ERROR }
    }

    // Supabase Auth verifies the password server-side against its hashed store.
    const supabase = await createClient()
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error || !data.user) {
      await admin.from('admin_login_attempts').insert({ identifier, ip, success: false })
      return { status: 'error', message: GENERIC_ERROR }
    }

    if (data.user.id !== profile.id) {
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
