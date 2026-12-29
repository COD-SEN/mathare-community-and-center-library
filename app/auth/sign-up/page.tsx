import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'
import { StudentRegisterForm } from '@/components/auth/student-register-form'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Student registration',
  description: 'Create your Mathare Community Centre Library student account.',
}

export default function SignUpPage() {
  if (!isSupabaseConfigured()) {
    return (
      <AuthShell>
        <p className="eyebrow auth-eyebrow">STUDENT HUB</p>
        <h1>Student accounts are not open yet</h1>
        <p className="auth-lede">
          Online registration is still being set up. To become a student member, please contact
          the library team and they will help you register.
        </p>
        <div className="auth-alert">
          Call <a href={site.phoneHref}>{site.phone}</a> or email{' '}
          <a href={`mailto:${site.email}`}>{site.email}</a>.
        </div>
        <div className="grid gap-3">
          <Link href="/student" className="btn btn-primary w-full">
            Back to Student Hub
          </Link>
          <Link href="/" className="btn btn-outline w-full">
            Visit the library website
          </Link>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <p className="eyebrow auth-eyebrow">JOIN THE LIBRARY</p>
      <h1>Create a student account</h1>
      <p className="auth-lede">
        Register with your email address. We will send you a confirmation link to activate your
        student account.
      </p>
      <StudentRegisterForm />
    </AuthShell>
  )
}
