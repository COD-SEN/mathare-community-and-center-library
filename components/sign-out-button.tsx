'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export function SignOutButton() {
  const router = useRouter()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function signOut() {
    setIsSigningOut(true)
    setError(null)
    try {
      const supabase = createClient()
      const { error: signOutError } = await supabase.auth.signOut()

      if (signOutError) {
        setError('We could not sign you out. Please try again.')
        setIsSigningOut(false)
        return
      }

      router.replace('/student')
      router.refresh()
    } catch {
      setError('We could not sign you out. Please try again.')
      setIsSigningOut(false)
    }
  }

  return (
    <div className="sign-out-wrap">
      <button className="sign-out-button" type="button" onClick={signOut} disabled={isSigningOut}>
        {isSigningOut ? 'Signing out…' : 'Sign out'}
      </button>
      {error && <span className="sign-out-error" role="alert">{error}</span>}
    </div>
  )
}
