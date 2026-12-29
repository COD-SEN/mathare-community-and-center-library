'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { signInStudent } from '@/app/auth/actions'
import { initialAuthFormState, type AuthFormState } from '@/lib/auth/state'
import { runClientAction } from '@/lib/action-client'
import { ResendConfirmationForm } from '@/components/auth/resend-confirmation-form'

async function signInAction(prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  return runClientAction(() => signInStudent(prev, formData), {
    status: 'error',
    message: 'We could not reach the server. Check your connection and try again.',
  })
}

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(signInAction, initialAuthFormState)
  const errors = state.fieldErrors ?? {}

  return (
    <form action={formAction} className="auth-form" noValidate>
      {next && <input type="hidden" name="next" value={next} />}

      {state.status === 'error' && state.message && (
        <p className="auth-alert auth-alert-error" role="alert">
          {state.message}
        </p>
      )}

      <div className="field">
        <label htmlFor="login-email">Email address</label>
        <input
          id="login-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          maxLength={254}
          placeholder="you@example.com"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'login-email-error' : undefined}
        />
        {errors.email && (
          <p id="login-email-error" className="field-error">
            {errors.email}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="login-password">Password</label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={72}
          placeholder="Your password"
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={errors.password ? 'login-password-error' : undefined}
        />
        {errors.password && (
          <p id="login-password-error" className="field-error">
            {errors.password}
          </p>
        )}
      </div>

      <button type="submit" className="button-red auth-submit" disabled={pending}>
        {pending && <LoaderCircle size={16} className="spin" aria-hidden="true" />}
        {pending ? 'Signing you in' : 'Log in'}
      </button>

      {state.code === 'email_not_confirmed' && (
        <ResendConfirmationForm compact idPrefix="login-resend" />
      )}

      <p className="auth-switch">
        New to the library? <Link href="/auth/sign-up">Create an account</Link>
      </p>
    </form>
  )
}
