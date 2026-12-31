import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BookOpen, Clock, ExternalLink, Laptop, MapPin, Phone, Trophy, Users } from 'lucide-react'
import { HomeHero } from '@/components/home/home-hero'
import { HomeStories } from '@/components/home/home-stories'
import { CtaBand } from '@/components/site/cta-band'
import { LibraryMap } from '@/components/site/library-map'
import { ProgrammeCard } from '@/components/site/programme-card'
import { StoriesPreview } from '@/components/site/stories-preview'
import { getGalleryItems, getProgrammes, getStories } from '@/lib/content'
import {
  getHomepageHero,
  getHomepageHighlightsContent,
  getHomepageSlideshow,
  getPublishedAnnouncements,
} from '@/lib/cms/public'
import { photoDimensions } from '@/lib/photos'
import { formatDate } from '@/lib/format'
import { managedPageMetadata } from '@/lib/metadata'
import { fullAddress, partners, site, values } from '@/lib/site'
import { getHomepageStories } from '@/lib/stories-server'

const valueIcons = { BookOpen, Laptop, Users, Trophy } as const

const readingRoomPhoto = {
  src: '/images/library/reading-picture-books.jpg',
  ...photoDimensions('/images/library/reading-picture-books.jpg'),
  alt: 'Pupils reading picture books at their desks during a reading session.',
  caption: "A reading session in the library's reading room.",
}

export async function generateMetadata() {
  return managedPageMetadata({
    seoKey: 'home',
    title: 'Mathare Community Centre Library | Mathare, Nairobi',
    description:
      'A community library in Mathare, Nairobi, operated by Hope and Dignity Kenya. Reading, digital skills, chess and mentorship for 200+ pupils and students since 2018.',
    path: '/',
    absoluteTitle: true,
  })
}

const libraryOffers = [
  'A welcoming reading space and book collection',
  'Literacy support through Read to Rise',
  'Digital skills sessions through Tech for Tomorrow',
  'Chess and strategic thinking through Mind Masters',
  'Leadership and mentorship through The Next Generation',
]

export const revalidate = 120

