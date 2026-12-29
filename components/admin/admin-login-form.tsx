'use client'

import { useActionState } from 'react'
import { KeyRound, LoaderCircle, LogIn } from 'lucide-react'
import { adminSignIn, type AdminLoginState } from '@/app/admin/login/actions'
import { PasswordInput } from '@/components/ui/password-input'
import { runClientAction } from '@/lib/action-client'

const initialState: AdminLoginState = { status: 'idle' }

async function signInAction(prev: AdminLoginState, formData: FormData): Promise<AdminLoginState> {
  return runClientAction(() => adminSignIn(prev, formData), {
    status: 'error',
    message: 'We could not reach the server. Check your connection and try again.',
  })
}

export function AdminLoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(signInAction, initialState)

  return (
    <form action={formAction} className="grid gap-4">
      <input type="hidden" name="next" value={next ?? ''} />

      {state.status === 'error' && (
        <p role="alert" className="auth-alert">
          {state.message}
        </p>
      )}

      <div>
        <label htmlFor="admin-username" className="form-label">
          Username
        </label>
        <input
          id="admin-username"
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          className="form-input"
          placeholder="admin"
        />
      </div>

      <div>
        <label htmlFor="admin-password" className="form-label">
          Password
        </label>
        <PasswordInput
          id="admin-password"
          name="password"
          autoComplete="current-password"
          required
          className="form-input"
          placeholder="Your password"
        />
      </div>

      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? (
          <LoaderCircle size={17} aria-hidden="true" className="animate-spin" />
        ) : (
          <LogIn size={17} aria-hidden="true" />
        )}
        {pending ? 'Signing in…' : 'Sign in to the dashboard'}
      </button>

      <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-soft">
        <KeyRound size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
        Access is limited to the library administrator account. Public administrator registration
        is not available.
      </p>
    </form>
  )
}
