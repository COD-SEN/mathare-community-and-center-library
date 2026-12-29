import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { CtaBand } from '@/components/site/cta-band'
import { PageHero } from '@/components/site/page-hero'
import { ProgrammeCard } from '@/components/site/programme-card'
import { getProgrammes } from '@/lib/content'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata({
  title: 'Programmes',
  description:
    'Explore the four programmes at Mathare Community Centre Library: Read to Rise, Tech for Tomorrow, Mind Masters and The Next Generation.',
  path: '/programmes',
})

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
