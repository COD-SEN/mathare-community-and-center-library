import type { Metadata } from 'next'
import Link from 'next/link'
import { Phone, Send } from 'lucide-react'
import { PageHero } from '@/components/site/page-hero'
import { ShareStoryForm } from '@/components/stories/share-story-form'
import { pageMetadata } from '@/lib/metadata'
import { site } from '@/lib/site'
import { relationshipOptions } from '@/lib/stories'

export const metadata: Metadata = pageMetadata({
  title: 'Share your story',
  description:
    'Share your experience, memories, achievements and connection with Mathare Community Centre Library. Submissions are reviewed by the library team before publication.',
  path: '/stories/share',
})

const steps = [
  {
    title: 'You send your story',
    text: 'Your story and photograph go privately to the library team. Nothing is public yet.',
  },
  {
    title: 'The library team reads it',
    text: 'We may email you to confirm details, check a photograph or ask a question.',
  },
  {
    title: 'With your permission, it is published',
    text: 'Approved stories appear on Our Stories, and sometimes in the homepage Our Stories section.',
  },
]

export default function ShareStoryPage() {
  return (
    <main>
      <PageHero
        eyebrow="Our Stories"
        title="Share your story."
        lede="Every person who has passed through Mathare Community Centre Library carries something from it — a memory, a skill, a friendship, a turning point. Tell us yours."
        breadcrumbs={[{ label: 'Our Stories', href: '/stories' }, { label: 'Share your story' }]}
      >
        <Link href="/stories" className="btn btn-outline-cream">
          Read stories from the community
        </Link>
      </PageHero>

      <section className="container py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-12">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="eyebrow">What happens next</p>
            <h2 className="mt-4 font-serif text-2xl font-bold leading-tight text-forest-deep sm:text-3xl">
              From your hands to the shelf.
            </h2>

            <ol className="mt-6 grid gap-4">
              {steps.map((step, index) => (
                <li key={step.title} className="index-card p-5 pt-8">
                  <span className="grid size-8 place-items-center rounded-full bg-forest font-serif text-sm font-bold text-cream">
                    {index + 1}
                  </span>
                  <h3 className="mt-3 font-serif text-lg font-bold text-forest-deep">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">{step.text}</p>
                </li>
              ))}
            </ol>

            <div className="mt-6 rounded-2xl border border-line bg-white p-5">
              <h3 className="font-serif text-lg font-bold text-forest-deep">
                Who can share a story?
              </h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {relationshipOptions.map((option) => (
                  <li
                    key={option.value}
                    className="rounded-full border border-line bg-cream px-3 py-1 text-xs font-medium text-ink-soft"
                  >
                    {option.label}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 rounded-2xl border border-line bg-cream p-5 text-[15px] leading-relaxed text-ink-soft">
              <p className="font-semibold text-forest-deep">Prefer to talk it through?</p>
              <p className="mt-1.5">
                Visit the library or contact the team and we will help you put your story
                together.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <a href={site.phoneHref} className="link-arrow">
                  <Phone size={15} aria-hidden="true" />
                  {site.phone}
                </a>
                <Link href="/contact" className="link-arrow">
                  <Send size={15} aria-hidden="true" />
                  Contact the library
                </Link>
              </div>
            </div>
          </div>

          <ShareStoryForm />
        </div>
      </section>
    </main>
  )
}
