import type { Metadata } from 'next'
import Link from 'next/link'
import { CircleAlert } from 'lucide-react'
import { AuthShell } from '@/components/auth/auth-shell'
import { ResendConfirmationForm } from '@/components/auth/resend-confirmation-form'
import {
  classifyAuthErrorCode,
  classifyAuthErrorMessage,
  type ConfirmationErrorKind,
} from '@/lib/auth/paths'

export const metadata: Metadata = {
  title: 'Confirmation problem | Mathare Community Centre Library',
  description: 'Something went wrong while confirming your student email address.',
}

type ErrorCopy = {
  eyebrow: string
  title: string
  body: string
  note?: string
}

const COPY: Record<ConfirmationErrorKind, ErrorCopy> = {
  expired: {
    eyebrow: 'LINK NO LONGER ACTIVE',
    title: 'This link has expired',
    body: "Confirmation links can only be used once, and they expire after a short time. If you have already confirmed your email, just log in. Otherwise, request a fresh link below.",
    note: 'If your account was already confirmed, logging in will take you straight to your student dashboard.',
  },
  invalid: {
    eyebrow: 'LINK NOT RECOGNISED',
    title: "This link isn't valid",
    body: "Please make sure you opened the full link from your most recent confirmation email. If it still does not work, request a new link below.",
    note: 'If you registered on another device, open the link on the device you signed up with, or request a new link below.',
  },
  denied: {
    eyebrow: 'CONFIRMATION TURNED AWAY',
    title: 'We could not accept this confirmation',
    body: 'The link you opened was rejected before it could confirm your account. This usually means it was already used, or your email provider changed the link. Request a fresh link below.',
  },
  missing: {
    eyebrow: 'LINK INCOMPLETE',
    title: 'This link is missing its token',
    body: "The page you opened does not include a confirmation token, so we cannot tell which account it belongs to. Open the confirmation button in your most recent email, or request a new link below.",
  },
  unexpected: {
    eyebrow: 'SOMETHING WENT WRONG',
    title: "We couldn't confirm your email",
    body: 'Something went wrong while confirming your account. This is usually temporary. Try again in a moment, request a new link below, or log in if you have already confirmed.',
  },
}

const KNOWN_KINDS: ConfirmationErrorKind[] = ['expired', 'invalid', 'denied', 'missing', 'unexpected']

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function resolveKind(params: Record<string, string | string[] | undefined>): ConfirmationErrorKind {
  const code = first(params.code)
  if (code && (KNOWN_KINDS as string[]).includes(code)) return code as ConfirmationErrorKind

  const raw = first(params.error_code) ?? first(params.error) ?? code
  const fromCode = classifyAuthErrorCode(raw)
  if (fromCode !== 'unexpected') return fromCode

  return classifyAuthErrorMessage(first(params.error_description))
}

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const kind = resolveKind(params)
  const copy = COPY[kind]

  return (
    <AuthShell>
      <span className="auth-badge auth-badge-alert" aria-hidden="true">
        <CircleAlert size={22} />
      </span>
      <p className="eyebrow auth-eyebrow">{copy.eyebrow}</p>
      <h1>{copy.title}</h1>
      <p className="auth-lede">{copy.body}</p>
      {copy.note && (
        <p className="auth-alert auth-alert-info" role="note">
          {copy.note}
        </p>
      )}
      <ResendConfirmationForm idPrefix="error-resend" />
      <p className="auth-switch">
        <Link href="/auth/login">Go to student login</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/auth/sign-up">Create a new account</Link>
      </p>
    </AuthShell>
  )
}
