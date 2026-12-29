import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Content } from 'v0-cms/react'
import { Breadcrumbs } from '@/components/site/breadcrumbs'
import { CtaBand } from '@/components/site/cta-band'
import { getStories, getStory } from '@/lib/content'
import { formatDate } from '@/lib/format'
import { pageMetadata } from '@/lib/metadata'
import { SITE_URL, site } from '@/lib/site'

type StoryPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const stories = await getStories()
  return stories.map((story) => ({ slug: story.slug }))
}

export async function generateMetadata({ params }: StoryPageProps): Promise<Metadata> {
  const { slug } = await params
  const story = await getStory(slug)
  if (!story) return { title: 'Story not found' }

  return pageMetadata({
    title: story.title,
    description: story.description ?? `A story from ${site.name}.`,
    path: `/news/${story.slug}`,
    type: 'article',
    publishedTime: story.date ? `${story.date}T00:00:00.000Z` : undefined,
  })
}

export default async function StoryPage({ params }: StoryPageProps) {
  const { slug } = await params
  const story = await getStory(slug)
  if (!story) notFound()

  const date = formatDate(story.date)
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: story.title,
    ...(story.description ? { description: story.description } : {}),
    ...(story.date ? { datePublished: story.date, dateModified: story.date } : {}),
    mainEntityOfPage: `${SITE_URL}/news/${story.slug}`,
    author: story.author
      ? { '@type': 'Person', name: story.author }
      : { '@type': 'Organization', name: site.name },
    publisher: { '@type': 'Organization', name: site.name },
    ...(story.image ? { image: [`${SITE_URL}${story.image}`] } : {}),
  }

  return (
    <main>
      <section className="on-dark relative isolate overflow-hidden bg-forest-deep text-cream">
        <div className="shelf-lines pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="container py-12 sm:py-16">
          <Breadcrumbs
            items={[{ label: 'News & Stories', href: '/news' }, { label: story.title }]}
          />
          <p className="eyebrow eyebrow-on-dark mt-7">{date || 'News & Stories'}</p>
          <h1 className="mt-4 max-w-4xl font-serif text-[2.1rem] font-bold leading-[1.12] text-cream sm:text-5xl">
            {story.title}
          </h1>
          {story.description && (
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream/80 sm:text-lg">
              {story.description}
            </p>
          )}
          {story.author && (
            <p className="mt-4 text-sm text-cream/80">By {story.author}</p>
          )}
        </div>
      </section>

      <article className="container py-14 sm:py-16">
        <div className="mx-auto max-w-3xl">
          {story.image && (
            <div className="relative mb-8 aspect-[16/9] overflow-hidden rounded-2xl border border-line bg-cream-deep">
              <Image
                src={story.image}
                alt={story.title}
                fill
                sizes="(min-width: 768px) 768px, 100vw"
                preload
                className="object-cover"
              />
            </div>
          )}

          {story.body.trim() ? (
            <Content markdown={story.body} className="prose-site" />
          ) : (
            <p className="text-base leading-relaxed text-ink-soft">
              The full story will be published here soon.
            </p>
          )}

          {story.tags.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2" aria-label="Story tags">
              {story.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-ink-soft"
                >
                  {tag}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-10 border-t border-line pt-8">
            <Link href="/news" className="link-arrow">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to news &amp; stories
            </Link>
          </div>
        </div>
      </article>

      <CtaBand />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c') }}
      />
    </main>
  )
}
