import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BookOpen, Laptop, Trophy, Users } from 'lucide-react'
import { CtaBand } from '@/components/site/cta-band'
import { PageHero } from '@/components/site/page-hero'
import { PhotoGrid, type PhotoGridItem } from '@/components/site/photo-grid'
import { pageMetadata } from '@/lib/metadata'
import { photoDimensions } from '@/lib/photos'
import { site, values } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'About Us',
  description:
    'The story of Mathare Community Centre Library: founded in 2018 by John Wesonga Mang’eni, operated by Hope and Dignity Kenya, and rooted in Mathare, Nairobi.',
  path: '/about',
})

const valueIcons = { BookOpen, Laptop, Users, Trophy } as const

const glance = [
  { label: 'Founded', value: '2018' },
  { label: 'Founder', value: "John Wesonga Mang'eni" },
  { label: 'Operated by', value: 'Hope and Dignity Kenya' },
  { label: 'Location', value: 'Mathare, Nairobi, Kenya' },
  { label: 'Open', value: 'Mon–Sat · 7:00 AM–5:00 PM' },
]

const storyPhoto = {
  src: '/images/library/pupils-in-classroom.jpg',
  ...photoDimensions('/images/library/pupils-in-classroom.jpg'),
  alt: 'Pupils at work at their desks during a class session.',
  caption: 'A class session at the library.',
}

const historyPhotos: PhotoGridItem[] = [
  {
    src: '/images/library/early-construction-woodwork.png',
    alt: 'Builders raising the timber frame during early construction at the library site.',
    caption: 'Early construction: builders raising the timber frame.',
  },
  {
    src: '/images/library/container-building-construction.png',
    alt: 'Builders fixing the roof frame of the red container building.',
    caption: 'Building the red container that became the library.',
  },
  {
    src: '/images/library/children-on-library-steps.jpg',
    alt: 'Pupils and students on the steps of the red library building, beneath the Mathare Community Centre Library sign.',
    caption: 'The library today, with learners on its steps.',
  },
  {
    src: '/images/library-building.jpg',
    alt: 'Mathare Community Centre Library seen from the roadside, with the welcome sign in the foreground.',
    caption: 'The library and its welcome sign, seen from the road.',
  },
  {
    src: '/images/library/glimmer-of-hope-door.jpg',
    alt: "The painted 'A Glimmer of Hope' library sign on the red wall, among silhouettes of children.",
    caption: 'The painted sign on the library’s red wall.',
  },
  {
    src: '/images/library/painted-quote-wall.jpg',
    alt: 'A painted quote on the library’s wooden wall: Change yourself and you will change the world.',
    caption: '“Change yourself and you will change the world.”',
  },
]