export default async function HomePage() {
  const [
    programmes,
    stories,
    gallery,
    communityStories,
    heroContent,
    highlights,
    managedSlides,
    announcements,
  ] = await Promise.all([
    getProgrammes(),
    getStories(),
    getGalleryItems(),
    getHomepageStories(3),
    getHomepageHero(),
    getHomepageHighlightsContent(),
    getHomepageSlideshow(),
    getPublishedAnnouncements(3),
  ])

  const slides =
    managedSlides && managedSlides.length > 0
      ? managedSlides
      : gallery
          .filter((item) => item.featured)
          .map((item) => ({
            slug: item.slug,
            src: item.image,
            title: item.title,
            alt: item.caption ?? item.title,
            caption: item.caption,
          }))

  return (
    <main>
      <HomeHero slides={slides} hero={heroContent} />

      <section className="container grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
        <div>
          <p className="eyebrow">{highlights.who_eyebrow}</p>
          <h2 className="mt-4 max-w-xl font-serif text-3xl font-bold leading-[1.15] text-forest-deep sm:text-4xl lg:text-[2.6rem]">
            {highlights.who_heading}
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-[17px]">
            {highlights.who_body}
          </p>
          <Link href="/about" className="link-arrow mt-7">
            Read our story
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {values.map((value) => {
            const Icon = valueIcons[value.icon]
            return (
              <div key={value.title} className="rounded-xl border border-line bg-white p-5">
                <span className="grid size-10 place-items-center rounded-lg bg-forest text-cream">
                  <Icon size={19} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-serif text-lg font-bold text-forest-deep">
                  {value.title}
                </h3>
                <p className="mt-1 text-sm text-ink-soft">{value.text}</p>
              </div>
            )
          })}
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="container py-16 sm:py-20">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Programmes</p>
              <h2 className="mt-4 max-w-xl font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
                Four ways to learn and grow at the library.
              </h2>
            </div>
            <Link href="/programmes" className="link-arrow shrink-0">
              All programmes
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {programmes.map((programme) => (
              <ProgrammeCard key={programme.slug} programme={programme} />
            ))}
          </div>
        </div>
      </section>

      <section className="container grid gap-12 py-16 sm:py-20 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16">
        <figure className="order-2 overflow-hidden rounded-2xl border border-line bg-white lg:order-1">
          <Image
            src={readingRoomPhoto.src}
            alt={readingRoomPhoto.alt}
            width={readingRoomPhoto.width}
            height={readingRoomPhoto.height}
            sizes="(min-width: 1024px) 540px, 100vw"
            className="h-auto w-full"
          />
          <figcaption className="border-t border-line px-4 py-2.5 text-[13px] text-ink-soft">
            {readingRoomPhoto.caption}
          </figcaption>
        </figure>

        <div className="order-1 lg:order-2">
          <p className="eyebrow">{highlights.library_eyebrow}</p>
          <h2 className="mt-4 max-w-xl font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
            {highlights.library_heading}
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-[17px]">
            {highlights.library_body}
          </p>

          <ul className="mt-6 grid gap-2.5">
            {highlights.library_offers.map((offer) => (
              <li key={offer} className="flex items-start gap-3 text-[15px] text-ink">
                <span
                  aria-hidden="true"
                  className="mt-[7px] size-2 shrink-0 rounded-sm bg-terracotta"
                />
                {offer}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/library" className="btn btn-outline">
              Explore our library
            </Link>
            <Link href="/contact" className="link-arrow self-center">
              Plan your visit
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="home-map-title" className="border-t border-line bg-white">
        <div className="container grid gap-10 py-16 sm:py-20 lg:grid-cols-[0.88fr_1.12fr] lg:items-center lg:gap-14">
          <div>
            <p className="eyebrow">Find us</p>
            <h2
              id="home-map-title"
              className="mt-4 max-w-lg font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl"
            >
              In Mathare, near Huruma Nursing Hospital.
            </h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-ink-soft sm:text-[17px]">
              Use the live map to see exactly where the library is and get directions from your
              location.
            </p>

            <dl className="mt-7 grid gap-5 text-[15px]">
              <div className="flex items-start gap-3">
                <MapPin size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-forest-mid" />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
                    Address
                  </dt>
                  <dd className="mt-0.5 font-medium text-forest-deep">
                    {fullAddress}
                    <span className="block text-sm font-normal text-ink-soft">
                      Plus Code {site.address.plusCode}
                    </span>
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-forest-mid" />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
                    Opening hours
                  </dt>
                  <dd className="mt-0.5 font-medium text-forest-deep">
                    {site.hours.days}, {site.hours.time}
                    <span className="block text-sm font-normal text-ink-soft">
                      {site.hours.closed}: closed
                    </span>
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-forest-mid" />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
                    Phone
                  </dt>
                  <dd className="mt-0.5 font-medium text-forest-deep">
                    <a href={site.phoneHref} className="underline-offset-4 hover:underline">
                      {site.phone}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={site.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Get directions
                <ExternalLink size={16} aria-hidden="true" />
              </a>
              <Link href="/contact" className="btn btn-outline">
                Plan your visit
              </Link>
            </div>
          </div>

          <LibraryMap className="h-[320px] w-full border-0 sm:h-[400px]" />
        </div>
      </section>

      <section
        aria-labelledby="home-impact-title"
        className="on-dark relative isolate overflow-hidden bg-forest text-cream"
      >
        <div className="shelf-lines pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="container grid gap-10 py-16 sm:py-20 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16">
          <div>
            <p className="eyebrow eyebrow-on-dark">Our impact</p>
            <h2
              id="home-impact-title"
              className="mt-4 font-serif text-3xl font-bold leading-tight text-cream sm:text-4xl"
            >
              {highlights.impact_heading}
            </h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-cream/90">
              {highlights.impact_body}
            </p>
            <Link
              href="/impact"
              className="link-arrow mt-6 text-cream hover:underline hover:decoration-terracotta hover:underline-offset-4"
            >
              See our impact
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {(heroContent.stats.length > 0
              ? heroContent.stats.slice(0, 2)
              : [
                  { value: '200+', label: 'Pupils and students served' },
                  { value: '790+', label: 'Library visits every month' },
                ]
            ).map((stat) => (
              <div key={stat.label} className="index-card index-card-dark p-6 pt-9">
                <p className="font-serif text-5xl font-bold leading-none text-terracotta">
                  {stat.value}
                </p>
                <p className="mt-3 text-sm leading-snug text-cream/90">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container py-16 sm:py-20">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Our partners</p>
            <h2 className="mt-4 max-w-lg font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
              Organisations that stand with the library.
            </h2>
          </div>
          <Link href="/partners" className="link-arrow shrink-0">
            Meet our partners
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <ul className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {partners.map((partner) => (
            <li
              key={partner.name}
              className="flex items-center gap-3.5 rounded-xl border border-line bg-white p-4"
            >
              <span
                aria-hidden="true"
                className="grid size-11 shrink-0 place-items-center rounded-lg bg-cream-deep font-serif text-sm font-bold text-forest"
              >
                {partner.monogram}
              </span>
              <span className="text-sm font-semibold leading-snug text-forest-deep">
                {partner.name}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <HomeStories stories={communityStories} />

      <section className={`${communityStories.length > 0 ? 'border-y' : 'border-t'} border-line bg-mist`}>
        <div className="container py-16 sm:py-20">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">News &amp; Updates</p>
              <h2 className="mt-4 max-w-lg font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
                Latest news from the library.
              </h2>
            </div>
            <Link href="/news" className="link-arrow shrink-0">
              News &amp; updates
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-9">
            <StoriesPreview stories={stories.slice(0, 3)} />
          </div>
        </div>
      </section>

      {announcements.length > 0 && (
        <section aria-labelledby="home-announcements-title" className="border-t border-line bg-white">
          <div className="container py-16 sm:py-20">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Announcements</p>
                <h2
                  id="home-announcements-title"
                  className="mt-4 max-w-lg font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl"
                >
                  Notices from the library.
                </h2>
              </div>
              <Link href="/news" className="link-arrow shrink-0">
                News &amp; updates
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-9 grid gap-5 md:grid-cols-3">
              {announcements.map((announcement) => (
                <li
                  key={announcement.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-line bg-cream"
                >
                  {announcement.image_url && (
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-cream-deep">
                      <Image
                        src={announcement.image_url}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 33vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs font-semibold text-ink-soft">
                      {announcement.published_at ? formatDate(announcement.published_at) : 'Announcement'}
                    </p>
                    <h3 className="mt-1.5 font-serif text-lg font-bold leading-snug text-forest-deep">
                      {announcement.title}
                    </h3>
                    <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-ink-soft">
                      {announcement.content}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CtaBand />
    </main>
  )
}
