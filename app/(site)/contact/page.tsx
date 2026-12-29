import Image from 'next/image'
import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react'
import { ContactForm } from '@/components/site/contact-form'
import { LibraryMap } from '@/components/site/library-map'
import { PageHero } from '@/components/site/page-hero'
import { parseEnquiryTopic } from '@/lib/enquiry'
import { getPublishedFaqs } from '@/lib/cms/public'
import { managedPageMetadata } from '@/lib/metadata'
import { site } from '@/lib/site'

export function generateMetadata() {
  return managedPageMetadata({
    seoKey: 'contact',
    title: 'Contact & Visit Us',
    description:
      'Contact and visit Mathare Community Centre Library in Mathare, Nairobi. Phone +254 799 695 496, email hopeanddignitykenya@gmail.com, open Monday to Saturday, 7:00 AM–5:00 PM.',
    path: '/contact',
  })
}

type ContactPageProps = {
  searchParams: Promise<{ topic?: string | string[] }>
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const params = await searchParams
  const rawTopic = Array.isArray(params.topic) ? params.topic[0] : params.topic
  const initialTopic = parseEnquiryTopic(rawTopic)
  const faqs = await getPublishedFaqs()

  return (
    <main>
      <PageHero
        eyebrow="Contact & Visit Us"
        title="Come in, call, or write to us."
        lede="The library team is happy to answer questions about visiting, programmes, volunteering, partnerships or donating."
        breadcrumbs={[{ label: 'Contact & Visit Us' }]}
      />

      <section className="container grid gap-10 py-16 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <div className="flex flex-col gap-5">
          <div className="index-card p-6 pt-9">
            <h2 className="flex items-center gap-2.5 font-serif text-xl font-bold text-forest-deep">
              <MapPin size={20} aria-hidden="true" className="shrink-0 text-forest-mid" />
              Visit the library
            </h2>
            <address className="mt-3 text-[15px] not-italic leading-relaxed text-ink-soft">
              <span className="font-semibold text-ink">{site.name}</span>
              <br />
              {site.address.street}
              <br />
              {site.address.locality}, {site.address.region}, {site.address.country}
              <br />
              Plus Code {site.address.plusCode}
            </address>
            <a
              href={site.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-arrow mt-4 text-sm"
            >
              Open in Google Maps
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            <div className="rounded-xl border border-line bg-white p-6">
              <h2 className="flex items-center gap-2.5 font-serif text-xl font-bold text-forest-deep">
                <Phone size={19} aria-hidden="true" className="shrink-0 text-forest-mid" />
                Call or write
              </h2>
              <ul className="mt-3 flex flex-col gap-2.5 text-[15px]">
                <li>
                  <a
                    href={site.phoneHref}
                    className="font-medium text-forest underline-offset-4 hover:underline"
                  >
                    {site.phone}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${site.email}`}
                    className="break-all font-medium text-forest underline-offset-4 hover:underline"
                  >
                    {site.email}
                  </a>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-line bg-white p-6">
              <h2 className="flex items-center gap-2.5 font-serif text-xl font-bold text-forest-deep">
                <Clock size={19} aria-hidden="true" className="shrink-0 text-forest-mid" />
                Opening hours
              </h2>
              <dl className="mt-3 grid gap-2 text-[15px]">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-ink-soft">{site.hours.days}</dt>
                  <dd className="font-medium text-forest-deep">{site.hours.time}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-ink-soft">{site.hours.closed}</dt>
                  <dd className="font-medium text-forest-deep">Closed</dd>
                </div>
              </dl>
            </div>
          </div>

          <LibraryMap className="h-64 w-full border-0" />

          <figure className="max-w-[260px] overflow-hidden rounded-xl border border-line bg-white">
            <Image
              src="/images/library-sign.jpg"
              alt="The red welcome sign at the library entrance, listing its services."
              width={229}
              height={164}
              sizes="260px"
              className="h-auto w-full"
            />
            <figcaption className="border-t border-line px-4 py-2.5 text-[13px] text-ink-soft">
              The welcome sign at the library entrance.
            </figcaption>
          </figure>
        </div>

        <div id="contact-form" className="scroll-mt-24">
          <ContactForm initialTopic={initialTopic} />

          <div className="mt-5 flex items-start gap-3 rounded-xl border border-line bg-cream p-5 text-sm leading-relaxed text-ink-soft">
            <Mail size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-forest-mid" />
            <p>
              Prefer to write directly? Email{' '}
              <a
                href={`mailto:${site.email}`}
                className="font-medium break-all text-forest underline"
              >
                {site.email}
              </a>{' '}
              or call{' '}
              <a href={site.phoneHref} className="font-medium text-forest underline">
                {site.phone}
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section aria-labelledby="contact-faq-title" className="border-t border-line bg-white">
          <div className="container py-16 sm:py-20">
            <div className="max-w-2xl">
              <p className="eyebrow">Frequently asked questions</p>
              <h2
                id="contact-faq-title"
                className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl"
              >
                Answers before you ask.
              </h2>
            </div>
            <div className="mt-9 grid gap-3">
              {faqs.map((faq) => (
                <details
                  key={faq.id}
                  className="group rounded-xl border border-line bg-cream px-5 py-4"
                >
                  <summary className="cursor-pointer list-none font-serif text-lg font-bold text-forest-deep">
                    {faq.question}
                  </summary>
                  <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
