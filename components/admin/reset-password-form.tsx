'use client'

import { useActionState, useEffect } from 'react'
import { CheckCircle2, KeyRound, LoaderCircle } from 'lucide-react'
import {
  completeAdminPasswordReset,
  type ResetPasswordState,
} from '@/app/admin/reset-password/actions'
import { PasswordInput } from '@/components/ui/password-input'

const initialState: ResetPasswordState = { status: 'idle' }

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(completeAdminPasswordReset, initialState)

  useEffect(() => {
    if (state.status === 'success') {
      const timer = setTimeout(() => {
        window.location.href = '/admin'
      }, 900)
      return () => clearTimeout(timer)
    }
  }, [state.status])

  return (
    <form action={formAction} className="grid gap-4">
      {state.status === 'error' && (
        <p role="alert" className="auth-alert">
          {state.message}
        </p>
      )}
      {state.status === 'success' && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-lg border border-forest-mid/40 bg-cream p-3 text-sm font-medium text-forest-deep"
        >
          <CheckCircle2 size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
          {state.message}
        </p>
      )}

      <div>
        <label htmlFor="reset-new-password" className="form-label">
          New password
        </label>
        <PasswordInput
          id="reset-new-password"
          name="newPassword"
          autoComplete="new-password"
          minLength={10}
          maxLength={72}
          required
          className="form-input"
        />
        <p className="form-hint">At least 10 characters, including a letter and a number.</p>
      </div>

      <div>
        <label htmlFor="reset-confirm-password" className="form-label">
          Confirm new password
        </label>
        <PasswordInput
          id="reset-confirm-password"
          name="confirmPassword"
          autoComplete="new-password"
          minLength={10}
          maxLength={72}
          required
          className="form-input"
        />
      </div>

      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? (
          <LoaderCircle size={17} aria-hidden="true" className="animate-spin" />
        ) : (
          <KeyRound size={17} aria-hidden="true" />
        )}
        {pending ? 'Resetting password…' : 'Set new password'}
      </button>
    </form>
  )
}
