import Link from 'next/link'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { footerNav, fullAddress, site } from '@/lib/site'
import { Logo } from './logo'

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="on-dark relative overflow-hidden bg-forest-deep text-cream">
      <div className="shelf-lines pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="container relative grid gap-12 py-16 lg:grid-cols-[1.1fr_1.9fr] lg:gap-16">
        <div>
          <Logo variant="dark" />
          <p className="mt-6 max-w-sm font-serif text-xl font-bold italic leading-snug text-terracotta">
            {site.motto}
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/80">
            A community library in Mathare, Nairobi, operated by {site.operator}. Founded in{' '}
            {site.foundedYear}.
          </p>

          <address className="mt-7 flex flex-col gap-3 text-sm not-italic text-cream/80">
            <span className="flex items-start gap-2.5">
              <MapPin size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-terracotta" />
              <span>
                {fullAddress}
                <br />
                <span className="text-cream/80">Plus Code {site.address.plusCode}</span>
              </span>
            </span>
            <a
              href={site.phoneHref}
              className="inline-flex items-center gap-2.5 transition-colors hover:text-terracotta"
            >
              <Phone size={16} aria-hidden="true" className="shrink-0 text-terracotta" />
              {site.phone}
            </a>
            <a
              href={`mailto:${site.email}`}
              className="inline-flex items-center gap-2.5 break-all transition-colors hover:text-terracotta"
            >
              <Mail size={16} aria-hidden="true" className="shrink-0 text-terracotta" />
              {site.email}
            </a>
            <span className="flex items-start gap-2.5">
              <Clock size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-terracotta" />
              <span>
                {site.hours.days}, {site.hours.time}
                <br />
                <span className="text-cream/80">{site.hours.closed}: closed</span>
              </span>
            </span>
          </address>
        </div>

        <div className="grid gap-10 sm:grid-cols-3">
          {footerNav.map((group) => (
            <nav key={group.heading} aria-label={group.heading}>
              <h2 className="font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-cream/80">
                {group.heading}
              </h2>
              <ul className="mt-4 flex flex-col gap-2.5 text-sm">
                {group.links.map((link) => (
                  <li key={link.href}>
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
          </div>
        </div>
      </div>
    </footer>
  )
}
