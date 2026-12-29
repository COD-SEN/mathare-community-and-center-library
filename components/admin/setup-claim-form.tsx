'use client'

import { useActionState } from 'react'
import { CircleAlert, LoaderCircle, ShieldCheck } from 'lucide-react'
import { claimFirstAdmin } from '@/app/admin/setup/actions'
import { initialSetupState } from '@/lib/admin-types'

export function SetupClaimForm() {
  const [state, formAction, pending] = useActionState(claimFirstAdmin, initialSetupState)

  return (
    <form action={formAction} className="grid gap-4">
      {state.status === 'error' && state.message && (
        <p
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-cream p-4 text-sm leading-relaxed text-destructive"
        >
          <CircleAlert size={17} aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>{state.message}</span>
        </p>
      )}

      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? (
          <LoaderCircle size={17} className="spin" aria-hidden="true" />
        ) : (
          <ShieldCheck size={17} aria-hidden="true" />
        )}
        {pending ? 'Checking your account…' : 'Claim the first administrator seat'}
      </button>
    </form>
  )
}
