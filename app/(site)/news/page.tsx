import Link from 'next/link'
import { ArrowRight, Newspaper } from 'lucide-react'
import { PageHero } from '@/components/site/page-hero'
import { StoryCard } from '@/components/site/story-card'
import { getStories } from '@/lib/content'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata({
  title: 'News & Updates',
  description:
    'News, announcements and updates from Mathare Community Centre Library in Mathare, Nairobi.',
  path: '/news',
})

export default async function NewsPage() {
  const stories = await getStories()

  return (
    <main>
      <PageHero
        eyebrow="News & Updates"
        title="What's new at the library."
        lede="Announcements, programme updates and news from Mathare Community Centre Library. Looking for personal stories from the community? Visit Our Stories."
        breadcrumbs={[{ label: 'News & Updates' }]}
      >
        <Link href="/stories" className="btn btn-primary">
          Read Our Stories
        </Link>
      </PageHero>

      <section className="container py-16 sm:py-20">
        {stories.length > 0 ? (
          <>
            <div className="max-w-2xl">
              <p className="eyebrow">Latest</p>
              <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
                From the library to you.
              </h2>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {stories.map((story) => (
                <StoryCard key={story.slug} story={story} />
              ))}
            </div>
          </>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="placeholder-frame min-h-[320px] p-8 sm:p-10">
              <Newspaper
                size={26}
                aria-hidden="true"
                className="absolute left-8 top-8 text-terracotta"
              />
              <span className="relative mb-4 inline-flex w-fit items-center rounded-full bg-terracotta px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-accent-foreground">
                Coming soon
              </span>
              <h2 className="relative font-serif text-3xl font-bold leading-tight text-cream sm:text-4xl">
                The first chapter is on its way.
              </h2>
              <p className="relative mt-3 max-w-md text-[15px] leading-relaxed text-cream/80">
                News, updates and stories from the library will be published here as they happen.
                Check back soon, or get in touch to share a story idea.
              </p>
            </div>

            <div className="flex flex-col gap-6">
              <div className="index-card p-6 pt-9">
                <h2 className="font-serif text-xl font-bold text-forest-deep">
                  What will appear here
                </h2>
                <ul className="mt-4 grid gap-3 text-[15px] text-ink-soft">
                  {[
                    'Library news and announcements',
                    'Stories from learners and the community',
                    'Updates from programmes and partners',
                  ].map((item) => (
                    <li key={item} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-[8px] size-2 shrink-0 rounded-sm bg-terracotta"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-1 flex-col justify-between rounded-xl border border-line bg-white p-6">
                <p className="text-[15px] leading-relaxed text-ink-soft">
                  Have a story to share? Add it to Our Stories and the library team will be in
                  touch.
                </p>
                <Link href="/stories/share" className="link-arrow mt-4">
                  Share your story
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
