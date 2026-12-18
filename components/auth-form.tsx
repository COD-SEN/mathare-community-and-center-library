'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { AuthShell } from '@/components/auth-shell'

type AuthMode = 'login' | 'sign-up'

function getAuthErrorMessage(error: unknown, mode: AuthMode) {
  const { code, status } = (error ?? {}) as { code?: string; status?: number }

  if (status === 429 || code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit') {
    return 'Too many attempts. Please wait a moment before trying again.'
  }

  if (mode === 'login') {
    if (code === 'email_not_confirmed') {
      return 'Please confirm your email address using the link in your inbox.'
    }
    if (code === 'invalid_credentials') {
      return 'Invalid email or password.'
    }
    return 'We could not sign you in right now. Please try again.'
  }

  if (code === 'weak_password') {
    return 'Choose a stronger password and try again.'
  }
  if (code === 'email_address_invalid') {
    return 'Please enter a valid email address.'
  }
  if (code === 'email_address_not_authorized') {
    return 'Confirmation email could not be sent to that address. Try another email or contact the library team.'
  }
  return 'We could not complete sign-up. If you already have an account, sign in; otherwise try again.'
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const isSignUp = mode === 'sign-up'
  const router = useRouter()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (isSignUp && password !== repeatPassword) {
      setError('The passwords do not match.')
      return
    }

    setIsSubmitting(true)
    const supabase = createClient()

    try {
      if (isSignUp) {
        const { error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo:
              process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
              `${window.location.origin}/auth/callback`,
            data: { full_name: fullName.trim() },
          },
        })

        if (signUpError) {
          setError(getAuthErrorMessage(signUpError, mode))
          return
        }

        router.replace('/auth/sign-up-success')
        return
      }

      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (loginError) {
        setError(getAuthErrorMessage(loginError, mode))
        return
      }

      router.replace('/student/portal')
      router.refresh()
    } catch {
      setError('We could not complete that request. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell>
      <div className="auth-card">
        <Link href="/student" className="auth-back-link">Back to the student hub</Link>
        <p className="auth-eyebrow">{isSignUp ? 'JOIN THE LIBRARY' : 'WELCOME BACK'}</p>
        <h2 id="auth-title">{isSignUp ? 'Create your student account' : 'Sign in to your account'}</h2>
        <p className="auth-description">
          {isSignUp
            ? 'Create an account to access published learning materials and library opportunities.'
            : 'Use your email and password to open your student library space.'}
        </p>

        <form className="auth-form" onSubmit={handleSubmit} aria-labelledby="auth-title">
          {isSignUp && (
            <div className="auth-field">
              <label htmlFor="full-name">Full name</label>
              <input
                id="full-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                minLength={2}
                maxLength={120}
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
              />
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              required
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          {isSignUp && (
            <div className="auth-field">
              <label htmlFor="repeat-password">Confirm password</label>
              <input
                id="repeat-password"
                name="repeat-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
                value={repeatPassword}
                onChange={(event) => setRepeatPassword(event.target.value)}
              />
            </div>
          )}

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? isSignUp ? 'Creating account…' : 'Signing in…'
              : isSignUp ? 'Create student account' : 'Sign in'}
          </button>
        </form>

        <p className="auth-switch">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <Link href={isSignUp ? '/auth/login' : '/auth/sign-up'}>
            {isSignUp ? 'Sign in' : 'Create one'}
          </Link>
        </p>
        {isSignUp && <p className="auth-small-print">Your account starts with student access. Only authorized library staff can change account roles.</p>}
      </div>
    </AuthShell>
  )
}
