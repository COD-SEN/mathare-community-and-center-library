import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, PenLine, Quote } from 'lucide-react'
import { formatDate } from '@/lib/format'
import { relationshipLabel, type StorySummary } from '@/lib/stories'

function portraitAlt(story: StorySummary) {
  return (
    story.coverImageAlt ||
    `Photograph shared with ${story.fullName}'s story, “${story.title}”.`
  )
}

function LeadStory({ story }: { story: StorySummary }) {
  const date = formatDate(story.publicationDate)
  const firstName = story.fullName.split(/\s+/)[0] || story.fullName
  const href = `/stories/${story.slug}`

  return (
    <article className="grid h-full overflow-hidden rounded-2xl border border-line bg-cream md:grid-cols-[1.02fr_0.98fr]">
      <Link
        href={href}
        className="relative block aspect-[4/3] overflow-hidden bg-cream-deep md:aspect-auto md:h-full md:min-h-[300px]"
        aria-label={`Read ${story.fullName}'s story: ${story.title}`}
        tabIndex={-1}
      >
        {story.coverImageUrl ? (
          <Image
            src={story.coverImageUrl}
            alt={portraitAlt(story)}
            fill
            sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
            style={{ objectPosition: 'center top' }}
            className="object-cover"
          />
        ) : (
          <span className="absolute inset-0 flex flex-col justify-end bg-forest-deep p-6">
            <Quote size={28} aria-hidden="true" className="text-accent-on-dark" />
            <span className="mt-3 font-serif text-xl font-bold text-cream">{story.fullName}</span>
          </span>
        )}
      </Link>

      <div className="flex flex-col p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          {story.isFeatured && <span className="pill-label">Featured story</span>}
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-mid">
            {relationshipLabel(story.relationshipKey)}
          </span>
        </div>

        <h3 className="mt-3 font-serif text-2xl font-bold leading-snug text-forest-deep sm:text-[1.7rem]">
          <Link href={href} className="transition-colors hover:text-forest-mid">
            {story.title}
          </Link>
        </h3>

        {story.excerpt && (
          <p className="mt-3 line-clamp-5 text-[15px] leading-relaxed text-ink-soft">
            {story.excerpt}
          </p>
        )}

        <div className="mt-auto pt-6">
          <p className="text-sm font-semibold text-forest-deep">{story.fullName}</p>
          {date && <p className="mt-0.5 text-xs text-ink-soft">Published {date}</p>}
          <Link href={href} className="link-arrow mt-4 text-sm">
            Read {firstName}&apos;s story
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  )
}

function CompactStory({ story }: { story: StorySummary }) {
  const href = `/stories/${story.slug}`

  return (
    <article className="group flex items-center gap-4 rounded-2xl border border-line bg-cream p-4 transition-shadow duration-300 hover:shadow-brand-card">
      <Link
        href={href}
        className="relative block size-20 shrink-0 overflow-hidden rounded-xl bg-cream-deep"
        aria-hidden="true"
        tabIndex={-1}
      >
        {story.coverImageUrl ? (
          <Image
            src={story.coverImageUrl}
            alt=""
            fill
            sizes="80px"
            style={{ objectPosition: 'center top' }}
            className="object-cover"
          />
        ) : (
          <span className="grid size-full place-items-center bg-forest-deep text-accent-on-dark">
            <Quote size={22} aria-hidden="true" />
          </span>
        )}
      </Link>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-forest-mid">
          {relationshipLabel(story.relationshipKey)}
        </p>
        <h3 className="mt-1 font-serif text-base font-bold leading-snug text-forest-deep">
          <Link href={href} className="transition-colors hover:text-forest-mid">
            {story.title}
          </Link>
        </h3>
        <p className="mt-1 truncate text-xs text-ink-soft">{story.fullName}</p>
      </div>
    </article>
  )
}

/**
 * Homepage section controlled from the administrator dashboard
 * ("Show on the homepage" on each published story).
 */
export function HomeStories({ stories }: { stories: StorySummary[] }) {
  if (stories.length === 0) return null

  const [lead, ...rest] = stories

  return (
    <section aria-labelledby="home-stories-title" className="border-t border-line bg-white">
      <div className="container py-16 sm:py-20">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Our Stories</p>
            <h2
              id="home-stories-title"
              className="mt-4 max-w-xl font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl"
            >
              In their own words.
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-soft sm:text-[17px]">
              Students, alumni, volunteers, educators and neighbours share what Mathare Community
              Centre Library means to them.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-3">
            <Link href="/stories" className="link-arrow">
              All stories
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.22fr_0.88fr]">
          <LeadStory story={lead} />

          <div className="flex flex-col gap-6">
            {rest.slice(0, 2).map((story) => (
              <CompactStory key={story.id} story={story} />
            ))}

            <div className="on-dark relative isolate flex flex-1 flex-col justify-between overflow-hidden rounded-2xl bg-forest-deep p-6 text-cream sm:p-7">
              <div className="shelf-lines pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
              <div>
                <p className="eyebrow eyebrow-on-dark">Your story</p>
                <h3 className="mt-3 font-serif text-2xl font-bold leading-tight text-cream">
                  Is the library part of your story?
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-cream/80">
                  Add your memories, milestones and achievements to Our Stories. Submissions are
                  reviewed by the library team before they are published.
                </p>
              </div>
              <Link href="/stories/share" className="btn btn-primary btn-sm mt-6 w-fit">
                <PenLine size={15} aria-hidden="true" />
                Share your story
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
