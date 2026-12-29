import Link from 'next/link'
import { ArrowRight, HeartHandshake } from 'lucide-react'

type CtaBandProps = {
  eyebrow?: string
  title?: string
  body?: string
  primary?: { href: string; label: string }
  secondary?: { href: string; label: string }
}

export function CtaBand({
  eyebrow = 'Get involved',
  title = 'Help open another door of opportunity.',
  body = 'Support the library through volunteering, book donations, mentorship, partnerships or sharing your skills.',
  primary = { href: '/get-involved#donate', label: 'Donate to the library' },
  secondary = { href: '/get-involved', label: 'Explore ways to help' },
}: CtaBandProps) {
  return (
    <section className="container py-16 sm:py-20">
      <div className="on-dark relative isolate overflow-hidden rounded-2xl bg-forest-deep px-6 py-10 text-cream sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-12 lg:px-14 lg:py-14">
        <div className="shelf-lines pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="max-w-2xl">
          <p className="eyebrow eyebrow-on-dark">{eyebrow}</p>
          <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-cream sm:text-4xl">
            {title}
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-cream/80 sm:text-base">{body}</p>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0 lg:flex-col xl:flex-row">
          <Link href={primary.href} className="btn btn-primary">
            <HeartHandshake size={17} aria-hidden="true" />
            {primary.label}
          </Link>
          <Link href={secondary.href} className="btn btn-outline-cream">
            {secondary.label}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
