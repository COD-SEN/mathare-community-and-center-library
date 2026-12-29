'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const links = [
  { href: '/admin', label: 'Overview', exact: true },
  { href: '/admin/stories', label: 'Stories' },
  { href: '/admin/submissions', label: 'Submissions' },
] as const

export function AdminNav({ pendingSubmissions = 0 }: { pendingSubmissions?: number }) {
  const pathname = usePathname()

  return (
    <nav aria-label="Administrator" className="flex items-center gap-1 overflow-x-auto">
      {links.map((link) => {
        const active =
          'exact' in link && link.exact
            ? pathname === link.href
            : pathname === link.href || pathname.startsWith(`${link.href}/`)

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
              active
                ? 'bg-cream text-forest-deep'
                : 'text-cream/85 hover:bg-cream/10 hover:text-cream',
            )}
          >
            {link.label}
            {link.href === '/admin/submissions' && pendingSubmissions > 0 && (
              <span className="inline-flex min-w-5 justify-center rounded-full bg-terracotta px-1.5 py-0.5 text-[11px] font-bold leading-none text-accent-foreground">
                {pendingSubmissions}
                <span className="sr-only"> pending</span>
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}
