import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BookOpen, Compass, Eye, Laptop, Quote, Target, Trophy, Users } from 'lucide-react'
import { CtaBand } from '@/components/site/cta-band'
import { PageHero } from '@/components/site/page-hero'
import { PhotoGrid, type PhotoGridItem } from '@/components/site/photo-grid'
import { getAboutContent, getPublishedTestimonials } from '@/lib/cms/public'
import { managedPageMetadata } from '@/lib/metadata'
import { PHOTO_DIMENSIONS } from '@/lib/photos'

export function generateMetadata() {
  return managedPageMetadata({
    seoKey: 'about',
    title: 'About Us',
    description:
      'The story of Mathare Community Centre Library: founded in 2018 by John Wesonga Mang’eni, operated by Hope and Dignity Kenya, and rooted in Mathare, Nairobi.',
    path: '/about',
  })
}

const valueIcons = [BookOpen, Laptop, Users, Trophy] as const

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

function imageSize(src: string) {
  return PHOTO_DIMENSIONS[src] ?? { width: 960, height: 640 }
}

export default async function AboutPage() {
  const [about, testimonials] = await Promise.all([getAboutContent(), getPublishedTestimonials(3)])

  const storyPhotoSize = imageSize(about.story_photo)
  const founderPhotoSize = imageSize(about.founder_photo)
  const hasMissionSection = Boolean(about.mission || about.vision || about.objectives.length > 0)
  const values = about.values.length > 0 ? about.values : []
  const introParagraphs = about.intro_paragraphs.filter(Boolean)

  return (
    <main>
      <PageHero
        eyebrow="About us"
        title={about.hero_title}
        lede={about.hero_lede}
        breadcrumbs={[{ label: 'About Us' }]}
      />

      <section className="container grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.06fr_0.94fr] lg:gap-16">
        <div>
          <p className="eyebrow">Our story</p>
          <h2 className="mt-4 max-w-xl font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
            {about.intro_heading}
          </h2>
          <div className="mt-6 flex max-w-xl flex-col gap-4 text-base leading-relaxed text-ink-soft sm:text-[17px]">
            {introParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <Link href="/programmes" className="link-arrow mt-7">
            Explore our programmes
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="flex flex-col gap-6">
          <figure className="overflow-hidden rounded-2xl border border-line bg-white">
            <Image
              src={about.story_photo}
              alt={about.story_photo_alt}
              width={storyPhotoSize.width}
              height={storyPhotoSize.height}
              sizes="(min-width: 1024px) 520px, 100vw"
              className="h-auto w-full"
            />
            {about.story_photo_caption && (
              <figcaption className="border-t border-line px-4 py-2.5 text-[13px] text-ink-soft">
                {about.story_photo_caption}
              </figcaption>
            )}
          </figure>
        </div>
      </section>

      {hasMissionSection && (
        <section className="border-y border-line bg-white">
          <div className="container py-16 sm:py-20">
            <div className="max-w-2xl">
              <p className="eyebrow">What drives us</p>
              <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
                Mission, vision and objectives.
              </h2>
            </div>
            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              {about.mission && (
                <article className="rounded-xl border border-line bg-cream p-6">
                  <span className="grid size-11 place-items-center rounded-lg bg-forest text-cream">
                    <Compass size={20} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-bold text-forest-deep">Our mission</h3>
                  <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">
                    {about.mission}
                  </p>
                </article>
              )}
              {about.vision && (
                <article className="rounded-xl border border-line bg-cream p-6">
                  <span className="grid size-11 place-items-center rounded-lg bg-forest text-cream">
                    <Eye size={20} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-bold text-forest-deep">Our vision</h3>
                  <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">
                    {about.vision}
                  </p>
                </article>
              )}
            </div>
            {about.objectives.length > 0 && (
              <div className="mt-6 rounded-xl border border-line bg-white p-6">
                <h3 className="flex items-center gap-2.5 font-serif text-xl font-bold text-forest-deep">
                  <Target size={20} aria-hidden="true" className="text-forest-mid" />
                  Our objectives
                </h3>
                <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {about.objectives.map((objective) => (
                    <li key={objective} className="flex items-start gap-3 text-[15px] text-ink">
                      <span aria-hidden="true" className="mt-[7px] size-2 shrink-0 rounded-sm bg-terracotta" />
                      {objective}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {values.length > 0 && (
        <section className="border-b border-line bg-white">
          <div className="container py-16 sm:py-20">
            <div className="max-w-2xl">
              <p className="eyebrow">What guides us</p>
              <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
                {about.values_heading}
              </h2>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {values.map((value, index) => {
                const Icon = valueIcons[index % valueIcons.length]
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
      )}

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
            <Link href="/history" className="link-arrow mt-6">
              Read the full history
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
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
                  src={about.founder_photo}
                  alt={`${about.founder_name}, founder of Mathare Community Centre Library`}
                  width={founderPhotoSize.width}
                  height={founderPhotoSize.height}
                  sizes="(min-width: 640px) 208px, 176px"
                  className="h-auto w-full"
                />
              </figure>
              <div className="min-w-0">
                <h2 className="font-serif text-2xl font-bold leading-tight text-forest-deep">
                  {about.founder_name}
                </h2>
                <p className="mt-1 text-sm font-medium text-forest-mid">Founder</p>
                <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">{about.founder_bio}</p>
              </div>
            </div>
            {about.founder_message ? (
              <blockquote className="mt-6 rounded-lg border border-line bg-cream p-5 text-[15px] leading-relaxed text-ink">
                <Quote size={18} aria-hidden="true" className="mb-2 text-terracotta-dark" />
                <p className="whitespace-pre-line">{about.founder_message}</p>
                <footer className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
                  {about.founder_name}
                </footer>
              </blockquote>
            ) : (
              <div className="mt-6 rounded-lg border border-dashed border-forest-mid/35 bg-cream p-5">
                <p className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.16em] text-forest-mid">
                  <span className="rounded-full bg-terracotta px-2 py-0.5 text-accent-foreground">
                    Placeholder
                  </span>
                  Founder&apos;s message
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  This space is reserved for a personal message from our founder. It will be
                  published here once provided by the library.
                </p>
              </div>
            )}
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
              {about.operator_name}
            </h2>
            <p className="mt-0.5 text-sm font-medium text-forest-mid">
              Operates Mathare Community Centre Library
            </p>
            <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">
              {about.operator_description}
            </p>
            <Link href="/contact" className="link-arrow mt-auto pt-6">
              Contact the library
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </article>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="border-y border-line bg-white">
          <div className="container py-16 sm:py-20">
            <div className="max-w-2xl">
              <p className="eyebrow">In their words</p>
              <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
                Voices from the library community.
              </h2>
            </div>
            <ul className="mt-10 grid gap-5 md:grid-cols-3">
              {testimonials.map((testimonial) => (
                <li key={testimonial.id} className="flex flex-col rounded-xl border border-line bg-cream p-6">
                  <Quote size={20} aria-hidden="true" className="text-terracotta-dark" />
                  <blockquote className="mt-3 flex-1 text-[15px] leading-relaxed text-ink">
                    {testimonial.quote}
                  </blockquote>
                  <footer className="mt-5 flex items-center gap-3">
                    {testimonial.photo_url && (
                      <Image
                        src={testimonial.photo_url}
                        alt=""
                        width={44}
                        height={44}
                        className="size-11 shrink-0 rounded-full border border-line bg-cream-deep object-cover"
                      />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-forest-deep">{testimonial.name}</p>
                      {testimonial.role && <p className="text-xs text-ink-soft">{testimonial.role}</p>}
                    </div>
                  </footer>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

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
