import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import {
  STUDENT_DASHBOARD_PATH,
  classifyAuthErrorCode,
  classifyAuthErrorMessage,
  sanitizeNextPath,
} from '@/lib/auth/paths'

const EMAIL_OTP_TYPES = ['signup', 'invite', 'magiclink', 'recovery', 'email_change', 'email'] as const
type EmailOtpType = (typeof EMAIL_OTP_TYPES)[number]

function isEmailOtpType(value: string | null): value is EmailOtpType {
  return value !== null && (EMAIL_OTP_TYPES as readonly string[]).includes(value)
}

function authErrorCode(error: unknown) {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code?: unknown }).code
    if (typeof code === 'string') return code
  }
  return ''
}

function authErrorMessage(error: unknown) {
  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as { message?: unknown }).message
    if (typeof message === 'string') return message
  }
  return ''
}

function redirectTo(request: NextRequest, path: string) {
  return NextResponse.redirect(new URL(path, request.nextUrl.origin))
}

function errorRedirect(request: NextRequest, kind: string) {
  return redirectTo(request, `/auth/error?code=${encodeURIComponent(kind)}`)
}

function kindFromError(error: unknown) {
  const fromCode = classifyAuthErrorCode(authErrorCode(error))
  return fromCode === 'unexpected' ? classifyAuthErrorMessage(authErrorMessage(error)) : fromCode
}

/**
 * Handles every email-confirmation callback shape:
 *  - `?token_hash=...&type=email|signup` → verifyOtp (works on any device)
 *  - `?code=...` → exchangeCodeForSession (PKCE, same browser as sign-up)
 *  - `?error=...&error_code=...` → Supabase rejected the link
 */
export async function handleConfirmationRequest(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return redirectTo(request, '/student')
  }

  const { searchParams } = request.nextUrl
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type')
  const code = searchParams.get('code')
  const next = sanitizeNextPath(searchParams.get('next'), STUDENT_DASHBOARD_PATH)

  const incomingError = searchParams.get('error_code') ?? searchParams.get('error')
  if (incomingError) {
    const fromCode = classifyAuthErrorCode(incomingError)
    return errorRedirect(
      request,
      fromCode === 'unexpected'
        ? classifyAuthErrorMessage(searchParams.get('error_description'))
        : fromCode,
    )
  }

  if (!tokenHash && !code) {
    return errorRedirect(request, 'missing')
  }

  const supabase = await createClient()

  if (tokenHash) {
    if (!isEmailOtpType(type)) {
      return errorRedirect(request, 'invalid')
    }
    try {
      const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
      if (!error) return redirectTo(request, next)
      return errorRedirect(request, kindFromError(error))
    } catch {
      return errorRedirect(request, 'unexpected')
    }
  }

  if (code) {
    try {
      const { error } = await supabase.auth.exchangeCodeForSession(code)
      if (!error) return redirectTo(request, next)
      return errorRedirect(request, kindFromError(error))
    } catch {
      return errorRedirect(request, 'unexpected')
    }
  }

  return errorRedirect(request, 'missing')
}
