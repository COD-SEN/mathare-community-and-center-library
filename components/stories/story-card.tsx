import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Quote } from 'lucide-react'
import { formatDate } from '@/lib/format'
import { relationshipLabel, type StorySummary } from '@/lib/stories'

export function coverAltText(story: Pick<StorySummary, 'coverImageAlt' | 'fullName' | 'title'>) {
  return (
    story.coverImageAlt ||
    `Photograph shared with ${story.fullName}'s story, “${story.title}”.`
  )
}

export function StoryCard({ story }: { story: StorySummary }) {
  const date = formatDate(story.publicationDate)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow duration-300 hover:shadow-brand-card">
      <Link href={`/stories/${story.slug}`} className="flex h-full flex-col">
        {story.coverImageUrl ? (
          <div className="relative aspect-[4/3] overflow-hidden bg-cream-deep">
            <Image
              src={story.coverImageUrl}
              alt={coverAltText(story)}
              fill
              sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
        ) : (
          <div className="placeholder-frame aspect-[4/3] p-5">
            <Quote size={26} aria-hidden="true" className="relative text-terracotta" />
            <p className="relative mt-2 font-serif text-lg font-bold leading-snug text-cream">
              {story.fullName}
            </p>
          </div>
        )}

        <div className="flex flex-1 flex-col p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-mid">
            {relationshipLabel(story.relationshipKey)}
          </p>
          <h3 className="mt-2 font-serif text-xl font-bold leading-snug text-forest-deep">
            {story.title}
          </h3>
          {story.excerpt && (
            <p className="mt-2.5 line-clamp-3 text-[15px] leading-relaxed text-ink-soft">
              {story.excerpt}
            </p>
          )}

          <div className="mt-auto pt-5">
            <div className="flex items-end justify-between gap-3 border-t border-line pt-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-forest-deep">{story.fullName}</p>
                {date && <p className="mt-0.5 text-xs text-ink-soft">{date}</p>}
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-forest">
                Read
                <ArrowRight
                  size={15}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  )
}
