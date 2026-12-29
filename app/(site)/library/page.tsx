import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  BookMarked,
  Clock,
  ExternalLink,
  Laptop,
  MapPin,
  Mic2,
  Trophy,
  Users,
} from 'lucide-react'
import { CtaBand } from '@/components/site/cta-band'
import { LibraryMap } from '@/components/site/library-map'
import { PageHero } from '@/components/site/page-hero'
import { PhotoGrid, type PhotoGridItem } from '@/components/site/photo-grid'
import { pageMetadata } from '@/lib/metadata'
import { photoDimensions } from '@/lib/photos'
import { fullAddress, site } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Our Library',
  description:
    'Inside Mathare Community Centre Library: a reading space, books, literacy support, digital skills, chess and mentorship — open Monday to Saturday in Mathare, Nairobi.',
  path: '/library',
})

const offerings = [
  {
    icon: BookOpen,
    title: 'A welcoming reading space',
    text: 'A quiet room to sit, read and study, open to pupils, students and neighbours.',
  },
  {
    icon: BookMarked,
    title: 'Books and reading materials',
    text: 'A library collection to borrow from and enjoy in the reading room.',
  },
  {
    icon: BookMarked,
    title: 'Read to Rise',
    text: 'Literacy support that builds reading confidence for a better future.',
  },
  {
    icon: Laptop,
    title: 'Tech for Tomorrow',
    text: 'Digital skills sessions that help young people use technology confidently.',
  },
  {
    icon: Trophy,
    title: 'Mind Masters',
    text: 'Chess sessions that build concentration, patience and strategic thinking.',
  },
  {
    icon: Mic2,
    title: 'The Next Generation',
    text: 'Leadership and mentorship for young people ready to take their next step.',
  },
]

const insidePhoto = {
  src: '/images/library/library-shelves-counter.jpg',
  ...photoDimensions('/images/library/library-shelves-counter.jpg'),
  alt: 'Bookshelves and the red lending counter inside Mathare Community Centre Library.',
  caption: 'Inside the library: the shelves, the red counter and the book collection.',
}

const lookAroundPhotos: PhotoGridItem[] = [
  {
    src: '/images/library/classroom-book-distribution.jpg',
    alt: 'Stacks of books laid out on the desks of the reading room.',
    caption: 'Stacks of books laid out on the desks of the reading room.',
  },
  {
    src: '/images/library/children-holding-books.jpg',
    alt: 'Young readers holding up the books they picked at the library.',
    caption: 'Young readers with the books they chose.',
  },
  {
    src: '/images/library/library-sign-visitors.jpg',
    alt: "Visitors standing in front of the library's welcome sign.",
    caption: 'Visitors at the welcome sign.',
  },
]

