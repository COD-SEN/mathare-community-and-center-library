'use client'

import { useActionState } from 'react'
import { CheckCircle2, LoaderCircle, Mail } from 'lucide-react'
import {
  requestAdminPasswordReset,
  type ResetRequestState,
} from '@/app/admin/reset-password/actions'

const initialState: ResetRequestState = { status: 'idle' }

export function ResetPasswordRequestForm() {
  const [state, formAction, pending] = useActionState(requestAdminPasswordReset, initialState)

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
        <label htmlFor="reset-identifier" className="form-label">
          Username or email address
        </label>
        <input
          id="reset-identifier"
          name="identifier"
          type="text"
          autoCapitalize="none"
          autoComplete="username"
          spellCheck={false}
          maxLength={254}
          required
          className="form-input"
          placeholder="admin or admin@matharelibrary.org"
        />
      </div>

      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? (
          <LoaderCircle size={17} aria-hidden="true" className="animate-spin" />
        ) : (
          <Mail size={17} aria-hidden="true" />
        )}
        {pending ? 'Sending reset link…' : 'Send reset link'}
      </button>
    </form>
  )
}
