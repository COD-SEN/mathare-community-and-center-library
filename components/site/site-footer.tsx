import Link from 'next/link'
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldCheck,
} from 'lucide-react'
import { footerNav, fullAddress, site } from '@/lib/site'
import type { BrandingContent } from '@/lib/cms/defaults'
import { cn } from '@/lib/utils'
import { Logo } from './logo'

export type FooterGroup = {
  heading: string
  links: { href: string; label: string }[]
}

const quickLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/history', label: 'Our History' },
  { href: '/stories', label: 'Our Stories' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/contact', label: 'Contact Us' },
] as const

const quickLinkHrefs = new Set<string>(quickLinks.map((link) => link.href))

const linkClass =
  'inline-flex min-h-7 items-center py-0.5 text-sm leading-snug text-cream/80 transition-colors hover:text-terracotta'

const contactRowClass =
  'flex min-h-7 items-start gap-2.5 py-0.5 text-sm leading-relaxed text-cream/80'

const contactLinkClass = cn(contactRowClass, 'transition-colors hover:text-terracotta')

const iconButtonClass =
  'grid size-9 place-items-center rounded-full border border-cream/15 bg-cream/5 text-cream/85 transition-colors hover:border-terracotta hover:bg-cream/10 hover:text-terracotta'

function FooterHeading({
  id,
  children,
}: {
  id?: string
  children: React.ReactNode
}) {
  return (
    <h2 id={id} className="eyebrow eyebrow-on-dark">
      {children}
    </h2>
  )
}

