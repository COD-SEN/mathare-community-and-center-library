'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Brush,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  Database,
  ExternalLink,
  FileText,
  FolderOpen,
  Gift,
  GraduationCap,
  Handshake,
  HeartHandshake,
  HelpCircle,
  Image,
  Images,
  Inbox,
  Info,
  KeyRound,
  Landmark,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  Presentation,
  Quote,
  ScrollText,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Tags,
  TrendingUp,
  UploadCloud,
  UserCog,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { adminSignOut } from '@/app/admin/login/actions'
import { markAllNotificationsRead, markNotificationRead } from '@/app/admin/(dashboard)/notifications-actions'
import type { NavGroup } from '@/lib/admin/nav'
import { cn } from '@/lib/utils'

const NAV_ICONS: Record<string, LucideIcon> = {
  '/admin': LayoutDashboard,
  '/admin/activity': Activity,
  '/admin/stories': BookOpen,
  '/admin/stories/new': PlusCircle,
  '/admin/submissions': Inbox,
  '/admin/stories/categories': Tags,
  '/admin/media': Image,
  '/admin/media/albums': Images,
  '/admin/media/upload': UploadCloud,
  '/admin/media/documents': FileText,
  '/admin/homepage/hero-slideshow': Presentation,
  '/admin/homepage/highlights': Sparkles,
  '/admin/homepage/featured': Star,
  '/admin/content/about': Info,
  '/admin/content/history': Landmark,
  '/admin/content/programmes': GraduationCap,
  '/admin/community/events': CalendarDays,
  '/admin/community/announcements': Megaphone,
  '/admin/community/testimonials': Quote,
  '/admin/community/faqs': HelpCircle,
  '/admin/engagement/enquiries': Mail,
  '/admin/engagement/volunteering': HeartHandshake,
  '/admin/engagement/donations': Gift,
  '/admin/engagement/partnerships': Handshake,
  '/admin/appearance/themes': Brush,
  '/admin/appearance/branding': FolderOpen,
  '/admin/appearance/navigation': Menu,
  '/admin/seo/metadata': Search,
  '/admin/seo/social': Share2,
  '/admin/analytics/visitors': Users,
  '/admin/analytics/popular': TrendingUp,
  '/admin/analytics/reports': BarChart3,
  '/admin/administration/accounts': UserCog,
  '/admin/administration/roles': ShieldCheck,
  '/admin/administration/notifications': Bell,
  '/admin/administration/activity-logs': ScrollText,
  '/admin/administration/backups': Database,
  '/admin/administration/settings': Settings,
  '/admin/change-password': KeyRound,
}

export type ShellNotification = {
  id: string
  title: string
  message: string | null
  link: string | null
  type: string
  is_read: boolean
  created_at: string
}

