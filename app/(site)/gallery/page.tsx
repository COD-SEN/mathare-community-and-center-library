import { GalleryBrowser } from '@/components/gallery/gallery-browser'
import { CtaBand } from '@/components/site/cta-band'
import { PageHero } from '@/components/site/page-hero'
import { getGalleryItems } from '@/lib/content'
import { managedPageMetadata } from '@/lib/metadata'

export function generateMetadata() {
  return managedPageMetadata({
    seoKey: 'gallery',
    title: 'Gallery',
    description:
      'Authentic photographs of Mathare Community Centre Library in Mathare, Nairobi — the building, reading sessions, computer training, volunteers, partners and the library it took to build.',
    path: '/gallery',
  })
}

export default async function GalleryPage() {
  const items = await getGalleryItems()

  const photos = items.map((item) => ({
    slug: item.slug,
    title: item.title,
    image: item.image,
    caption: item.caption,
    category: item.category,
  }))

  return (
    <main>
      <PageHero
        eyebrow="Gallery"
        title="Scenes from the library."
        lede="Authentic photographs of Mathare Community Centre Library — its building, its learners, its volunteers and the programmes that run inside it."
        breadcrumbs={[{ label: 'Gallery' }]}
      />

      <section className="container py-16 sm:py-20">
        <div className="max-w-2xl">
          <p className="eyebrow">Photo album</p>
          <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
            Inside Mathare Community Centre Library.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-[17px]">
            Every photograph below was supplied by the library and shows the real building,
            people and activities in Mathare. Filter by category, then open any photograph for a
            larger view and its caption.
          </p>
        </div>

        {photos.length > 0 ? (
          <GalleryBrowser photos={photos} />
        ) : (
          <p className="mt-8 rounded-xl border border-dashed border-forest-mid/35 bg-cream p-6 text-[15px] text-ink-soft">
            Photographs of the library will appear here as they are provided.
          </p>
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
