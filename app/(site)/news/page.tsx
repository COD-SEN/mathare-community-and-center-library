import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, CalendarDays, MapPin, Newspaper } from 'lucide-react'
import { PageHero } from '@/components/site/page-hero'
import { StoryCard } from '@/components/site/story-card'
import { getStories } from '@/lib/content'
import { getPublishedAnnouncements, getPublishedEvents } from '@/lib/cms/public'
import { formatDate } from '@/lib/format'
import { managedPageMetadata } from '@/lib/metadata'

export function generateMetadata() {
  return managedPageMetadata({
    seoKey: 'news',
    title: 'News & Updates',
    description:
      'News, announcements and updates from Mathare Community Centre Library in Mathare, Nairobi.',
    path: '/news',
  })
}

function eventDateTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default async function NewsPage() {
  const [stories, announcements, events] = await Promise.all([
    getStories(),
    getPublishedAnnouncements(6),
    getPublishedEvents(6),
  ])

  const now = Date.now()
  const upcomingEvents = events
    .filter((event) => event.status === 'published' && new Date(event.starts_at).getTime() >= now)
    .sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime())
  const pastEvents = events.filter(
    (event) => event.status === 'completed' || new Date(event.starts_at).getTime() < now,
  )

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

      {announcements.length > 0 && (
        <section aria-labelledby="news-announcements-title" className="border-y border-line bg-white">
          <div className="container py-16 sm:py-20">
            <div className="max-w-2xl">
              <p className="eyebrow">Announcements</p>
              <h2
                id="news-announcements-title"
                className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl"
              >
                Community announcements.
              </h2>
            </div>
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {announcements.map((announcement) => (
                <li
                  key={announcement.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-line bg-cream"
                >
                  {announcement.image_url && (
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-cream-deep">
                      <Image
                        src={announcement.image_url}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 33vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-xs font-semibold text-ink-soft">
                      {announcement.published_at ? formatDate(announcement.published_at) : 'Announcement'}
                    </p>
                    <h3 className="mt-1.5 font-serif text-xl font-bold leading-snug text-forest-deep">
                      {announcement.title}
                    </h3>
                    <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">
                      {announcement.content}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {(upcomingEvents.length > 0 || pastEvents.length > 0) && (
        <section aria-labelledby="news-events-title" className="container py-16 sm:py-20">
          <div className="max-w-2xl">
            <p className="eyebrow">Events</p>
            <h2
              id="news-events-title"
              className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl"
            >
              What&apos;s happening at the library.
            </h2>
          </div>

          {upcomingEvents.length > 0 && (
            <div className="mt-10">
              <h3 className="font-serif text-2xl font-bold text-forest-deep">Upcoming events</h3>
              <ul className="mt-5 grid gap-5 md:grid-cols-2">
                {upcomingEvents.map((event) => (
                  <li
                    key={event.id}
                    className="grid gap-4 overflow-hidden rounded-xl border border-line bg-white sm:grid-cols-[180px_1fr]"
                  >
                    {event.image_url ? (
                      <div className="relative min-h-44 w-full overflow-hidden bg-cream-deep sm:h-full">
                        <Image
                          src={event.image_url}
                          alt={`Poster for ${event.title}`}
                          fill
                          sizes="180px"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="grid min-h-40 place-items-center bg-cream-deep text-forest">
                        <CalendarDays size={28} aria-hidden="true" />
                      </div>
                    )}
                    <div className="p-5 sm:pl-1">
                      <p className="text-xs font-bold uppercase tracking-[0.12em] text-terracotta-dark">
                        {eventDateTime(event.starts_at)}
                      </p>
                      <h4 className="mt-1.5 font-serif text-xl font-bold leading-snug text-forest-deep">
                        {event.title}
                      </h4>
                      {event.location && (
                        <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-ink-soft">
                          <MapPin size={14} aria-hidden="true" />
                          {event.location}
                        </p>
                      )}
                      {(event.excerpt || event.description) && (
                        <p className="mt-2 line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                          {event.excerpt || event.description}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {pastEvents.length > 0 && (
            <div className="mt-12">
              <h3 className="font-serif text-2xl font-bold text-forest-deep">Past events</h3>
              <ul className="mt-5 grid gap-3">
                {pastEvents.map((event) => (
                  <li
                    key={event.id}
                    className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 rounded-xl border border-line bg-cream px-5 py-3.5"
                  >
                    <span className="font-semibold text-forest-deep">{event.title}</span>
                    <span className="text-sm text-ink-soft">
                      {eventDateTime(event.starts_at)}
                      {event.location ? ` · ${event.location}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </main>
  )
}
