import Link from 'next/link'
import { ArrowRight, BookOpen, PenLine } from 'lucide-react'
import { CtaBand } from '@/components/site/cta-band'
import { PageHero } from '@/components/site/page-hero'
import { FeaturedStory } from '@/components/stories/featured-story'
import { StoryCard } from '@/components/stories/story-card'
import { managedPageMetadata } from '@/lib/metadata'
import { relationshipOptions } from '@/lib/stories'
import { getFeaturedPublishedStory, getPublishedStorySummaries } from '@/lib/stories-server'

export const dynamic = 'force-dynamic'

export function generateMetadata() {
  return managedPageMetadata({
    seoKey: 'stories',
    title: 'Our Stories',
    description:
      'Personal stories from the students, alumni, volunteers, educators, neighbours and friends whose lives are part of Mathare Community Centre Library in Mathare, Nairobi.',
    path: '/stories',
  })
}

export default async function OurStoriesPage() {
  const [summaries, featured] = await Promise.all([
    getPublishedStorySummaries(),
    getFeaturedPublishedStory(),
  ])

  const lead = featured ?? summaries[0] ?? null
  const others = summaries.filter((story) => story.id !== lead?.id)

  return (
    <main>
      <PageHero
        eyebrow="Our Stories"
        title="The library, told by the people who know it."
        lede="Students, alumni, volunteers, educators, neighbours and friends — every one of them carries a piece of this library's story. Read their experiences in their own words, and add yours."
        breadcrumbs={[{ label: 'Our Stories' }]}
      >
        <Link href="/stories/share" className="btn btn-primary">
          <PenLine size={16} aria-hidden="true" />
          Share your story
        </Link>
        {lead && (
          <Link href={`/stories/${lead.slug}`} className="btn btn-outline-cream">
            Read the featured story
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </PageHero>

      {lead ? (
        <>
          <section aria-label="Featured story" className="container py-14 sm:py-20">
            <p className="eyebrow">In the spotlight</p>
            <div className="mt-8">
              <FeaturedStory story={lead} />
            </div>
          </section>

          {others.length > 0 && (
            <section aria-labelledby="more-stories-heading" className="border-y border-line bg-mist">
              <div className="container py-14 sm:py-20">
                <p className="eyebrow">More voices</p>
                <h2
                  id="more-stories-heading"
                  className="mt-4 max-w-xl font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl"
                >
                  Every story adds a shelf.
                </h2>
                <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {others.map((story) => (
                    <StoryCard key={story.id} story={story} />
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      ) : (
        <section className="container py-14 sm:py-20">
          <div className="mx-auto max-w-2xl rounded-2xl border border-dashed border-line bg-white p-8 text-center sm:p-12">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-forest text-cream">
              <BookOpen size={24} aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-serif text-3xl font-bold leading-tight text-forest-deep">
              The first story is waiting to be written.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-soft">
              Our Stories is a new home for the memories, milestones and connections that make up
              Mathare Community Centre Library. The inaugural featured story will be published
              here soon — and if the library is part of your life, it could be yours.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/stories/share" className="btn btn-primary">
                <PenLine size={16} aria-hidden="true" />
                Share your story
              </Link>
              <Link href="/about" className="btn btn-outline">
                About the library
              </Link>
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="who-shares-heading" className="border-t border-line bg-white">
        <div className="container grid gap-8 py-12 lg:grid-cols-[0.85fr_1.35fr] lg:items-center lg:gap-14">
          <div>
            <p className="eyebrow">Whose stories live here</p>
            <h2
              id="who-shares-heading"
              className="mt-4 font-serif text-2xl font-bold leading-tight text-forest-deep sm:text-3xl"
            >
              Every part of the library family.
            </h2>
          </div>
          <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {relationshipOptions.map((option) => (
              <li
                key={option.value}
                className="flex gap-3 border-b border-line/70 pb-4 text-[15px] leading-snug text-ink"
              >
                <span
                  aria-hidden="true"
                  className="mt-[7px] size-2 shrink-0 rounded-sm bg-terracotta"
                />
                <span>
                  <span className="font-semibold text-forest-deep">{option.label}.</span>{' '}
                  <span className="text-ink-soft">{option.prompt}.</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand
        eyebrow="Your turn"
        title="You carry a piece of this library's story."
        body="Whether you learned to read here, taught a class, volunteered a Saturday or found a quiet place to study — your experience belongs in Our Stories."
        primary={{ href: '/stories/share', label: 'Share your story' }}
        secondary={{ href: '/about', label: 'About the library' }}
      />
    </main>
  )
}
