import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Quote } from 'lucide-react'
import { formatDate } from '@/lib/format'
import { relationshipLabel, type StorySummary } from '@/lib/stories'
import { coverAltText } from './story-card'

/**
 * Large editorial spread for the community story currently holding the
 * featured spot at the top of Our Stories.
 */
export function FeaturedStory({ story }: { story: StorySummary }) {
  const date = formatDate(story.publicationDate)
  const firstName = story.fullName.split(/\s+/)[0] || story.fullName
  const href = `/stories/${story.slug}`

  return (
    <article className="grid items-center gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
      <figure className="min-w-0">
        {story.coverImageUrl ? (
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-cream-deep shadow-brand-card sm:aspect-[4/5]">
            <Image
              src={story.coverImageUrl}
              alt={coverAltText(story)}
              fill
              priority
              sizes="(min-width: 1024px) 580px, 100vw"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="placeholder-frame aspect-[4/3] p-8 sm:aspect-[4/5] lg:min-h-[520px]">
            <Quote size={34} aria-hidden="true" className="relative text-terracotta" />
            <p className="relative mt-3 font-serif text-2xl font-bold leading-tight text-cream sm:text-3xl">
              {story.fullName}
            </p>
            <p className="relative mt-1 text-sm text-cream/80">{story.relationship}</p>
          </div>
        )}
      </figure>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          {story.isFeatured && <span className="pill-label">Featured story</span>}
          <span className="inline-flex items-center rounded-full border border-line bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-forest-mid">
            {relationshipLabel(story.relationshipKey)}
          </span>
        </div>

        <h2 className="mt-5 font-serif text-3xl font-bold leading-[1.12] tracking-[-0.01em] text-forest-deep sm:text-4xl lg:text-[2.7rem]">
          <Link href={href} className="transition-colors hover:text-forest-mid">
            {story.title}
          </Link>
        </h2>

        {story.excerpt && (
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">{story.excerpt}</p>
        )}

        <p className="mt-6 text-[15px] leading-relaxed text-ink">
          <span className="font-semibold text-forest-deep">{story.fullName}</span>
          <span className="text-ink-soft"> · {story.relationship}</span>
        </p>
        {date && <p className="mt-1 text-sm text-ink-soft">Published {date}</p>}

        <Link href={href} className="btn btn-primary mt-8">
          Read {firstName}&apos;s story
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