export default function LibraryPage() {
  return (
    <main>
      <PageHero
        eyebrow="Our Library"
        title="A reading room at the heart of Mathare."
        lede="Mathare Community Centre Library is a community library in Mathare, Nairobi, open six days a week to pupils, students and neighbours."
        breadcrumbs={[{ label: 'Our Library' }]}
      />

      <section className="container grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.06fr_0.94fr] lg:items-start lg:gap-16">
        <div>
          <p className="eyebrow">Inside the library</p>
          <h2 className="mt-4 max-w-xl font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
            A place to read, learn and belong.
          </h2>
          <div className="mt-6 flex max-w-xl flex-col gap-4 text-base leading-relaxed text-ink-soft sm:text-[17px]">
            <p>
              The library brings people together through reading, learning, technology, creativity
              and mentorship. Everyone who walks through the door finds a welcoming space and
              people who want to see them thrive.
            </p>
            <p>
              Pupils and students are at the centre of the library&apos;s work —{' '}
              <strong className="font-semibold text-ink">200+ pupils and students</strong> are
              served here, and the library welcomes{' '}
              <strong className="font-semibold text-ink">790+ library visits</strong> every
              month.
            </p>
          </div>

          <ul className="mt-8 grid gap-3 text-[15px] text-ink sm:grid-cols-2">
            {[
              'Open Monday to Saturday',
              '7:00 AM – 5:00 PM',
              '200+ pupils and students served',
              '790+ visits every month',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-[7px] size-2 shrink-0 rounded-sm bg-terracotta"
                />
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/programmes" className="btn btn-primary">
              See our programmes
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/gallery" className="btn btn-outline">
              View gallery
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <figure className="overflow-hidden rounded-2xl border border-line bg-white">
            <Image
              src={insidePhoto.src}
              alt={insidePhoto.alt}
              width={insidePhoto.width}
              height={insidePhoto.height}
              sizes="(min-width: 1024px) 520px, 100vw"
              className="h-auto w-full"
            />
            <figcaption className="border-t border-line px-4 py-2.5 text-[13px] text-ink-soft">
              {insidePhoto.caption}
            </figcaption>
          </figure>

          <div className="index-card p-6 pt-9">
            <h2 className="font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-forest-mid">
              Visiting the library
            </h2>
            <dl className="mt-4 flex flex-col gap-4 text-[15px]">
              <div className="flex items-start gap-3">
                <Clock size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-forest-mid" />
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
                <MapPin size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-forest-mid" />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
                    Find us
                  </dt>
                  <dd className="mt-0.5 font-medium text-forest-deep">
                    {fullAddress}
                    <span className="block text-sm font-normal text-ink-soft">
                      Plus Code {site.address.plusCode}
                    </span>
                  </dd>
                </div>
              </div>
            </dl>
            <a
              href={site.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-arrow mt-5 text-sm"
            >
              Open in Google Maps
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="container py-16 sm:py-20">
          <div className="max-w-2xl">
            <p className="eyebrow">What you&apos;ll find</p>
            <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
              Books, space and programmes under one roof.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {offerings.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-xl border border-line bg-cream p-6">
                <span className="grid size-10 place-items-center rounded-lg bg-forest text-cream">
                  <Icon size={19} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-serif text-xl font-bold leading-snug text-forest-deep">
                  {title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="container py-16 sm:py-20">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">A look around</p>
              <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
                The room, the books and the people.
              </h2>
            </div>
            <Link href="/gallery" className="link-arrow shrink-0">
              Full gallery
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-10">
            <PhotoGrid photos={lookAroundPhotos} columns={3} />
          </div>
        </div>
      </section>

      <section aria-labelledby="library-map-title" className="border-y border-line bg-white">
        <div className="container grid gap-10 py-16 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-14">
          <div>
            <p className="eyebrow">Live map</p>
            <h2
              id="library-map-title"
              className="mt-4 max-w-md font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl"
            >
              Find the library in Mathare.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-ink-soft sm:text-[17px]">
              The library is near Huruma Nursing Hospital. Explore the live map to see the
              surroundings, then open it in Google Maps for directions from where you are.
            </p>
            <dl className="mt-6 grid gap-4 text-[15px]">
              <div className="flex items-start gap-3">
                <MapPin size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-forest-mid" />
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
                <Clock size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-forest-mid" />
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
            </dl>
            <a
              href={site.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary mt-7"
            >
              Get directions
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          </div>

          <LibraryMap className="h-[320px] w-full border-0 sm:h-[400px]" />
        </div>
      </section>

      <section className="container py-16 sm:py-20">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-line bg-white p-7 sm:p-9">
            <p className="eyebrow">Who it&apos;s for</p>
            <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep">
              Open to the whole community.
            </h2>
            <ul className="mt-6 grid gap-4">
              {[
                {
                  title: 'Pupils and students',
                  text: 'The library serves 200+ pupils and students with books, reading support and study space.',
                },
                {
                  title: 'Young people building skills',
                  text: 'Digital skills sessions, chess and mentorship help young people grow in confidence.',
                },
                {
                  title: 'Neighbours and readers',
                  text: 'Anyone in Mathare looking for a quiet place to read is welcome during opening hours.',
                },
              ].map((item) => (
                <li key={item.title} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-[9px] size-2 shrink-0 rounded-sm bg-terracotta"
                  />
                  <div>
                    <h3 className="font-sans text-[15px] font-semibold text-forest-deep">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-[15px] leading-relaxed text-ink-soft">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-8 rounded-2xl border border-line bg-cream p-7 sm:p-9">
            <div>
              <p className="eyebrow">From the gallery</p>
              <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep">
                Every photograph is of the real library.
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
                All photographs on this website were supplied by Mathare Community Centre
                Library and show the building, its books, its learners and its volunteers.
                Browse the full collection in the gallery.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/gallery" className="btn btn-outline">
                <Users size={17} aria-hidden="true" />
                Visit the gallery
              </Link>
              <Link href="/contact" className="link-arrow">
                Ask a question
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Plan your visit"
        title="Come and see the library for yourself."
        body="Call ahead or send a message and the library team will help you plan your first visit."
        primary={{ href: '/contact', label: 'Contact & visit us' }}
        secondary={{ href: '/programmes', label: 'Browse programmes' }}
      />
    </main>
  )
}
