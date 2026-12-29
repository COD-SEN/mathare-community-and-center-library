export type SignUpField = 'fullName' | 'email' | 'password' | 'confirmPassword'

export type AuthFormState = {
  status: 'idle' | 'error' | 'success'
  message?: string
  fieldErrors?: Partial<Record<SignUpField, string>>
  code?: 'email_not_confirmed' | 'invalid_credentials' | 'rate_limited' | 'unexpected'
}

export const initialAuthFormState: AuthFormState = { status: 'idle' }
