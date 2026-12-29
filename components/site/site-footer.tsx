import Link from 'next/link'
import { Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react'
import { footerNav, fullAddress, site } from '@/lib/site'
import type { BrandingContent } from '@/lib/cms/defaults'
import { Logo } from './logo'

export type FooterGroup = {
  heading: string
  links: { href: string; label: string }[]
}

export function SiteFooter({
  branding,
  groups,
}: {
  branding?: BrandingContent
  groups?: FooterGroup[]
} = {}) {
  const year = new Date().getFullYear()
  const motto = branding?.motto || site.motto
  const about =
    branding?.footer_about ||
    `A community library in Mathare, Nairobi, operated by ${site.operator}. Founded in ${site.foundedYear}.`
  const email = branding?.contact_email || site.email
  const phone = branding?.contact_phone || site.phone
  const phoneHref = `tel:${phone.replace(/[^+\d]/g, '')}`
  const address = branding?.address || fullAddress
  const hours = branding?.hours || `${site.hours.days}, ${site.hours.time}`
  const navGroups: FooterGroup[] =
    groups && groups.length > 0
      ? groups
      : footerNav.map((group) => ({
          heading: group.heading,
          links: group.links.map((link) => ({ href: link.href, label: link.label })),
        }))

  return (
    <footer className="on-dark relative overflow-hidden bg-forest-deep text-cream">
      <div className="shelf-lines pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="container relative grid gap-12 py-16 lg:grid-cols-[1.1fr_1.9fr] lg:gap-16">
        <div>
          <Logo variant="dark" />
          <p className="mt-6 max-w-sm font-serif text-xl font-bold italic leading-snug text-terracotta">
            {motto}
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/80">{about}</p>

          <address className="mt-7 flex flex-col gap-3 text-sm not-italic text-cream/80">
            <span className="flex items-start gap-2.5">
              <MapPin size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-terracotta" />
              <span>
                {address}
                <br />
                <span className="text-cream/80">Plus Code {site.address.plusCode}</span>
              </span>
            </span>
            <a
              href={phoneHref}
              className="inline-flex items-center gap-2.5 transition-colors hover:text-terracotta"
            >
              <Phone size={16} aria-hidden="true" className="shrink-0 text-terracotta" />
              {phone}
            </a>
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-2.5 break-all transition-colors hover:text-terracotta"
            >
              <Mail size={16} aria-hidden="true" className="shrink-0 text-terracotta" />
              {email}
            </a>
            <span className="flex items-start gap-2.5">
              <Clock size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-terracotta" />
              <span>{hours}</span>
            </span>
          </address>
        </div>

        <div className="grid gap-10 sm:grid-cols-3">
          {navGroups.map((group) => (
            <nav key={group.heading} aria-label={group.heading}>
              <h2 className="font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-cream/80">
                {group.heading}
              </h2>
              <ul className="mt-4 flex flex-col gap-2.5 text-sm">
                {group.links.map((link) => (
                  <li key={`${group.heading}-${link.href}-${link.label}`}>
                    <Link
                      href={link.href}
                      className="text-cream/85 transition-colors hover:text-terracotta"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="relative border-t border-line-dark">
        <div className="container flex flex-col gap-3 py-5 text-xs text-cream/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.name}. Operated by {site.operator}.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/privacy" className="transition-colors hover:text-terracotta">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-terracotta">
              Terms of Use
            </Link>
            <Link
              href="/resources"
              className="transition-colors hover:text-terracotta"
            >
              Resources
            </Link>
            <Link
              href="/admin/login"
              aria-label="Administrator Login"
              title="Administrator Login"
              className="inline-flex items-center gap-1.5 text-cream/60 transition-colors hover:text-terracotta"
            >
              <ShieldCheck size={15} aria-hidden="true" />
              <span className="sr-only">Administrator Login</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
