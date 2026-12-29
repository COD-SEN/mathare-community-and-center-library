'use client'

import { useActionState, useEffect } from 'react'
import { CheckCircle2, KeyRound, LoaderCircle } from 'lucide-react'
import { changeAdminPassword, type PasswordState } from '@/app/admin/login/actions'
import { PasswordInput } from '@/components/ui/password-input'

const initialState: PasswordState = { status: 'idle' }

export function PasswordForm({ redirectTo }: { redirectTo?: string }) {
  const [state, formAction, pending] = useActionState(changeAdminPassword, initialState)

  useEffect(() => {
    if (state.status === 'success' && redirectTo) {
      const timer = setTimeout(() => {
        window.location.href = redirectTo
      }, 900)
      return () => clearTimeout(timer)
    }
  }, [state.status, redirectTo])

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
        <label htmlFor="current-password" className="form-label">
          Current password
        </label>
        <PasswordInput
          id="current-password"
          name="currentPassword"
          autoComplete="current-password"
          required
          className="form-input"
        />
      </div>

      <div>
        <label htmlFor="new-password" className="form-label">
          New password
        </label>
        <PasswordInput
          id="new-password"
          name="newPassword"
          autoComplete="new-password"
          minLength={10}
          maxLength={72}
          required
          className="form-input"
        />
        <p className="form-hint">
          At least 10 characters, including a letter and a number.
        </p>
      </div>

      <div>
        <label htmlFor="confirm-password" className="form-label">
          Confirm new password
        </label>
        <PasswordInput
          id="confirm-password"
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
        {pending ? 'Updating password…' : 'Update password'}
      </button>
    </form>
  )
}