type AdminShellProps = {
  user: { name: string; email: string; roleLabel: string; initials: string }
  groups: NavGroup[]
  pendingSubmissions: number
  unreadNotifications: number
  notifications: ShellNotification[]
  children: React.ReactNode
}

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function AdminShell({
  user,
  groups,
  pendingSubmissions,
  unreadNotifications,
  notifications,
  children,
}: AdminShellProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem('mccl-admin-sidebar') === 'collapsed')
    } catch {
      // localStorage unavailable
    }
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  function toggleCollapsed() {
    setCollapsed((current) => {
      const nextValue = !current
      try {
        window.localStorage.setItem('mccl-admin-sidebar', nextValue ? 'collapsed' : 'open')
      } catch {
        // ignore
      }
      return nextValue
    })
  }

  // Resolve the current group + item for the breadcrumb.
  let crumbGroup = 'Dashboard'
  let crumbLabel = 'Overview'
  let bestLength = -1
  for (const group of groups) {
    for (const item of group.items) {
      const matches = isActive(pathname, item.href, item.exact)
      const length = item.href === '/admin' ? 0 : item.href.length
      if (matches && length > bestLength) {
        bestLength = length
        crumbGroup = group.label
        crumbLabel = item.label
      }
    }
  }
  if (pathname.startsWith('/admin/stories/') && !pathname.endsWith('/new') && !pathname.endsWith('/categories')) {
    crumbGroup = 'Stories'
    crumbLabel = 'Edit Story'
  }

  return (
    <div className="admin-shell">
      {mobileOpen && (
        <button
          type="button"
          className="admin-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className="admin-sidebar"
        data-collapsed={collapsed && !mobileOpen ? 'true' : 'false'}
        data-mobile-open={mobileOpen ? 'true' : 'false'}
        aria-label="Dashboard navigation"
      >
        <div className="admin-sidebar-brand">
          <Link href="/admin" className="flex min-w-0 items-center gap-3" aria-label="Dashboard home">
            <span className="admin-sidebar-mark" aria-hidden="true">
              MC
            </span>
            <span className="admin-sidebar-title">
              <span className="admin-sidebar-kicker">Library Admin</span>
              <span className="admin-sidebar-name">Mathare Community</span>
            </span>
          </Link>
        </div>

        <nav className="admin-nav" aria-label="Administrator sections">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="admin-nav-group-label">{group.label}</p>
              <ul className="admin-nav-list">
                {group.items.map((item) => {
                  const Icon = NAV_ICONS[item.href] ?? FileText
                  const active = isActive(pathname, item.href, item.exact)
                  const badge =
                    item.href === '/admin/submissions'
                      ? pendingSubmissions
                      : item.href === '/admin/administration/notifications'
                        ? unreadNotifications
                        : 0
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        title={item.label}
                        aria-current={active ? 'page' : undefined}
                        className="admin-nav-link"
                      >
                        <Icon size={17} aria-hidden="true" />
                        <span className="admin-nav-label">{item.label}</span>
                        {badge > 0 && (
                          <span className="admin-nav-count">
                            {badge}
                            <span className="sr-only"> pending</span>
                          </span>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <form action={adminSignOut}>
            <button type="submit" className="admin-collapse-btn w-full" title="Log out">
              <LogOut size={15} aria-hidden="true" />
              <span className="admin-sidebar-footer-text">Log out</span>
            </button>
          </form>
          <div className="hidden lg:block">
            <button
              type="button"
              onClick={toggleCollapsed}
              className="admin-collapse-btn w-full"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
            >
              {collapsed ? (
                <PanelLeftOpen size={15} aria-hidden="true" />
              ) : (
                <PanelLeftClose size={15} aria-hidden="true" />
              )}
              <span className="admin-sidebar-footer-text">
                {collapsed ? 'Expand' : 'Collapse sidebar'}
              </span>
            </button>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              className="admin-icon-btn admin-only-mobile"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={19} aria-hidden="true" />
            </button>
            <p className="admin-topbar-crumb">
              <span className="hidden sm:inline">{crumbGroup}</span>
              <span className="hidden sm:inline" aria-hidden="true">
                /
              </span>
              <strong>{crumbLabel}</strong>
            </p>
          </div>

          <div className="admin-topbar-actions">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-btn admin-btn-ghost admin-btn-sm hidden sm:inline-flex"
            >
              <ExternalLink size={14} aria-hidden="true" />
              View site
            </Link>

            <details className="admin-dropdown">
              <summary className="admin-icon-btn" aria-label="Notifications">
                <Bell size={18} aria-hidden="true" />
                {unreadNotifications > 0 && <span className="admin-icon-dot" aria-hidden="true" />}
              </summary>
              <div className="admin-dropdown-panel">
                <div className="flex items-center justify-between gap-2 border-b border-[var(--admin-border)] px-4 py-3">
                  <p className="text-sm font-bold text-[var(--admin-ink)]">
                    Notifications {unreadNotifications > 0 && `(${unreadNotifications})`}
                  </p>
                  {unreadNotifications > 0 && (
                    <form action={markAllNotificationsRead}>
                      <button type="submit" className="admin-link text-xs">
                        Mark all read
                      </button>
                    </form>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-[var(--admin-muted)]">
                    You are all caught up.
                  </p>
                ) : (
                  <ul className="max-h-80 divide-y divide-[var(--admin-border)] overflow-y-auto">
                    {notifications.map((notification) => (
                      <li key={notification.id} className="px-4 py-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-[var(--admin-ink)]">
                              {notification.title}
                            </p>
                            {notification.message && (
                              <p className="mt-0.5 text-xs leading-relaxed text-[var(--admin-muted)]">
                                {notification.message}
                              </p>
                            )}
                          </div>
                          {!notification.is_read && (
                            <span
                              className="mt-1.5 size-2 shrink-0 rounded-full bg-[var(--admin-danger)]"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <div className="mt-2 flex items-center gap-3">
                          {notification.link && (
                            <Link href={notification.link} className="admin-link text-xs">
                              Open
                            </Link>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="border-t border-[var(--admin-border)] px-4 py-2.5">
                  <Link
                    href="/admin/administration/notifications"
                    className="admin-link text-xs"
                  >
                    View all notifications
                  </Link>
                </div>
              </div>
            </details>

            <details className="admin-dropdown">
              <summary className="admin-profile-chip" aria-label="Account menu">
                <span className="admin-avatar" aria-hidden="true">
                  {user.initials}
                </span>
                <span className="hidden text-left leading-tight md:block">
                  <span className="block max-w-36 truncate text-[13px] font-semibold text-[var(--admin-ink)]">
                    {user.name}
                  </span>
                  <span className="block text-[11px] text-[var(--admin-muted)]">{user.roleLabel}</span>
                </span>
                <ChevronDown size={14} aria-hidden="true" className="text-[var(--admin-muted)]" />
              </summary>
              <div className="admin-dropdown-panel">
                <div className="border-b border-[var(--admin-border)] px-4 py-3">
                  <p className="text-sm font-semibold text-[var(--admin-ink)]">{user.name}</p>
                  <p className="mt-0.5 break-all text-xs text-[var(--admin-muted)]">{user.email}</p>
                  <span className="admin-badge mt-2" data-tone="green">
                    {user.roleLabel}
                  </span>
                </div>
                <div className="grid gap-1 p-2">
                  <Link
                    href="/admin/change-password"
                    className="admin-nav-link !text-[var(--admin-ink)] hover:!bg-[var(--admin-neutral-soft)]"
                  >
                    <KeyRound size={15} aria-hidden="true" className="!text-[var(--admin-muted)]" />
                    Change password
                  </Link>
                  <Link
                    href="/admin/administration/notifications"
                    className="admin-nav-link !text-[var(--admin-ink)] hover:!bg-[var(--admin-neutral-soft)]"
                  >
                    <Bell size={15} aria-hidden="true" className="!text-[var(--admin-muted)]" />
                    Notifications
                  </Link>
                  <Link
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-nav-link !text-[var(--admin-ink)] hover:!bg-[var(--admin-neutral-soft)]"
                  >
                    <ExternalLink size={15} aria-hidden="true" className="!text-[var(--admin-muted)]" />
                    View website
                  </Link>
                </div>
                <form action={adminSignOut} className="border-t border-[var(--admin-border)] p-2">
                  <button
                    type="submit"
                    className={cn(
                      'admin-nav-link w-full !text-[var(--admin-ink)] hover:!bg-[var(--admin-neutral-soft)]',
                    )}
                    style={{ cursor: 'pointer', border: 0, background: 'transparent' }}
                  >
                    <LogOut size={15} aria-hidden="true" className="!text-[var(--admin-muted)]" />
                    Log out
                  </button>
                </form>
              </div>
            </details>
          </div>
        </header>

        <main className="admin-content">{children}</main>
      </div>
    </div>
  )
}