function FooterLinkList({
  links,
}: {
  links: { href: string; label: string }[]
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 lg:gap-x-4">
      {links.map((link) => (
        <li key={`${link.href}-${link.label}`} className="min-w-0">
          <Link href={link.href} className={linkClass}>
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  )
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

  // Quick Links owns these destinations; drop repeated links from the CMS-driven groups.
  const exploreGroups = navGroups
    .map((group) => ({
      heading: group.heading,
      links: group.links.filter((link) => !quickLinkHrefs.has(link.href)),
    }))
    .filter((group) => group.links.length > 0)

  return (
    <footer className="on-dark relative overflow-hidden bg-forest-deep text-cream">
      <div className="shelf-lines pointer-events-none absolute inset-0" aria-hidden="true" />

      <div
        className={cn(
          'container relative grid gap-x-6 gap-y-5 py-6 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-8 sm:py-9 md:grid-cols-3 lg:gap-x-10 lg:gap-y-8 lg:py-11',
          exploreGroups.length > 0
            ? 'lg:grid-cols-[1.3fr_1fr_1.15fr_1.2fr]'
            : 'lg:grid-cols-[1.5fr_1fr_1.3fr]',
        )}
      >
        <div className="min-w-0 sm:col-span-2 md:col-span-3 lg:col-span-1">
          <Logo variant="dark" />
          <p className="mt-2.5 max-w-md font-serif text-lg font-bold italic leading-snug text-terracotta sm:mt-3">
            {motto}
          </p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-cream/75 sm:mt-2.5">{about}</p>
          <p className="mt-2.5 flex max-w-md items-start gap-2.5 text-sm leading-relaxed text-cream/75 sm:mt-3">
            <MapPin size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-terracotta" />
            <span>
              {address}
              <span className="text-cream/60"> · Plus Code {site.address.plusCode}</span>
            </span>
          </p>
        </div>

        <nav aria-labelledby="footer-quick-links-heading" className="min-w-0">
          <FooterHeading id="footer-quick-links-heading">Quick Links</FooterHeading>
          <ul className="mt-2 flex flex-wrap gap-x-5">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {exploreGroups.length > 0 && (
          <nav aria-labelledby="footer-explore-heading" className="min-w-0">
            <FooterHeading id="footer-explore-heading">Explore</FooterHeading>
            <div className="mt-2 flex flex-col gap-2">
              {exploreGroups.map((group, index) => {
                const isColumnHeading =
                  index === 0 && group.heading.trim().toLowerCase() === 'explore'
                return (
                  <div key={`${group.heading}-${index}`}>
                    {!isColumnHeading && (
                      <h3 className="py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream/60">
                        {group.heading}
                      </h3>
                    )}
                    <FooterLinkList links={group.links} />
                  </div>
                )
              })}
            </div>
          </nav>
        )}

        <section
          aria-labelledby="footer-contact-heading"
          className="min-w-0 sm:col-span-2 md:col-span-1"
        >
          <FooterHeading id="footer-contact-heading">Contact &amp; Socials</FooterHeading>
          <ul className="mt-2 grid grid-cols-1 gap-x-5 sm:grid-cols-2 md:grid-cols-1">
            <li className="min-w-0">
              <a href={phoneHref} className={contactLinkClass}>
                <Phone
                  size={16}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-terracotta"
                />
                <span>{phone}</span>
              </a>
            </li>
            <li className="min-w-0">
              <a href={`mailto:${email}`} className={contactLinkClass}>
                <Mail
                  size={16}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-terracotta"
                />
                <span className="min-w-0 [overflow-wrap:anywhere]">{email}</span>
              </a>
            </li>
            <li className="min-w-0">
              <span className={contactRowClass}>
                <Clock
                  size={16}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-terracotta"
                />
                <span>{hours}</span>
              </span>
            </li>
          </ul>

          <div
            className="mt-3 flex items-center gap-2.5"
            role="group"
            aria-label="Contact channels"
          >
            <a
              href={`mailto:${email}`}
              aria-label={`Email ${site.shortName}`}
              title="Email us"
              className={iconButtonClass}
            >
              <Mail size={16} aria-hidden="true" />
            </a>
            <a
              href={phoneHref}
              aria-label={`Call ${site.shortName}`}
              title="Call us"
              className={iconButtonClass}
            >
              <Phone size={16} aria-hidden="true" />
            </a>
            <a
              href={site.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Get directions on Google Maps"
              title="Get directions"
              className={iconButtonClass}
            >
              <Navigation size={16} aria-hidden="true" />
            </a>
            <Link
              href="/contact"
              aria-label="Send the library a message"
              title="Contact form"
              className={iconButtonClass}
            >
              <MessageCircle size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>

      <div className="relative border-t border-line-dark bg-forest/35">
        <div className="container flex justify-center py-4 sm:py-6">
          <Link
            href="/admin/login"
            title="Library Admin sign in"
            className="group inline-flex flex-col items-center gap-2 rounded-2xl px-7 py-2 text-center text-cream transition-colors hover:bg-cream/5"
          >
            <span className="grid size-16 place-items-center rounded-full border border-cream/15 bg-cream/5 transition duration-200 group-hover:-translate-y-0.5 group-hover:border-terracotta/60 group-hover:bg-cream/10 group-hover:text-terracotta sm:size-[4.5rem]">
              <ShieldCheck
                className="size-9 sm:size-10"
                strokeWidth={1.7}
                aria-hidden="true"
              />
            </span>
            <span className="font-sans text-base font-semibold tracking-[0.01em] transition-colors group-hover:text-terracotta sm:text-lg">
              Library Admin
              <span className="sr-only"> sign in</span>
            </span>
          </Link>
        </div>
      </div>

      <div className="relative border-t border-line-dark">
        <div className="container flex flex-col items-center gap-2 py-4 text-center text-xs leading-relaxed text-cream/70 sm:flex-row sm:justify-between sm:gap-4 sm:py-5 sm:text-left">
          <p className="text-pretty">
            © {year} {site.name}. Operated by {site.operator}.
          </p>
          <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
            <Link href="/privacy" className="transition-colors hover:text-terracotta">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-terracotta">
              Terms of Use
            </Link>
            <Link href="/resources" className="transition-colors hover:text-terracotta">
              Resources
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
