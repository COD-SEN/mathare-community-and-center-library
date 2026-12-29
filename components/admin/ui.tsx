import Link from 'next/link'
import { ArrowRight, CircleAlert, CircleCheck, Inbox, type LucideIcon } from 'lucide-react'

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string
  title: string
  description?: string
  actions?: React.ReactNode
}) {
  return (
    <header className="admin-page-header">
      <div>
        {eyebrow && <p className="admin-page-eyebrow">{eyebrow}</p>}
        <h1 className="admin-page-title">{title}</h1>
        {description && <p className="admin-page-desc">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

export function Card({
  title,
  subtitle,
  actions,
  children,
  className = '',
  flush = false,
}: {
  title?: string
  subtitle?: string
  actions?: React.ReactNode
  children: React.ReactNode
  className?: string
  flush?: boolean
}) {
  return (
    <section className={`admin-card ${className}`}>
      {(title || actions) && (
        <div className="admin-card-head">
          <div>
            {title && <h2 className="admin-card-title">{title}</h2>}
            {subtitle && <p className="admin-card-sub">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={flush ? '' : 'admin-card-pad'}>{children}</div>
    </section>
  )
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'green',
  href,
}: {
  label: string
  value: number | string
  hint?: string
  icon: LucideIcon
  tone?: 'green' | 'red' | 'amber'
  href?: string
}) {
  const body = (
    <>
      <div className="admin-stat-top">
        <p className="admin-stat-label">{label}</p>
        <span className="admin-stat-icon" data-tone={tone}>
          <Icon size={17} aria-hidden="true" />
        </span>
      </div>
      <p className="admin-stat-value">{value}</p>
      {hint && <p className="admin-stat-hint">{hint}</p>}
    </>
  )

  if (href) {
    return (
      <Link href={href} className="admin-stat">
        {body}
      </Link>
    )
  }
  return <div className="admin-stat">{body}</div>
}

const badgeTones: Record<string, string> = {
  published: 'green',
  approved: 'green',
  active: 'green',
  resolved: 'green',
  completed: 'green',
  green: 'green',
  pending: 'amber',
  draft: 'amber',
  new: 'amber',
  amber: 'amber',
  rejected: 'red',
  suspended: 'red',
  cancelled: 'red',
  denied: 'red',
  red: 'red',
  archived: 'gray',
  gray: 'gray',
}

export function Badge({ tone, children }: { tone?: string; children: React.ReactNode }) {
  const resolved = tone ?? badgeTones[String(children).toLowerCase()] ?? 'gray'
  return (
    <span className="admin-badge" data-tone={resolved === 'gray' ? undefined : resolved}>
      {children}
    </span>
  )
}

export function Flash({ tone = 'success', children }: { tone?: 'success' | 'error'; children: React.ReactNode }) {
  return (
    <p className="admin-flash" data-tone={tone} role={tone === 'error' ? 'alert' : 'status'}>
      {tone === 'error' ? (
        <CircleAlert size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
      ) : (
        <CircleCheck size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
      )}
      <span>{children}</span>
    </p>
  )
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  children,
  action,
}: {
  icon?: LucideIcon
  title: string
  children?: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <div className="admin-empty">
      <Icon size={30} aria-hidden="true" />
      <p className="admin-empty-title">{title}</p>
      {children && <p className="max-w-md text-sm leading-relaxed">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="admin-link inline-flex items-center gap-1 text-[13px]">
      {children}
      <ArrowRight size={14} aria-hidden="true" />
    </Link>
  )
}

export function formatDateTime(value: unknown): string {
  if (!value) return '—'
  const date = new Date(String(value))
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDay(value: unknown): string {
  if (!value) return '—'
  const date = new Date(String(value))
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function statusLabel(value: string): string {
  return value
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}
