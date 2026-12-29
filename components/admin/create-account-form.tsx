'use client'

import { useActionState } from 'react'
import { LoaderCircle, UserPlus } from 'lucide-react'
import {
  createAdminAccountAction,
  type AccountFormState,
} from '@/app/admin/(dashboard)/actions/administration'
import { PasswordInput } from '@/components/ui/password-input'

const initialState: AccountFormState = { status: 'idle' }

export function CreateAccountForm({ roleOptions }: { roleOptions: { value: string; label: string }[] }) {
  const [state, formAction, pending] = useActionState(createAdminAccountAction, initialState)

  return (
    <form action={formAction} className="grid gap-4">
      {state.status !== 'idle' && state.message && (
        <p className="admin-flash" data-tone={state.status === 'error' ? 'error' : 'success'} role="status">
          {state.message}
        </p>
      )}

      <div className="admin-field-grid">
        <div>
          <label htmlFor="account-name" className="admin-label">
            Full name <span aria-hidden="true">*</span>
          </label>
          <input id="account-name" name="fullName" type="text" required maxLength={120} className="admin-input" />
        </div>
        <div>
          <label htmlFor="account-username" className="admin-label">
            Username <span aria-hidden="true">*</span>
          </label>
          <input
            id="account-username"
            name="username"
            type="text"
            required
            minLength={3}
            maxLength={40}
            pattern="[A-Za-z0-9._\-]+"
            autoCapitalize="none"
            spellCheck={false}
            className="admin-input"
            placeholder="e.g. jane.wanjiku"
          />
        </div>
        <div>
          <label htmlFor="account-email" className="admin-label">
            Email address <span aria-hidden="true">*</span>
          </label>
          <input id="account-email" name="email" type="email" required maxLength={254} className="admin-input" />
        </div>
        <div>
          <label htmlFor="account-role" className="admin-label">
            Role <span aria-hidden="true">*</span>
          </label>
          <select id="account-role" name="role" required className="admin-select" defaultValue="editor">
            {roleOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="admin-field-span">
          <label htmlFor="account-password" className="admin-label">
            Temporary password <span aria-hidden="true">*</span>
          </label>
          <PasswordInput
            id="account-password"
            name="password"
            required
            minLength={10}
            maxLength={72}
            className="admin-input"
            autoComplete="off"
          />
          <p className="admin-hint">
            At least 10 characters with a letter and a number. The new account must change this
            password at first sign-in. Share it privately, never in a public channel.
          </p>
        </div>
      </div>

      <div>
        <button type="submit" className="admin-btn admin-btn-primary" disabled={pending}>
          {pending ? (
            <LoaderCircle size={16} aria-hidden="true" className="animate-spin" />
          ) : (
            <UserPlus size={16} aria-hidden="true" />
          )}
          {pending ? 'Creating account…' : 'Create account'}
        </button>
      </div>
    </form>
  )
}
