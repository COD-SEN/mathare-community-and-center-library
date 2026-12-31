import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BookPlus, Handshake, HeartHandshake, Mail, Phone, Users } from 'lucide-react'
import { CtaBand } from '@/components/site/cta-band'
import { PageHero } from '@/components/site/page-hero'
import { getInvolvedAreas } from '@/lib/cms/public'
import { managedPageMetadata } from '@/lib/metadata'
import { site } from '@/lib/site'

export function generateMetadata() {
  return managedPageMetadata({
    seoKey: 'get_involved',
    title: 'Get Involved',
    description:
      'Support Mathare Community Centre Library: donate, volunteer, partner with us or donate books and learning resources. Every contribution makes a difference.',
    path: '/get-involved',
  })
}

const ways = [
  {
    icon: HeartHandshake,
    title: 'Donate',
    text: 'Support the work of Mathare Community Centre Library in Mathare with a gift.',
    href: '#donate',
  },
  {
    icon: Users,
    title: 'Volunteer',
    text: 'Give your time and skills to help pupils and students learn and grow.',
    href: '#volunteer',
  },
  {
    icon: Handshake,
    title: 'Partner with us',
    text: 'Work with the library as an organisation, school, business or community group.',
    href: '#partner',
  },
  {
    icon: BookPlus,
    title: 'Donate books',
    text: 'Pass on books and learning resources that the library needs.',
    href: '#books',
  },
]

