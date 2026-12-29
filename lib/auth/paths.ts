export const STUDENT_DASHBOARD_PATH = '/student/dashboard'
export const ADMIN_HOME_PATH = '/admin'
export const ADMIN_LOGIN_PATH = '/admin/login'
export const ADMIN_RESET_PASSWORD_PATH = '/admin/reset-password'
export const LOGIN_PATH = '/auth/login'

export function sanitizeNextPath(value: string | null | undefined, fallback = STUDENT_DASHBOARD_PATH): string {
  if (!value) return fallback
  const trimmed = value.trim()
  if (!trimmed.startsWith('/')) return fallback
  if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return fallback
  if (trimmed.length > 512) return fallback
  return trimmed
}

export type ConfirmationErrorKind = 'expired' | 'invalid' | 'denied' | 'missing' | 'unexpected'

export function classifyAuthErrorCode(rawCode: string | null | undefined): ConfirmationErrorKind {
  switch ((rawCode ?? '').trim().toLowerCase()) {
    case 'otp_expired':
      return 'expired'
    case 'access_denied':
      return 'denied'
    case 'flow_state_not_found':
    case 'flow_state_expired':
    case 'flow_state_exists':
    case 'bad_code_verifier':
    case 'bad_oauth_state':
    case 'invalid_token':
    case 'validation_failed':
      return 'invalid'
    case 'missing_token':
      return 'missing'
    default:
      return 'unexpected'
  }
}

export function classifyAuthErrorMessage(message: string | null | undefined): ConfirmationErrorKind {
  const text = (message ?? '').toLowerCase()
  if (!text) return 'unexpected'
  if (text.includes('expired')) return 'expired'
  if (text.includes('already')) return 'expired'
  if (text.includes('invalid') || text.includes('verifier') || text.includes('flow state')) return 'invalid'
  if (text.includes('missing')) return 'missing'
  return 'unexpected'
}
