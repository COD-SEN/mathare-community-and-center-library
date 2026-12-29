import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth/auth-shell'
import { StudentRegisterForm } from '@/components/auth/student-register-form'

export const metadata: Metadata = {
  title: 'Student registration | Mathare Community Centre Library',
  description: 'Create your Mathare Community Centre Library student account.',
}

export default function SignUpPage() {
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
