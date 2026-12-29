import { FileText, Handshake } from 'lucide-react'
import { CtaBand } from '@/components/site/cta-band'
import { PageHero } from '@/components/site/page-hero'
import { pageMetadata } from '@/lib/metadata'
import { verifiedStats } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Our Impact',
  description:
    'Verified figures from Mathare Community Centre Library: 200+ pupils and students served, 790+ monthly library visits, founded in 2018 and five partner organisations.',
  path: '/impact',
})

export default function ImpactPage() {
  return (
    <main>
      <PageHero
        eyebrow="Our Impact"
        title="Measured in learners, visits and years of showing up."
        lede="These are the figures Mathare Community Centre Library can verify today — and the people and partnerships behind them."
        breadcrumbs={[{ label: 'Our Impact' }]}
      />

      <section className="container py-16 sm:py-20">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="index-card p-7 pt-11 sm:p-9 sm:pt-12">
            <p className="font-serif text-6xl font-bold leading-none text-forest sm:text-7xl">
              200+
            </p>
            <p className="mt-4 font-serif text-2xl font-bold text-forest-deep">
              Pupils and students served
            </p>
            <p className="mt-2 max-w-md text-[15px] leading-relaxed text-ink-soft">
              The library exists for the learners of Mathare. Every programme is built around
              helping them read, learn and grow.
            </p>
          </div>

          <div className="index-card p-7 pt-11 sm:p-9 sm:pt-12">
            <p className="font-serif text-6xl font-bold leading-none text-forest sm:text-7xl">
              790+
            </p>
            <p className="mt-4 font-serif text-2xl font-bold text-forest-deep">
              Library visits every month
            </p>
            <p className="mt-2 max-w-md text-[15px] leading-relaxed text-ink-soft">
              Every visit is a reader, a student revising, or a young person discovering chess,
              technology or a mentor.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {verifiedStats.slice(2).map((stat) => (
            <div
              key={stat.label}
              className="flex items-center gap-5 rounded-xl border border-line bg-white p-6"
            >
              <span className="font-serif text-4xl font-bold leading-none text-terracotta-dark">
                {stat.value}
              </span>
              <span className="text-sm font-medium leading-snug text-ink-soft">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        <p className="mt-5 text-xs text-ink-soft/85">
          Figures supplied by Mathare Community Centre Library.
        </p>
      </section>

      <section className="border-y border-line bg-white">
        <div className="container grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <p className="eyebrow">What the numbers mean</p>
            <h2 className="mt-4 max-w-lg font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
              People first, figures as proof.
            </h2>
            <div className="mt-5 flex max-w-xl flex-col gap-4 text-base leading-relaxed text-ink-soft sm:text-[17px]">
              <p>
                The library measures its impact in the simplest way it can: how many pupils and
                students it serves, and how many visits it receives every month.
              </p>
              <p>
                Those figures sit alongside the everyday moments that are harder to count — a
                child finishing a first book, a student steady in their studies, a young person
                finding a mentor. Together they are what transformation looks like in Mathare.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="rounded-xl border border-line bg-cream p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-lg bg-forest text-cream">
                  <Handshake size={19} aria-hidden="true" />
                </span>
                <h3 className="font-serif text-xl font-bold text-forest-deep">How we report</h3>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
                We publish only the figures the library can verify: 200+ pupils and students
                served and 790+ monthly library visits. Fuller reporting will be added here when
                it becomes available.
              </p>
            </div>

            <div className="index-card p-6 pt-9">
              <p className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.16em] text-forest-mid">
                <span className="rounded-full bg-terracotta px-2 py-0.5 text-accent-foreground">
                  Placeholder
                </span>
                Annual report
              </p>
              <div className="mt-4 flex items-start gap-3">
                <FileText size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-forest-mid" />
                <div>
                  <h3 className="font-serif text-xl font-bold text-forest-deep">
                    Annual report — coming soon
                  </h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">
                    This space will hold the library&apos;s annual report once it is published.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Be part of it"
        title="Be part of the next chapter."
        body="Your time, books or partnership help the library keep its doors open and its shelves full."
        primary={{ href: '/get-involved#donate', label: 'Support the library' }}
        secondary={{ href: '/partners', label: 'See our partners' }}
      />
    </main>
  )
}
