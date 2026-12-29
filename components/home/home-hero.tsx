import Link from 'next/link'
import { ArrowRight, Clock, MapPin } from 'lucide-react'
import { site } from '@/lib/site'
import type { HomepageHero as HomepageHeroContent } from '@/lib/cms/defaults'
import { HeroSlideshow, type SlideshowPhoto } from './hero-slideshow'

function renderTitle(title: string, highlight: string) {
  const trimmedHighlight = highlight.trim()
  if (!trimmedHighlight) return title
  const index = title.indexOf(trimmedHighlight)
  if (index === -1) return title
  return (
    <>
      {title.slice(0, index)}
      <em className="text-terracotta">{trimmedHighlight}</em>
      {title.slice(index + trimmedHighlight.length)}
    </>
  )
}

export function HomeHero({
  slides,
  hero,
}: {
  slides: SlideshowPhoto[]
  hero: HomepageHeroContent
}) {
  const stats = hero.stats.length > 0 ? hero.stats : []
  const hasPrimary = Boolean(hero.primary_label && hero.primary_href)
  const hasSecondary = Boolean(hero.secondary_label && hero.secondary_href)

  return (
    <>
      <section className="on-dark relative isolate overflow-hidden bg-forest-deep text-cream">
        <div className="shelf-lines pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />

        <div className="container grid gap-12 py-14 sm:py-16 lg:grid-cols-[1.06fr_0.94fr] lg:items-center lg:gap-14 lg:py-20">
          <div>
            {hero.eyebrow && <p className="eyebrow eyebrow-on-dark">{hero.eyebrow}</p>}
            <h1 className="mt-5 max-w-xl font-serif text-[2.6rem] font-bold leading-[1.06] tracking-[-0.02em] text-cream sm:text-6xl lg:text-[4.05rem]">
              {renderTitle(hero.title, hero.highlight)}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/80 sm:text-lg">
              {hero.description}
            </p>

            {(hasPrimary || hasSecondary) && (
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                {hasPrimary && (
                  <Link href={hero.primary_href} className="btn btn-primary">
                    {hero.primary_label}
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                )}
                {hasSecondary && (
                  <Link href={hero.secondary_href} className="btn btn-outline-cream">
                    {hero.secondary_label}
                  </Link>
                )}
              </div>
            )}

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-cream/80">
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
            <HeroSlideshow photos={slides} />

            <dl className="index-card index-card-dark grid grid-cols-1 gap-x-6 gap-y-5 p-6 pt-9 backdrop-blur sm:grid-cols-2">
              <div>
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-cream/80">
                  Founder
                </dt>
                <dd className="mt-1.5 font-serif text-[17px] font-bold leading-snug text-cream">
                  {site.founder}
                </dd>
              </div>
              <div>
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-cream/80">
                  Operated by
                </dt>
                <dd className="mt-1.5 font-serif text-[17px] font-bold leading-snug text-cream">
                  {site.operator}
                </dd>
              </div>
              <div>
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-cream/80">
                  Open
                </dt>
                <dd className="mt-1.5 text-sm font-medium leading-snug text-cream/90">
                  Mon–Sat · 7:00 AM–5:00 PM
                </dd>
              </div>
              <div>
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-cream/80">
                  Founded
                </dt>
                <dd className="mt-1.5 text-sm font-medium leading-snug text-cream/90">2018</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {stats.length > 0 && (
        <section aria-label="Key figures" className="border-b border-line bg-cream">
          <div className="container grid gap-7 py-10 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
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
          {hero.stats_note && (
            <div className="container pb-6">
              <p className="text-xs text-ink-soft/85">{hero.stats_note}</p>
            </div>
          )}
        </section>
      )}
    </>
  )
}
