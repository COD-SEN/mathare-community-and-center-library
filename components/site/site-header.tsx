'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ChevronRight, Clock, Heart, Menu, Phone, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { primaryNav, site } from '@/lib/site'
import { Logo } from './logo'
import { ThemeSwitcher } from './theme-switcher'

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteHeader() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        toggleRef.current?.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [menuOpen])

  return (
    <header>
      <div className="bg-forest-deep text-cream">
        <div className="container flex min-h-9 items-center justify-between gap-3 py-1 text-xs max-[419px]:justify-center">
          <p className="hidden min-w-0 truncate font-medium tracking-[0.02em] text-cream/85 min-[420px]:block">
            {site.motto}
          </p>
          <div className="flex shrink-0 items-center gap-3 sm:gap-5">
            <ThemeSwitcher />
            <div className="hidden items-center gap-5 text-cream/75 sm:flex">
              <span className="inline-flex items-center gap-1.5">
                <Clock size={13} aria-hidden="true" />
                {site.hours.days}, {site.hours.time}
              </span>
              <a
                href={site.phoneHref}
                className="hidden items-center gap-1.5 transition-colors hover:text-terracotta lg:inline-flex"
              >
                <Phone size={13} aria-hidden="true" />
                {site.phone}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-50 border-b border-line bg-cream/95 backdrop-blur supports-[backdrop-filter]:bg-cream/90">
        <div className="container flex h-[68px] items-center justify-between gap-3">
          <Logo />

          <nav aria-label="Primary" className="hidden items-center gap-4 lg:flex xl:gap-5">
            {primaryNav.map((link) => {
              const active = isActivePath(pathname, link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn('nav-link', active && 'nav-link-active')}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/get-involved#donate"
              className="btn btn-primary btn-sm hidden sm:inline-flex"
            >
              <Heart size={15} aria-hidden="true" />
              Donate
            </Link>

            <button
              ref={toggleRef}
              type="button"
              className="grid size-11 place-items-center rounded-lg border border-line bg-white text-forest transition-colors hover:border-forest-mid lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? (
                <X size={22} aria-hidden="true" />
              ) : (
                <Menu size={22} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div
            id="mobile-navigation"
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-6.5rem)] overflow-y-auto border-b border-line bg-cream shadow-brand-menu lg:hidden"
          >
            <nav aria-label="Mobile" className="container py-2">
              <ul>
                {primaryNav.map((link) => {
                  const active = isActivePath(pathname, link.href)
                  return (
                    <li key={link.href} className="border-b border-line/80">
                      <Link
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex items-center justify-between py-3.5 text-[15px] font-medium transition-colors',
                          active ? 'font-semibold text-forest' : 'text-ink hover:text-forest-mid',
                        )}
                      >
                        {link.label}
                        <ChevronRight
                          size={16}
                          aria-hidden="true"
                          className={cn(active ? 'text-terracotta' : 'text-forest-mid/50')}
                        />
                      </Link>
                    </li>
                  )
                })}
              </ul>

              <div className="flex flex-col gap-4 py-5">
                <Link
                  href="/get-involved#donate"
                  onClick={() => setMenuOpen(false)}
                  className="btn btn-primary w-full"
                >
                  <Heart size={16} aria-hidden="true" />
                  Donate to the library
                </Link>
                <div className="flex flex-col gap-1.5 text-sm text-ink-soft">
                  <a href={site.phoneHref} className="inline-flex items-center gap-2 font-medium text-forest">
                    <Phone size={14} aria-hidden="true" />
                    {site.phone}
                  </a>
                  <p className="inline-flex items-start gap-2">
                    <Clock size={14} aria-hidden="true" className="mt-0.5" />
                    <span>
                      {site.hours.days}, {site.hours.time} · {site.hours.closed} closed
                    </span>
                  </p>
                </div>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
