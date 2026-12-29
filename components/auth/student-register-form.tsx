'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { signUpStudent } from '@/app/auth/actions'
import { initialAuthFormState, type AuthFormState } from '@/lib/auth/state'
import { runClientAction } from '@/lib/action-client'

async function registerAction(prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  return runClientAction(() => signUpStudent(prev, formData), {
    status: 'error',
    message: 'We could not reach the server. Check your connection and try again.',
  })
}

export function StudentRegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initialAuthFormState)
  const errors = state.fieldErrors ?? {}

  return (
    <form action={formAction} className="auth-form" noValidate>
      {state.status === 'error' && state.message && (
        <p className="auth-alert auth-alert-error" role="alert">
          {state.message}
        </p>
      )}

      <div className="field">
        <label htmlFor="fullName">Full name</label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          maxLength={120}
          placeholder="e.g. Amina Wanjiru"
          aria-invalid={errors.fullName ? true : undefined}
          aria-describedby={errors.fullName ? 'fullName-error' : undefined}
        />
        {errors.fullName && (
          <p id="fullName-error" className="field-error">
            {errors.fullName}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          maxLength={254}
          placeholder="you@example.com"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'email-error' : 'email-hint'}
        />
        {errors.email ? (
          <p id="email-error" className="field-error">
            {errors.email}
          </p>
        ) : (
          <p id="email-hint" className="field-hint">
            We will send a confirmation link to this address.
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          placeholder="At least 8 characters"
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={errors.password ? 'password-error' : 'password-hint'}
        />
        {errors.password ? (
          <p id="password-error" className="field-error">
            {errors.password}
          </p>
        ) : (
          <p id="password-hint" className="field-hint">
            Use 8 or more characters.
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="confirmPassword">Confirm password</label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          maxLength={72}
          placeholder="Type your password again"
          aria-invalid={errors.confirmPassword ? true : undefined}
          aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
        />
        {errors.confirmPassword && (
          <p id="confirmPassword-error" className="field-error">
            {errors.confirmPassword}
          </p>
        )}
      </div>

      <button type="submit" className="button-red auth-submit" disabled={pending}>
        {pending && <LoaderCircle size={16} className="spin" aria-hidden="true" />}
        {pending ? 'Creating your account' : 'Create student account'}
      </button>

      <p className="auth-switch">
        Already have a student account? <Link href="/auth/login">Log in</Link>
      </p>
    </form>
  )
}
