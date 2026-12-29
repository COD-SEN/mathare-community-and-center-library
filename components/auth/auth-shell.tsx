import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth-shell">
      <div className="student-topbar">
        <Link href="/" className="student-back">
          <ArrowLeft size={17} /> Back to the library
        </Link>
        <span className="student-brand">MATHARE COMMUNITY CENTRE LIBRARY</span>
      </div>

      <section className="auth-panel">
        <div className="auth-card">{children}</div>
      </section>

      <footer className="student-footer">
        <span>Knowledge. Opportunity. Transformation.</span>
        <Link href="/">Mathare Community Centre Library</Link>
      </footer>
    </main>
  )
}
