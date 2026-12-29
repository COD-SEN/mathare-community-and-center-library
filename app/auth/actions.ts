'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { getEmailRedirectTo } from '@/lib/auth/site-url'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { ADMIN_HOME_PATH, STUDENT_DASHBOARD_PATH, sanitizeNextPath } from '@/lib/auth/paths'
import type { AuthFormState, SignUpField } from '@/lib/auth/state'

const signUpSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Please enter your full name.').max(120, 'Name is too long.'),
    email: z.email('Enter a valid email address.').max(254, 'Email address is too long.'),
    password: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .max(72, 'Use 72 characters or fewer.'),
    confirmPassword: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.password !== values.confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: 'Passwords do not match.',
      })
    }
  })

const signInSchema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
})

function collectFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const fieldErrors: Partial<Record<SignUpField, string>> = {}
  for (const issue of issues) {
    const key = issue.path[0] as SignUpField | undefined
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message
  }
  return fieldErrors
}

function authErrorCode(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code?: unknown }).code
    if (typeof code === 'string') return code
  }
  return ''
}

function signUpErrorMessage(code: string) {
  switch (code) {
    case 'user_already_exists':
    case 'email_exists':
      return 'An account with this email already exists. Log in, or request a new confirmation link if you never confirmed your email.'
    case 'weak_password':
      return 'Please choose a stronger password.'
    case 'email_address_invalid':
      return 'Enter a valid email address.'
    case 'email_address_not_authorized':
      return 'This email address cannot receive confirmation emails yet. Please contact the library team.'
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Too many emails have been requested recently. Please wait a few minutes and try again.'
    case 'signup_disabled':
      return 'New student registrations are currently unavailable. Please contact the library team.'
    default:
      return 'We could not create your account right now. Please try again.'
  }
}

export async function signUpStudent(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (!isSupabaseConfigured()) {
    return {
      status: 'error',
      message:
        'Online student accounts are not available yet. Please contact the library and the team will help you register.',
    }
  }

  const parsed = signUpSchema.safeParse({
    fullName: String(formData.get('fullName') ?? ''),
    email: String(formData.get('email') ?? '').trim().toLowerCase(),
    password: String(formData.get('password') ?? ''),
    confirmPassword: String(formData.get('confirmPassword') ?? ''),
  })

  if (!parsed.success) {
    return { status: 'error', fieldErrors: collectFieldErrors(parsed.error.issues) }
  }

  const { fullName, email, password } = parsed.data
  let nextPath = '/auth/sign-up-success'

  try {
    const supabase = await createClient()
    const emailRedirectTo = await getEmailRedirectTo()

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo,
        data: { full_name: fullName },
      },
    })

    if (error) {
      return { status: 'error', message: signUpErrorMessage(authErrorCode(error)) }
    }

    // If the project has confirmation switched off, Supabase returns a
    // session immediately and the student can go straight to the dashboard.
    if (data.session) {
      nextPath = STUDENT_DASHBOARD_PATH
    }
  } catch {
    return {
      status: 'error',
      message: 'We could not reach the sign-up service right now. Please try again in a moment.',
    }
  }

  redirect(nextPath)
}

export async function signInStudent(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (!isSupabaseConfigured()) {
    return {
      status: 'error',
      code: 'unexpected',
      message:
        'Online student accounts are not available yet. Please contact the library for help with your studies.',
    }
  }

  const parsed = signInSchema.safeParse({
    email: String(formData.get('email') ?? '').trim().toLowerCase(),
    password: String(formData.get('password') ?? ''),
  })

  if (!parsed.success) {
    return { status: 'error', fieldErrors: collectFieldErrors(parsed.error.issues) }
  }

  const requestedNext = String(formData.get('next') ?? '').trim()
  let nextPath = STUDENT_DASHBOARD_PATH

  try {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.signInWithPassword(parsed.data)

    if (error) {
      switch (authErrorCode(error)) {
        case 'email_not_confirmed':
          return {
            status: 'error',
            code: 'email_not_confirmed',
            message:
              'Your email address has not been confirmed yet. Open the link in your confirmation email, or request a new one below.',
          }
        case 'invalid_credentials':
          return { status: 'error', code: 'invalid_credentials', message: 'Invalid email or password.' }
        case 'over_request_rate_limit':
          return {
            status: 'error',
            code: 'rate_limited',
            message: 'Too many sign-in attempts. Please wait a few minutes and try again.',
          }
        default:
          return {
            status: 'error',
            code: 'unexpected',
            message: 'We could not sign you in right now. Please try again.',
          }
      }
    }

    // Active administrators land in the admin dashboard unless the link asked
    // for a specific page; students keep going to the student dashboard.
    let isActiveAdmin = false
    const userId = data.user?.id
    if (userId) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role, account_status')
        .eq('id', userId)
        .maybeSingle()

      isActiveAdmin = Boolean(
        profile &&
          (profile.role === 'admin' || profile.role === 'super_admin') &&
          profile.account_status === 'active',
      )
    }

    const fallback = isActiveAdmin ? ADMIN_HOME_PATH : STUDENT_DASHBOARD_PATH
    nextPath = requestedNext ? sanitizeNextPath(requestedNext, fallback) : fallback
    if (nextPath.startsWith('/auth/')) nextPath = fallback
  } catch {
    return {
      status: 'error',
      code: 'unexpected',
      message: 'We could not reach the sign-in service right now. Please try again in a moment.',
    }
  }

  redirect(nextPath)
}

export async function resendConfirmation(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (!isSupabaseConfigured()) {
    return {
      status: 'error',
      message: 'Online student accounts are not available yet. Please contact the library for help.',
    }
  }

  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const parsed = z.email('Enter a valid email address.').safeParse(email)

  if (!parsed.success) {
    return { status: 'error', message: 'Enter a valid email address.' }
  }

  try {
    const supabase = await createClient()
    const emailRedirectTo = await getEmailRedirectTo()

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo },
    })

    const code = authErrorCode(error)
    if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit') {
      return {
        status: 'error',
        message: 'A confirmation email was requested very recently. Please wait a few minutes before trying again.',
      }
    }
  } catch {
    return {
      status: 'error',
      message: 'We could not reach the email service right now. Please try again in a moment.',
    }
  }

  return {
    status: 'success',
    message:
      'If that email has an unconfirmed student account, a fresh confirmation link is on its way. Check your inbox and spam folder.',
  }
}

export async function signOut() {
  try {
    const supabase = await createClient()
    await supabase.auth.signOut()
  } catch {
    // The student is redirected home regardless; the proxy clears the session
    // on the next request if sign-out could not reach Supabase.
  }
  redirect('/')
}
