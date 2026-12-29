import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Camera } from 'lucide-react'
import { CtaBand } from '@/components/site/cta-band'
import { PageHero } from '@/components/site/page-hero'
import { getGalleryItems } from '@/lib/content'
import { formatDate } from '@/lib/format'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata({
  title: 'Gallery',
  description:
    'A look at Mathare Community Centre Library in Mathare, Nairobi — photographs from programmes, events and everyday life at the library.',
  path: '/gallery',
})

const placeholderFrames = [
  { label: 'Reading room', note: 'Everyday life in the library' },
  { label: 'Read to Rise', note: 'Literacy sessions' },
  { label: 'Tech for Tomorrow', note: 'Digital skills sessions' },
  { label: 'Mind Masters', note: 'Chess and strategy' },
  { label: 'The Next Generation', note: 'Mentorship and leadership' },
  { label: 'Community moments', note: 'Events and visitors' },
]

export default async function GalleryPage() {
  const items = await getGalleryItems()

  return (
    <main>
      <PageHero
        eyebrow="Gallery"
        title="Scenes from the library."
        lede="Authentic photographs of Mathare Community Centre Library — its building, its welcome sign and, as they arrive, its programmes and people."
        breadcrumbs={[{ label: 'Gallery' }]}
      />

      <section className="container py-16 sm:py-20">
        {items.length > 0 ? (
          <>
            <div className="max-w-2xl">
              <p className="eyebrow">Photo album</p>
              <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
                Inside Mathare Community Centre Library.
              </h2>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <figure
                  key={item.slug}
                  className="overflow-hidden rounded-xl border border-line bg-white"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-cream-deep">
                    <Image
                      src={item.image}
                      alt={item.caption ?? item.title}
                      fill
                      sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="p-5">
                    <p className="font-serif text-lg font-bold leading-snug text-forest-deep">
                      {item.title}
                    </p>
                    {item.caption && (
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                        {item.caption}
                      </p>
                    )}
                    {item.date && (
                      <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-forest-mid">
                        {formatDate(item.date)}
                      </p>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="max-w-2xl">
              <p className="eyebrow">Photo album</p>
              <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
                Our photo album is being assembled.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-[17px]">
                We are gathering authentic photographs of the library, its programmes and its
                people. As they arrive, they will be added to this album.
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {placeholderFrames.map((frame) => (
                <div key={frame.label} className="placeholder-frame aspect-[4/3] p-6">
                  <Camera
                    size={24}
                    aria-hidden="true"
                    className="absolute left-6 top-6 text-terracotta"
                  />
                  <span className="relative mb-3 inline-flex w-fit items-center rounded-full bg-terracotta px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-forest-deep">
                    Photo coming soon
                  </span>
                  <h3 className="relative font-serif text-xl font-bold text-cream">
                    {frame.label}
                  </h3>
                  <p className="relative mt-1 text-sm text-cream/65">{frame.note}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-line bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <h2 className="font-serif text-xl font-bold text-forest-deep">
                  A note on our images
                </h2>
                <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
                  Images elsewhere on this site are illustrations and are labelled as such.
                  Authentic photographs will appear in this gallery once the library provides
                  them.
                </p>
              </div>
              <Link href="/news" className="btn btn-outline shrink-0">
                News &amp; stories
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </>
        )}
      </section>

      <CtaBand
        eyebrow="Share with us"
        title="Have photos of the library to share?"
        body="If you have photographs from a programme, event or visit, the library team would love to hear from you."
        primary={{ href: '/contact', label: 'Get in touch' }}
        secondary={{ href: '/library', label: 'Explore our library' }}
      />
    </main>
  )
}