export default async function GetInvolvedPage() {
  const areas = await getInvolvedAreas()

  return (
    <main>
      <PageHero
        eyebrow="Get Involved"
        title="Every book, hour and skill makes a difference."
        lede="There are several ways to support Mathare Community Centre Library in Mathare. Choose what suits you — and thank you."
        breadcrumbs={[{ label: 'Get Involved' }]}
      >
        <Link href="#donate" className="btn btn-primary">
          <HeartHandshake size={17} aria-hidden="true" />
          Donate
        </Link>
        <Link href="#volunteer" className="btn btn-outline-cream">
          Volunteer
        </Link>
      </PageHero>

      <section className="container py-16 sm:py-20">
        <div className="max-w-2xl">
          <p className="eyebrow">Ways to help</p>
          <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
            Choose the way that suits you.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-[17px]">
            Every contribution — time, books, skills or partnership — strengthens the library&apos;s
            work in Mathare.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ways.map(({ icon: Icon, title, text, href }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col rounded-xl border border-line bg-white p-6 transition-shadow duration-300 hover:shadow-brand-card"
            >
              <span className="grid size-11 place-items-center rounded-lg bg-forest text-cream">
                <Icon size={20} aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-serif text-xl font-bold text-forest-deep">{title}</h3>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink-soft">{text}</p>
              <span className="link-arrow mt-5 text-sm">
                Read more
                <ArrowRight size={15} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="donate" className="scroll-mt-24 border-y border-line bg-white">
        <div className="container grid gap-10 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <p className="eyebrow">Donate</p>
            <h2 className="mt-4 max-w-lg font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
              Support the library with a gift.
            </h2>
            <div className="mt-5 flex max-w-xl flex-col gap-4 text-base leading-relaxed text-ink-soft sm:text-[17px]">
              <p>
                Every donation supports the work of Mathare Community Centre Library in Mathare.
              </p>
              <p>
                Online giving is not yet available on this website. To make a donation, contact
                the library directly and the team will explain the current giving options.
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={site.phoneHref} className="btn btn-primary">
                <Phone size={16} aria-hidden="true" />
                Call {site.phone}
              </a>
              <a
                href={`mailto:${site.email}?subject=${encodeURIComponent('Donation enquiry')}`}
                className="btn btn-outline"
              >
                <Mail size={16} aria-hidden="true" />
                Email the library
              </a>
            </div>
            <Link href="/contact?topic=donation" className="link-arrow mt-6">
              Enquire about donating
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="index-card p-6 pt-10 sm:p-8 sm:pt-11">
            <p className="eyebrow">Online giving</p>
            <h3 className="mt-3 font-serif text-2xl font-bold text-forest-deep">
              Not yet available on this site
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
              No online payment option is connected yet, so no card or mobile money details are
              collected through this website.
            </p>
            <div className="mt-5 rounded-lg border border-dashed border-forest-mid/35 bg-cream p-5">
              <p className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.16em] text-forest-mid">
                <span className="rounded-full bg-terracotta px-2 py-0.5 text-accent-foreground">
                  Placeholder
                </span>
                Giving details
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Bank or mobile money details will be published here once provided by Hope and
                Dignity Kenya.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="volunteer" className="scroll-mt-24">
        <div className="container grid gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow">Volunteer</p>
            <h2 className="mt-4 max-w-lg font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
              Give your time and skills.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-[17px]">
              Volunteers help make the library&apos;s programmes possible. Whether you love
              reading, work with technology or simply want to support young people, the library
              would like to hear from you.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/contact?topic=volunteer" className="btn btn-primary">
                Volunteer enquiry
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <figure className="mx-auto w-full max-w-[393px] overflow-hidden rounded-2xl border border-line bg-white">
              <Image
                src="/images/library/volunteers-sorting-books.jpg"
                alt="Volunteers sorting through a donation of books at the library."
                width={393}
                height={590}
                sizes="(min-width: 1024px) 393px, 100vw"
                className="h-auto w-full"
              />
              <figcaption className="border-t border-line px-4 py-3 text-sm text-ink-soft">
                Volunteers sorting a donation of books at the library.
              </figcaption>
            </figure>

            <div className="rounded-2xl border border-line bg-white p-7 sm:p-8">
              <h3 className="font-serif text-2xl font-bold text-forest-deep">
                Ways volunteers help
              </h3>
              <ul className="mt-5 grid gap-3 text-[15px] text-ink">
                {[
                  'Reading with pupils and students',
                  'Supporting sessions and activities',
                  'Sharing digital or professional skills',
                  'Helping at library events and community outreach',
                ].map((item) => (
                  <li key={item} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-[7px] size-2 shrink-0 rounded-sm bg-terracotta"
                    />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm leading-relaxed text-ink-soft">
                All volunteer roles are arranged with the library team. Get in touch to find the
                right fit.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="partner" className="scroll-mt-24 border-y border-line bg-white">
        <div className="container grid gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <p className="eyebrow">Partner</p>
            <h2 className="mt-4 max-w-lg font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
              Partner with the library.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-[17px]">
              Organisations, schools, businesses and community groups can work with Mathare
              Community Centre Library on programmes, resources and events.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/contact?topic=partnership" className="btn btn-primary">
                Start a conversation
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/partners" className="link-arrow">
                See our partners
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-cream p-7 sm:p-8">
            <h3 className="font-serif text-2xl font-bold text-forest-deep">
              What partnership can look like
            </h3>
            <ul className="mt-5 grid gap-3 text-[15px] text-ink">
              {[
                'Supporting a library programme',
                'Contributing books and learning resources',
                'Sharing skills and mentoring young people',
                'Working together on community projects',
              ].map((item) => (
                <li key={item} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-[7px] size-2 shrink-0 rounded-sm bg-terracotta"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="books" className="scroll-mt-24">
        <div className="container grid gap-10 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <div>
            <p className="eyebrow">Books &amp; resources</p>
            <h2 className="mt-4 max-w-lg font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
              Pass on a book, pass on a future.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-[17px]">
              The library welcomes donations of books and learning resources. Please contact the
              library first so the team can tell you what is currently needed and arrange
              delivery or drop-off.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/contact?topic=books" className="btn btn-primary">
                Ask about book donations
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="index-card p-6 pt-10 sm:p-8 sm:pt-11">
            <p className="eyebrow">Before you donate</p>
            <ul className="mt-4 grid gap-3 text-[15px] text-ink">
              {[
                'Tell us what you have in mind before sending anything.',
                'The team will confirm what the library can use.',
                'Arrange a time to deliver or post your donation.',
              ].map((item) => (
                <li key={item} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-[7px] size-2 shrink-0 rounded-sm bg-terracotta"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {areas.length > 0 && (
        <section aria-labelledby="involved-details-title" className="border-t border-line bg-white">
          <div className="container py-16 sm:py-20">
            <div className="max-w-2xl">
              <p className="eyebrow">More ways to help</p>
              <h2
                id="involved-details-title"
                className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl"
              >
                Mentorship, community support and how you can help.
              </h2>
            </div>
            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              {areas.map((area) => (
                <article key={area.area} className="rounded-2xl border border-line bg-cream p-6 sm:p-7">
                  <h3 className="font-serif text-2xl font-bold leading-snug text-forest-deep">
                    {area.heading || area.area.charAt(0).toUpperCase() + area.area.slice(1)}
                  </h3>
                  {area.summary && (
                    <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">
                      {area.summary}
                    </p>
                  )}
                  {area.details.length > 0 && (
                    <ul className="mt-4 grid gap-2.5 text-[15px] text-ink">
                      {area.details.map((detail) => (
                        <li key={detail} className="flex gap-3">
                          <span
                            aria-hidden="true"
                            className="mt-[8px] size-2 shrink-0 rounded-sm bg-terracotta"
                          />
                          {detail}
                        </li>
                      ))}
                    </ul>
                  )}
                  {(area.contact_email || area.contact_phone) && (
                    <p className="mt-5 text-sm text-ink-soft">
                      Contact:{' '}
                      {area.contact_email && (
                        <a href={`mailto:${area.contact_email}`} className="font-semibold text-forest hover:underline">
                          {area.contact_email}
                        </a>
                      )}
                      {area.contact_email && area.contact_phone ? ' · ' : ''}
                      {area.contact_phone && (
                        <a href={`tel:${area.contact_phone.replace(/\s+/g, '')}`} className="font-semibold text-forest hover:underline">
                          {area.contact_phone}
                        </a>
                      )}
                    </p>
                  )}
                  {area.image_url && (
                    <div className="relative mt-5 aspect-[16/10] w-full overflow-hidden rounded-xl border border-line bg-cream-deep">
                      <Image
                        src={area.image_url}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand
        eyebrow="Thank you"
        title="Every contribution counts."
        body="If you are not sure how best to help, contact the library and the team will guide you."
        primary={{ href: '/get-involved#donate', label: 'Donate to the library' }}
        secondary={{ href: '/contact', label: 'Contact the library' }}
      />
    </main>
  )
}
