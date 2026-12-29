import Link from 'next/link'
import type { ReactNode } from 'react'
import { Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react'
import { footerNav, fullAddress, site } from '@/lib/site'
import type { BrandingContent } from '@/lib/cms/defaults'
import { Logo } from './logo'

export type FooterGroup = {
  heading: string
  links: { href: string; label: string }[]
}

type FooterLink = { href: string; label: string }

const quickLinkTargets: FooterLink[] = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/history', label: 'Our History' },
  { href: '/stories', label: 'Our Stories' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/contact', label: 'Contact Us' },
]

const exploreOrder = [
  '/news',
  '/programmes',
  '/library',
  '/impact',
  '/partners',
  '/get-involved',
  '/stories/share',
  '/student',
  '/get-involved#donate',
  '/get-involved#volunteer',
  '/get-involved#partner',
  '/get-involved#books',
]

function canonicalHref(href: string) {
  const [path, hash] = href.split('#')
  const cleanPath = path.replace(/\/+$/, '') || '/'
  return hash ? `${cleanPath}#${hash}` : cleanPath
}

function linkKey(link: FooterLink) {
  return `${link.href}::${link.label}`
}

const footerLinkClass =
  'inline-block py-1 text-sm leading-snug text-cream/85 transition-colors hover:text-terracotta'

function FooterHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2
      id={id}
      className="flex items-center gap-2 font-sans text-[11px] font-bold uppercase leading-none tracking-[0.18em] text-cream"
    >
      <span aria-hidden="true" className="h-0.5 w-4 shrink-0 bg-terracotta" />
      {children}
    </h2>
  )
}

function FooterLinkList({
  links,
  className,
}: {
  links: FooterLink[]
  className?: string
}) {
  return (
    <ul className={`mt-2.5 grid gap-y-0.5 text-sm ${className ?? ''}`}>
      {links.map((link) => (
        <li key={linkKey(link)} className="min-w-0">
          <Link href={link.href} className={footerLinkClass}>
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
  const hours = (branding?.hours || `${site.hours.days}, ${site.hours.time}`).replace(
    /(\d{1,2}:\d{2})\s+(AM|PM)/gi,
    '$1\u00a0$2',
  )
  const navGroups: FooterGroup[] =
    groups && groups.length > 0
      ? groups
      : footerNav.map((group) => ({
          heading: group.heading,
          links: group.links.map((link) => ({ href: link.href, label: link.label })),
        }))

  const allLinks = navGroups.flatMap((group) => group.links)
  const usedKeys = new Set<string>()

  const quickLinks = quickLinkTargets.map((target) => {
    const match = allLinks.find(
      (link) =>
        !usedKeys.has(linkKey(link)) &&
        canonicalHref(link.href).split('#')[0] === target.href,
    )
    if (!match) return target
    usedKeys.add(linkKey(match))
    return match
  })

  const remainingLinks = allLinks.filter((link) => {
    const key = linkKey(link)
    if (usedKeys.has(key)) return false
    usedKeys.add(key)
    return true
  })

  const exploreLinks = [
    ...exploreOrder.flatMap((href) =>
      remainingLinks.filter((link) => canonicalHref(link.href) === href),
    ),
    ...remainingLinks.filter((link) => !exploreOrder.includes(canonicalHref(link.href))),
  ]

  return (
    <footer className="on-dark relative overflow-hidden bg-forest-deep text-cream">
      <div className="shelf-lines pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="container relative py-8 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 sm:gap-y-8 lg:grid-cols-[1.1fr_0.7fr_1.1fr_minmax(15.75rem,1fr)] lg:gap-y-0">
          <div className="min-w-0 sm:col-span-2 lg:col-span-1">
            <Logo variant="dark" />
            <p className="mt-3 max-w-sm font-serif text-base font-bold italic leading-snug text-terracotta sm:text-lg">
              {motto}
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-cream/80">{about}</p>
            <address className="mt-3.5 flex items-start gap-2.5 text-sm not-italic leading-relaxed text-cream/80">
              <MapPin size={16} aria-hidden="true" className="mt-1 shrink-0 text-terracotta" />
              <span>
                {address}
                <br />
                <span className="text-cream/70">Plus Code {site.address.plusCode}</span>
              </span>
            </address>
          </div>

          <nav aria-labelledby="footer-quick-links" className="min-w-0">
            <FooterHeading id="footer-quick-links">Quick Links</FooterHeading>
            <FooterLinkList
              links={quickLinks}
              className="grid-cols-2 gap-x-4 lg:grid-cols-1"
            />
          </nav>

          <nav aria-labelledby="footer-explore" className="min-w-0">
            <FooterHeading id="footer-explore">Explore</FooterHeading>
            <FooterLinkList
              links={exploreLinks}
              className="grid-cols-2 gap-x-3"
            />
          </nav>

          <section
            aria-labelledby="footer-contact"
            className="min-w-0 sm:col-span-2 lg:col-span-1"
          >
            <FooterHeading id="footer-contact">Contact</FooterHeading>
            <ul className="mt-2.5 flex flex-col gap-1 text-sm text-cream/85 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-1 lg:flex-col lg:flex-nowrap lg:gap-1">
              <li>
                <a
                  href={phoneHref}
                  className="inline-flex items-start gap-2.5 py-1 leading-snug transition-colors hover:text-terracotta"
                >
                  <Phone size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-terracotta" />
                  <span>{phone}</span>
                </a>
              </li>
              <li className="min-w-0">
                <a
                  href={`mailto:${email}`}
                  className="flex max-w-full items-start gap-2.5 py-1 leading-snug transition-colors hover:text-terracotta"
                >
                  <Mail size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-terracotta" />
                  <span className="min-w-0 break-words">{email}</span>
                </a>
              </li>
              <li>
                <span className="inline-flex items-start gap-2.5 py-1 leading-snug">
                  <Clock size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-terracotta" />
                  <span className="text-pretty">{hours}</span>
                </span>
              </li>
            </ul>
          </section>
        </div>
      </div>

      <div className="relative border-t border-line-dark">
        <div className="container flex justify-center py-6 sm:py-7">
          <Link
            href="/admin/login"
            title="Administrator login"
            className="group inline-flex flex-col items-center gap-2.5 rounded-2xl px-8 py-2.5 text-center text-cream transition-colors hover:bg-cream/[0.06]"
          >
            <span className="grid size-[70px] place-items-center rounded-full border border-cream/15 bg-cream/[0.04] transition-colors group-hover:border-terracotta/70 group-hover:bg-cream/[0.09]">
              <ShieldCheck
                size={36}
                strokeWidth={1.75}
                aria-hidden="true"
                className="text-terracotta"
              />
            </span>
            <span className="font-sans text-base font-semibold tracking-[0.02em] transition-colors group-hover:text-terracotta">
              Library Admin
            </span>
          </Link>
        </div>
      </div>

      <div className="relative border-t border-line-dark">
        <div className="container flex flex-col items-center gap-2 pb-[calc(5rem+env(safe-area-inset-bottom))] pt-4 text-center text-xs text-cream/75 sm:py-5">
          <p>
            © {year} {site.name}. Operated by {site.operator}.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
            <Link href="/privacy" className="inline-block py-0.5 transition-colors hover:text-terracotta">
              Privacy Policy
            </Link>
            <Link href="/terms" className="inline-block py-0.5 transition-colors hover:text-terracotta">
              Terms of Use
            </Link>
            <Link href="/resources" className="inline-block py-0.5 transition-colors hover:text-terracotta">
              Resources
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
