'use client'

import { useActionState } from 'react'
import { KeyRound, LoaderCircle, LogIn } from 'lucide-react'
import { adminSignIn, type AdminLoginState } from '@/app/admin/login/actions'

const initialState: AdminLoginState = { status: 'idle' }

export function AdminLoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(adminSignIn, initialState)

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
        <input
          id="admin-password"
          name="password"
          type="password"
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
        Administrator accounts are created by the library team. New accounts must change their
        password at first sign-in, and public registration is not available.
      </p>
    </form>
  )
}
