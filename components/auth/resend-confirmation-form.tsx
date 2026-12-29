'use client'

import { useActionState } from 'react'
import { LoaderCircle, Mail } from 'lucide-react'
import { resendConfirmation } from '@/app/auth/actions'
import { initialAuthFormState } from '@/lib/auth/state'

type ResendConfirmationFormProps = {
  defaultEmail?: string
  idPrefix?: string
  compact?: boolean
}

export function ResendConfirmationForm({
  defaultEmail = '',
  idPrefix = 'resend',
  compact = false,
}: ResendConfirmationFormProps) {
  const [state, formAction, pending] = useActionState(resendConfirmation, initialAuthFormState)
  const emailId = `${idPrefix}-email`

  return (
    <form action={formAction} className={compact ? 'auth-resend auth-resend-compact' : 'auth-resend'}>
      <label htmlFor={emailId} className="auth-resend-label">
        Need a new confirmation link?
      </label>
      <div className="auth-resend-row">
        <input
          id={emailId}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          defaultValue={defaultEmail}
          placeholder="you@example.com"
          aria-describedby={state.message ? `${idPrefix}-message` : undefined}
        />
        <button type="submit" className="button-red auth-resend-button" disabled={pending}>
          {pending ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <Mail size={16} aria-hidden="true" />}
          {pending ? 'Sending' : 'Resend link'}
        </button>
      </div>
      {state.message && (
        <p
          id={`${idPrefix}-message`}
          role={state.status === 'error' ? 'alert' : 'status'}
          className={state.status === 'error' ? 'field-error' : 'auth-resend-success'}
        >
          {state.message}
        </p>
      )}
    </form>
  )
}
