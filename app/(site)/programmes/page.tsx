import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { CtaBand } from '@/components/site/cta-band'
import { PageHero } from '@/components/site/page-hero'
import { ProgrammeCard } from '@/components/site/programme-card'
import { getProgrammes } from '@/lib/content'
import { managedPageMetadata } from '@/lib/metadata'

export function generateMetadata() {
  return managedPageMetadata({
    seoKey: 'programmes',
    title: 'Programmes',
    description:
      'Explore the four programmes at Mathare Community Centre Library: Read to Rise, Tech for Tomorrow, Mind Masters and The Next Generation.',
    path: '/programmes',
  })
}

export default async function ProgrammesPage() {
  const programmes = await getProgrammes()

  return (
    <main>
      <PageHero
        eyebrow="Programmes"
        title="Four ways to learn, play and grow at the library."
        lede="Our programmes run at the library in Mathare. Get in touch to ask about joining, or to arrange a visit for a group."
        breadcrumbs={[{ label: 'Programmes' }]}
      >
        <Link href="/contact?topic=programmes" className="btn btn-primary">
          Ask about programmes
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
        <Link href="/get-involved#volunteer" className="btn btn-outline-cream">
          Volunteer with us
        </Link>
      </PageHero>

      <section className="container py-16 sm:py-20">
        <div className="max-w-2xl">
          <p className="eyebrow">What we run</p>
          <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
            Learning that meets people where they are.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-[17px]">
            From a first chapter to a first line of code, each programme at Mathare Community
            Centre Library is designed to build knowledge, confidence and possibility.
          </p>
        </div>

        {programmes.length > 0 ? (
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {programmes.map((programme) => (
              <div key={programme.slug} id={programme.slug} className="scroll-mt-28">
                <ProgrammeCard programme={programme} showEnquiryLink />
              </div>
            ))}
          </div>
        ) : (
          <div className="placeholder-frame mt-10 aspect-[16/7] p-8">
            <h3 className="relative font-serif text-2xl font-bold text-cream">
              Programme details are on their way
            </h3>
            <p className="relative mt-2 max-w-md text-sm text-cream/80">
              The library team is preparing details for this page. Please get in touch to ask
              what is running.
            </p>
          </div>
        )}

        {programmes.some(
          (programme) => (programme.objectives?.length ?? 0) + (programme.activities?.length ?? 0) > 0,
        ) && (
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {programmes
              .filter(
                (programme) =>
                  (programme.objectives?.length ?? 0) + (programme.activities?.length ?? 0) > 0,
              )
              .map((programme) => (
                <article key={programme.slug} className="rounded-2xl border border-line bg-white p-6 sm:p-7">
                  <h3 className="font-serif text-xl font-bold text-forest-deep">{programme.title}</h3>
                  {programme.objectives && programme.objectives.length > 0 && (
                    <div className="mt-4">
                      <p className="eyebrow">Objectives</p>
                      <ul className="mt-3 grid gap-2 text-[15px] text-ink">
                        {programme.objectives.map((objective) => (
                          <li key={objective} className="flex gap-3">
                            <span
                              aria-hidden="true"
                              className="mt-[8px] size-2 shrink-0 rounded-sm bg-terracotta"
                            />
                            {objective}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {programme.activities && programme.activities.length > 0 && (
                    <div className="mt-5">
                      <p className="eyebrow">Activities</p>
                      <ul className="mt-3 grid gap-2 text-[15px] text-ink-soft">
                        {programme.activities.map((activity) => (
                          <li key={activity} className="flex gap-3">
                            <span
                              aria-hidden="true"
                              className="mt-[8px] size-2 shrink-0 rounded-sm bg-forest-mid"
                            />
                            {activity}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              ))}
          </div>
        )}

        <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-line bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="font-serif text-2xl font-bold text-forest-deep">
              Not sure where to start?
            </h2>
            <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-ink-soft">
              Tell the library team what you or your child would like to learn, and they will
              point you to the right programme.
            </p>
          </div>
          <Link href="/contact?topic=programmes" className="btn btn-outline shrink-0">
            Talk to the team
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <CtaBand
        eyebrow="Share a skill"
        title="Have something to teach?"
        body="Mentors, readers, chess players and tech volunteers help our programmes happen. Tell us how you would like to help."
        primary={{ href: '/contact?topic=volunteer', label: 'Volunteer with us' }}
        secondary={{ href: '/get-involved', label: 'Other ways to help' }}
      />
    </main>
  )
}