export default function AboutPage() {
  return (
    <main>
      <PageHero
        eyebrow="About us"
        title="A library built with and for Mathare."
        lede="Mathare Community Centre Library has been a constant on the education landscape of Mathare since 2018 — a place to read, learn and belong."
        breadcrumbs={[{ label: 'About Us' }]}
      />

      <section className="container grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.06fr_0.94fr] lg:gap-16">
        <div>
          <p className="eyebrow">Our story</p>
          <h2 className="mt-4 max-w-xl font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
            Knowledge. Opportunity. Transformation.
          </h2>
          <div className="mt-6 flex max-w-xl flex-col gap-4 text-base leading-relaxed text-ink-soft sm:text-[17px]">
            <p>
              Mathare Community Centre Library was founded in 2018 by{' '}
              <strong className="font-semibold text-ink">{site.founder}</strong> and is operated
              by <strong className="font-semibold text-ink">{site.operator}</strong>.
            </p>
            <p>
              The library brings people together through reading, learning, technology,
              creativity and mentorship. It is a place where pupils and students find books,
              guidance and the encouragement to imagine a brighter future.
            </p>
            <p>
              Today the library serves{' '}
              <strong className="font-semibold text-ink">200+ pupils and students</strong> and
              welcomes <strong className="font-semibold text-ink">790+ library visits</strong>{' '}
              every month, with programmes that run from literacy support to digital skills,
              chess and mentorship.
            </p>
          </div>
          <Link href="/programmes" className="link-arrow mt-7">
            Explore our programmes
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="flex flex-col gap-6">
          <figure className="overflow-hidden rounded-2xl border border-line bg-white">
            <Image
              src={storyPhoto.src}
              alt={storyPhoto.alt}
              width={storyPhoto.width}
              height={storyPhoto.height}
              sizes="(min-width: 1024px) 520px, 100vw"
              className="h-auto w-full"
            />
            <figcaption className="border-t border-line px-4 py-2.5 text-[13px] text-ink-soft">
              {storyPhoto.caption}
            </figcaption>
          </figure>

          <div className="index-card p-6 pt-9">
            <h2 className="font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-forest-mid">
              At a glance
            </h2>
            <dl className="mt-4 divide-y divide-line">
              {glance.map((item) => (
                <div key={item.label} className="flex flex-wrap gap-x-4 gap-y-0.5 py-3 first:pt-0 last:pb-0">
                  <dt className="w-28 shrink-0 text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
                    {item.label}
                  </dt>
                  <dd className="flex-1 text-[15px] font-medium text-forest-deep">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="container py-16 sm:py-20">
          <div className="max-w-2xl">
            <p className="eyebrow">What guides us</p>
            <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
              Four values behind every programme.
            </h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => {
              const Icon = valueIcons[value.icon]
              return (
                <div key={value.title} className="rounded-xl border border-line bg-cream p-6">
                  <span className="grid size-11 place-items-center rounded-lg bg-forest text-cream">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-bold text-forest-deep">
                    {value.title}
                  </h3>
                  <p className="mt-1.5 text-[15px] text-ink-soft">{value.text}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <div className="container py-16 sm:py-20">
          <div className="max-w-2xl">
            <p className="eyebrow">Our history</p>
            <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
              From timber frame to reading room.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-[17px]">
              The library was built step by step in Mathare. These photographs from the
              library&apos;s own collection record how the building took shape, and the signs that
              greet readers today.
            </p>
          </div>
          <div className="mt-10">
            <PhotoGrid photos={historyPhotos} columns={3} />
          </div>
        </div>
      </section>

      <section className="container py-16 sm:py-20">
        <div className="grid gap-6 lg:grid-cols-2">
          <article className="index-card flex flex-col p-7 pt-11 sm:p-8 sm:pt-12">
            <p className="eyebrow">Founder</p>
            <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
              <figure className="w-44 shrink-0 overflow-hidden rounded-xl border border-line bg-cream-deep sm:w-52">
                <Image
                  src="/images/founder-john-wesonga.jpg"
                  alt="John Wesonga Mang'eni, founder of Mathare Community Centre Library, standing below the library sign"
                  width={229}
                  height={286}
                  sizes="(min-width: 640px) 208px, 176px"
                  className="h-auto w-full"
                />
              </figure>
              <div className="min-w-0">
                <h2 className="font-serif text-2xl font-bold leading-tight text-forest-deep">
                  {site.founder}
                </h2>
                <p className="mt-1 text-sm font-medium text-forest-mid">Founder</p>
                <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
                  John Wesonga Mang&apos;eni founded Mathare Community Centre Library in 2018 to
                  open the doors of learning to young people in Mathare. He is pictured outside
                  the library building.
                </p>
              </div>
            </div>
            <div className="mt-6 rounded-lg border border-dashed border-forest-mid/35 bg-cream p-5">
              <p className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.16em] text-forest-mid">
                <span className="rounded-full bg-terracotta px-2 py-0.5 text-forest-deep">
                  Placeholder
                </span>
                Founder&apos;s message
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                This space is reserved for a personal message from our founder. It will be
                published here once provided by the library.
              </p>
            </div>
          </article>

          <article className="index-card flex flex-col p-7 pt-11 sm:p-8 sm:pt-12">
            <p className="eyebrow">Operator</p>
            <span
              aria-hidden="true"
              className="mt-5 grid size-14 place-items-center rounded-lg bg-terracotta/20 font-serif text-lg font-bold text-forest"
            >
              HD
            </span>
            <h2 className="mt-5 font-serif text-2xl font-bold leading-tight text-forest-deep">
              {site.operator}
            </h2>
            <p className="mt-0.5 text-sm font-medium text-forest-mid">
              Operates Mathare Community Centre Library
            </p>
            <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">
              Mathare Community Centre Library is operated by Hope and Dignity Kenya, the
              organisation responsible for running the library and its programmes.
            </p>
            <Link href="/contact" className="link-arrow mt-auto pt-6">
              Contact the library
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </article>
        </div>
      </section>

      <CtaBand
        eyebrow="Support the library"
        title="Be part of the story."
        body="Whether you can give time, books or partnership, there is a way for you to help the library in Mathare."
        primary={{ href: '/get-involved#donate', label: 'Donate to the library' }}
        secondary={{ href: '/get-involved', label: 'Explore ways to help' }}
      />
    </main>
  )
}
