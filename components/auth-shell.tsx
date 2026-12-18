import type { ReactNode } from 'react'
import Link from 'next/link'
import { BookOpen } from 'lucide-react'

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="auth-layout">
      <aside className="auth-story">
        <Link href="/" className="auth-brand" aria-label="Mathare Community Centre Library home">
          <span className="auth-brand-mark"><BookOpen aria-hidden="true" /></span>
          <span>MATHARE COMMUNITY<br />CENTRE LIBRARY</span>
        </Link>
        <div className="auth-story-copy">
          <p className="auth-kicker">KNOWLEDGE. OPPORTUNITY. TRANSFORMATION.</p>
          <h1>Every learner deserves a place to begin.</h1>
          <p>Find books, learning resources, programmes, and opportunities from your community library.</p>
        </div>
        <p className="auth-story-footer">A community space for Mathare, Nairobi.</p>
      </aside>
      <section className="auth-main" aria-label="Account access">
        {children}
      </section>
    </main>
  )
}
