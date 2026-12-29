import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Clock, MapPin } from 'lucide-react'
import { site, verifiedStats } from '@/lib/site'

export function HomeHero() {
  return (
    <>
      <section className="on-dark relative isolate overflow-hidden bg-forest-deep text-cream">
        <div className="shelf-lines pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />

        <div className="container grid gap-12 py-14 sm:py-16 lg:grid-cols-[1.06fr_0.94fr] lg:items-center lg:gap-14 lg:py-20">
          <div>
            <p className="eyebrow eyebrow-on-dark">Mathare, Nairobi · Since 2018</p>
            <h1 className="mt-5 max-w-xl font-serif text-[2.6rem] font-bold leading-[1.06] tracking-[-0.02em] text-cream sm:text-6xl lg:text-[4.05rem]">
              A place to read, learn and <em className="text-terracotta">rise</em>.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/80 sm:text-lg">
              {site.name} is a community library in Mathare, Nairobi, operated by{' '}
              {site.operator}. Since 2018 we have served{' '}
              <strong className="font-semibold text-cream">200+ pupils and students</strong> with
              books, digital skills, chess and mentorship.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/programmes" className="btn btn-primary">
                Explore our programmes
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link href="/contact" className="btn btn-outline-cream">
                Plan your visit
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-cream/75">
              <p className="inline-flex items-center gap-2">
                <Clock size={15} aria-hidden="true" className="text-terracotta" />
                {site.hours.days}, {site.hours.time}
              </p>
              <p className="inline-flex items-center gap-2">
                <MapPin size={15} aria-hidden="true" className="text-terracotta" />
                Near Huruma Nursing Hospital
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <figure className="overflow-hidden rounded-2xl border border-cream/15 bg-forest">
              <div className="relative aspect-[4/3]">
                <Image
                  src="/images/library-hero.webp"
                  alt="Illustration of children reading together at wooden tables in a library lined with bookshelves"
                  fill
                  preload
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="flex items-center justify-between gap-3 border-t border-cream/10 bg-forest-deep px-4 py-2.5 text-[11px] text-cream/65">
                <span>Illustrative image — not a photograph of the library.</span>
                <span className="photo-tag shrink-0">Illustration</span>
              </figcaption>
            </figure>

            <dl className="index-card index-card-dark grid grid-cols-1 gap-x-6 gap-y-5 p-6 pt-9 backdrop-blur sm:grid-cols-2">
              <div>
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-cream/55">
                  Founder
                </dt>
                <dd className="mt-1.5 font-serif text-[17px] font-bold leading-snug text-cream">
                  {site.founder}
                </dd>
              </div>
              <div>
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-cream/55">
                  Operated by
                </dt>
                <dd className="mt-1.5 font-serif text-[17px] font-bold leading-snug text-cream">
                  {site.operator}
                </dd>
              </div>
              <div>
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-cream/55">
                  Open
                </dt>
                <dd className="mt-1.5 text-sm font-medium leading-snug text-cream/90">
                  Mon–Sat · 7:00 AM–5:00 PM
                </dd>
              </div>
              <div>
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-cream/55">
                  Founded
                </dt>
                <dd className="mt-1.5 text-sm font-medium leading-snug text-cream/90">2018</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section aria-label="Key figures" className="border-b border-line bg-cream">
        <div className="container grid gap-7 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {verifiedStats.map((stat) => (
            <div
              key={stat.label}
              className="flex items-baseline gap-4 sm:flex-col sm:items-start sm:gap-1 lg:border-l lg:border-line lg:pl-6 lg:first:border-l-0 lg:first:pl-0"
            >
              <span className="font-serif text-4xl font-bold leading-none text-forest">
                {stat.value}
              </span>
              <span className="max-w-[190px] text-sm leading-snug text-ink-soft">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
        <div className="container pb-6">
          <p className="text-xs text-ink-soft/85">
            Figures supplied by Mathare Community Centre Library.
          </p>
        </div>
      </section>
    </>
  )
}
