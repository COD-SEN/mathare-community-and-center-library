import Link from 'next/link'
import { ArrowRight, Mail, Phone } from 'lucide-react'
import { PageHero } from './page-hero'
import { site } from '@/lib/site'

type LegalShellProps = {
  title: string
  description: string
  lastUpdated: string
  children: React.ReactNode
}

export function LegalShell({ title, description, lastUpdated, children }: LegalShellProps) {
  return (
    <main>
      <PageHero
        eyebrow="Legal"
        title={title}
        lede={description}
        breadcrumbs={[{ label: title }]}
      />

      <section className="container grid gap-12 py-14 sm:py-16 lg:grid-cols-[minmax(0,1fr)_280px] xl:grid-cols-[minmax(0,760px)_minmax(0,1fr)]">
        <article>
          <p className="mb-8 inline-flex rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-medium text-ink-soft">
            Last updated: {lastUpdated}
          </p>
          <div className="prose-site">{children}</div>
        </article>

        <aside className="h-fit rounded-2xl border border-line bg-white p-6 lg:sticky lg:top-24">
          <h2 className="font-serif text-xl font-bold text-forest-deep">
            Questions about this page?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Contact Mathare Community Centre Library and the team will be happy to help.
          </p>
          <div className="mt-4 flex flex-col gap-2.5 text-[12.5px]">
            <a
              href={`mailto:${site.email}`}
              className="inline-flex items-center gap-1.5 font-medium break-all text-forest hover:underline"
            >
              <Mail size={14} aria-hidden="true" className="shrink-0" />
              {site.email}
            </a>
            <a
              href={site.phoneHref}
              className="inline-flex items-center gap-1.5 font-medium text-forest hover:underline"
            >
              <Phone size={14} aria-hidden="true" />
              {site.phone}
            </a>
          </div>
          <Link href="/contact" className="link-arrow mt-5 text-sm">
            Contact page
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </aside>
      </section>
    </main>
  )
}
