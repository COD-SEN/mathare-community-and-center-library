import Link from 'next/link'
import { CtaBand } from '@/components/site/cta-band'
import { PageHero } from '@/components/site/page-hero'
import { PhotoGrid, type PhotoGridItem } from '@/components/site/photo-grid'
import { pageMetadata } from '@/lib/metadata'
import { partners } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Our Partners',
  description:
    'Meet the partner organisations supporting Mathare Community Centre Library: Bildung fördert Entwicklung e.V., Brooklyn Book Bodega, Leapfrog, Shine A Light CBO and Dehabroad.',
  path: '/partners',
})

const partnerPhotos: PhotoGridItem[] = [
  {
    src: '/images/library/donation-cheque.jpg',
    alt: 'A cheque for library needs presented to the library team in front of the building.',
    caption: 'A donation cheque presented for library needs.',
  },
  {
    src: '/images/library/laptop-donation-group.jpg',
    alt: "Young people and supporters holding up laptops donated to the library's computer programme.",
    caption: "Laptops donated for the library's computer programme.",
  },
]

export default function PartnersPage() {
  return (
    <main>
      <PageHero
        eyebrow="Our Partners"
        title="Thank you to the organisations standing with the library."
        lede="Mathare Community Centre Library is grateful to the partners who support its work in Mathare."
        breadcrumbs={[{ label: 'Our Partners' }]}
      />

      <section className="container py-16 sm:py-20">
        <div className="max-w-2xl">
          <p className="eyebrow">Partner organisations</p>
          <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
            The organisations standing with us.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-[17px]">
            We are grateful to the organisations below for their partnership. Their logos and
            profiles will be added to this page as they are provided.
          </p>
        </div>

        <ul className="mt-10 flex flex-col gap-4">
          {partners.map((partner) => (
            <li
              key={partner.name}
              className="flex flex-col gap-4 rounded-xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
            >
              <div className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="grid size-14 shrink-0 place-items-center rounded-lg bg-forest font-serif text-base font-bold text-cream"
                >
                  {partner.monogram}
                </span>
                <div>
                  <h3 className="font-serif text-xl font-bold leading-snug text-forest-deep">
                    {partner.name}
                  </h3>
                  <p className="mt-0.5 text-[11px] font-bold uppercase tracking-[0.16em] text-forest-mid">
                    Partner organisation
                  </p>
                </div>
              </div>
              <p className="rounded-lg border border-dashed border-forest-mid/35 bg-cream px-4 py-2 text-sm text-ink-soft sm:shrink-0">
                Profile &amp; logo coming soon
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line">
        <div className="container py-16 sm:py-20">
          <div className="max-w-2xl">
            <p className="eyebrow">Partners in action</p>
            <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
              Support turning into books, laptops and learning.
            </h2>
          </div>
          <div className="mt-10">
            <PhotoGrid photos={partnerPhotos} columns={2} />
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-white">
        <div className="container grid gap-10 py-16 sm:py-20 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16">
          <div>
            <p className="eyebrow">Partnership</p>
            <h2 className="mt-4 max-w-lg font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
              Good partnerships make more possible.
            </h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-ink-soft sm:text-[17px]">
              Behind every partner is a simple idea: that equipping people with knowledge and
              skills leads to a better future for them, their families and the wider community.
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-cream p-7 sm:p-9">
            <h3 className="font-serif text-2xl font-bold text-forest-deep">
              Partner with the library
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
              Organisations, schools, businesses and community groups can work with the library
              on programmes, resources and events. We would love to hear from you.
            </p>
            <Link href="/contact?topic=partnership" className="btn btn-primary mt-6">
              Start a conversation
            </Link>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Get involved"
        title="There are many ways to support the library."
        body="Give your time, donate books, share a skill or partner with the library on a programme."
        primary={{ href: '/get-involved', label: 'Explore ways to help' }}
        secondary={{ href: '/contact?topic=partnership', label: 'Contact the library' }}
      />
    </main>
  )
}
