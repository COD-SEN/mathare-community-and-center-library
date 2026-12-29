import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, PenLine } from 'lucide-react'
import { Content } from 'v0-cms/react'
import { Breadcrumbs } from '@/components/site/breadcrumbs'
import { CtaBand } from '@/components/site/cta-band'
import { StoryCard, coverAltText } from '@/components/stories/story-card'
import { formatDate } from '@/lib/format'
import { pageMetadata } from '@/lib/metadata'
import { SITE_URL, site } from '@/lib/site'
import { relationshipLabel } from '@/lib/stories'
import { getMorePublishedStories, getPublishedStoryBySlug } from '@/lib/stories-server'

export const dynamic = 'force-dynamic'

type StoryPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: StoryPageProps): Promise<Metadata> {
  const { slug } = await params
  const story = await getPublishedStoryBySlug(slug)
  if (!story) return { title: 'Story not found' }

  return pageMetadata({
    title: `${story.title} — ${story.fullName}`,
    description:
      story.excerpt || `A community story shared by ${story.fullName} with ${site.name}.`,
    path: `/stories/${story.slug}`,
    type: 'article',
    publishedTime: `${story.publicationDate}T00:00:00.000Z`,
    modifiedTime: story.updatedAt,
  })
}

export default async function StoryPage({ params }: StoryPageProps) {
  const { slug } = await params
  const story = await getPublishedStoryBySlug(slug)
  if (!story) notFound()

  const date = formatDate(story.publicationDate)
  const moreStories = await getMorePublishedStories(story.slug, 3)
  const connection = relationshipLabel(story.relationshipKey)

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: story.title,
    ...(story.excerpt ? { description: story.excerpt } : {}),
    datePublished: story.publicationDate,
    dateModified: story.updatedAt,
    mainEntityOfPage: `${SITE_URL}/stories/${story.slug}`,
    author: { '@type': 'Person', name: story.fullName },
    publisher: { '@type': 'Organization', name: site.name },
    ...(story.coverImageUrl ? { image: [story.coverImageUrl] } : {}),
  }

  return (
    <main>
      <article>
        <header className="on-dark relative isolate overflow-hidden bg-forest-deep text-cream">
          <div className="shelf-lines pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
          <div className="container py-12 sm:py-16 lg:py-20">
            <Breadcrumbs items={[{ label: 'Our Stories', href: '/stories' }, { label: story.title }]} />

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              {story.isFeatured && <span className="pill-label">Featured story</span>}
              <span className="inline-flex items-center rounded-full border border-line-dark bg-cream/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-cream/90">
                {connection}
              </span>
            </div>

            <h1 className="mt-5 max-w-4xl font-serif text-[2.15rem] font-bold leading-[1.1] tracking-[-0.015em] text-cream sm:text-5xl lg:text-[3.4rem]">
              {story.title}
            </h1>

            {story.excerpt && (
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream/85 sm:text-lg">
                {story.excerpt}
              </p>
            )}

            <p className="mt-7 text-[15px] leading-relaxed text-cream">
              Story by <span className="font-semibold">{story.fullName}</span>
              <span className="text-cream/75"> · {story.relationship}</span>
            </p>
            {date && <p className="mt-1 text-sm text-cream/75">Published {date}</p>}
          </div>
        </header>

        <div className="container py-12 sm:py-16">
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-14">
            <div className="min-w-0">
              {story.coverImageUrl && (
                <figure className="mb-9">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-cream-deep">
                    <Image
                      src={story.coverImageUrl}
                      alt={coverAltText(story)}
                      fill
                      priority
                      sizes="(min-width: 1024px) 760px, 100vw"
                      className="object-cover"
                    />
                  </div>
                </figure>
              )}

              {story.body.trim() ? (
                <Content markdown={story.body} className="prose-site story-prose" />
              ) : (
                <p className="text-base leading-relaxed text-ink-soft">
                  The full story will be published here soon.
                </p>
              )}

              {story.photos.length > 0 && (
                <section aria-labelledby="story-photos-heading" className="mt-12 border-t border-line pt-10">
                  <p className="eyebrow">Photographs</p>
                  <h2
                    id="story-photos-heading"
                    className="mt-3 font-serif text-2xl font-bold leading-tight text-forest-deep"
                  >
                    Moments from {story.fullName.split(/\s+/)[0]}&apos;s story.
                  </h2>

                  <div className="mt-6 grid gap-6">
                    {story.photos.map((photo, index) => (
                      <figure key={photo.id}>
                        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-cream-deep">
                          <Image
                            src={photo.imageUrl}
                            alt={
                              photo.altText ||
                              photo.caption ||
                              `Photograph ${index + 1} shared with ${story.fullName}'s story.`
                            }
                            fill
                            sizes="(min-width: 1024px) 760px, 100vw"
                            className="object-cover"
                          />
                        </div>
                        {photo.caption && (
                          <figcaption className="mt-2.5 text-sm leading-relaxed text-ink-soft">
                            {photo.caption}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                </section>
              )}

              <div className="mt-12 border-t border-line pt-8">
                <Link href="/stories" className="link-arrow">
                  <ArrowLeft size={16} aria-hidden="true" />
                  Back to Our Stories
                </Link>
              </div>
            </div>

            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-2xl border border-line border-t-[3px] border-t-terracotta bg-white p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-mid">
                  This story belongs to
                </p>
                <p className="mt-2 font-serif text-xl font-bold leading-snug text-forest-deep">
                  {story.fullName}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{story.relationship}</p>
                {date && (
                  <p className="mt-4 border-t border-line pt-3 text-sm text-ink-soft">
                    Published {date}
                  </p>
                )}
                <Link href="/stories/share" className="btn btn-outline btn-sm mt-5 w-full">
                  <PenLine size={14} aria-hidden="true" />
                  Share your story
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </article>

      {moreStories.length > 0 && (
        <section aria-labelledby="more-stories-heading" className="border-y border-line bg-mist">
          <div className="container py-14 sm:py-16">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Keep reading</p>
                <h2
                  id="more-stories-heading"
                  className="mt-3 font-serif text-3xl font-bold leading-tight text-forest-deep"
                >
                  More stories from the community.
                </h2>
              </div>
              <Link href="/stories" className="link-arrow shrink-0 text-sm">
                All stories
              </Link>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {moreStories.map((item) => (
                <StoryCard key={item.id} story={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand
        eyebrow="Your turn"
        title="Every story adds a shelf."
        body="If the library is part of your life, we would love to hear about it. Share your memories, achievements and connection with the community."
        primary={{ href: '/stories/share', label: 'Share your story' }}
        secondary={{ href: '/stories', label: 'Read more stories' }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c') }}
      />
    </main>
  )
}
