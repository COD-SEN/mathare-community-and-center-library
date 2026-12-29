import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BookOpen } from 'lucide-react'
import type { Story } from '@/lib/content'
import { formatDate } from '@/lib/format'

export function StoryCard({ story }: { story: Story }) {
  const date = formatDate(story.date)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white transition-shadow duration-300 hover:shadow-[0_22px_44px_-28px_rgba(18,44,33,0.45)]">
      <Link href={`/news/${story.slug}`} className="flex h-full flex-col">
        {story.image ? (
          <div className="relative aspect-[16/9] overflow-hidden bg-cream-deep">
            <Image
              src={story.image}
              alt={story.title}
              fill
              sizes="(min-width: 1024px) 560px, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
        ) : (
          <div className="placeholder-frame aspect-[16/9] p-5">
            <BookOpen size={26} aria-hidden="true" className="relative text-terracotta" />
          </div>
        )}

        <div className="flex flex-1 flex-col p-6">
          {date && (
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-forest-mid">
              {date}
            </p>
          )}
          <h3 className="mt-2 font-serif text-xl font-bold leading-snug text-forest-deep">
            {story.title}
          </h3>
          {story.description && (
            <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{story.description}</p>
          )}
          <span className="link-arrow mt-5 text-sm">
            Read story
            <ArrowRight size={15} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  )
}
