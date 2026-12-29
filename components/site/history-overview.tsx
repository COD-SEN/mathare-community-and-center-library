import { historyOverview } from '@/lib/history'

export function HistoryOverview() {
  return (
    <section
      id="institutional-overview"
      aria-labelledby="history-overview-title"
      className="scroll-mt-24"
    >
      <div className="container grid gap-10 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-16">
        <div>
          <p className="eyebrow">Institutional overview</p>
          <h2
            id="history-overview-title"
            className="mt-4 max-w-xl font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl"
          >
            A library rooted in Mathare since 2018.
          </h2>
          <div className="mt-6 flex max-w-xl flex-col gap-4 text-base leading-relaxed text-ink-soft sm:text-[17px]">
            <p>
              Mathare Community Centre Library is a community library and educational centre in
              Mathare, Nairobi. Founded in 2018 as A Glimmer of Hope, it is operated by Hope and
              Dignity Kenya and works with pupils, students and neighbours across the community.
            </p>
            <p>
              The facts below introduce the institution. The chapters that follow tell the story
              of how it began, how it grew and what it is today.
            </p>
          </div>
        </div>

        <div className="index-card p-6 pt-9 sm:p-8 sm:pt-10">
          <h3 className="font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-forest-mid">
            Historical facts
          </h3>
          <dl className="mt-4 divide-y divide-line">
            {historyOverview.map((item) => (
              <div
                key={item.label}
                className="flex flex-wrap gap-x-4 gap-y-0.5 py-3 first:pt-0 last:pb-0"
              >
                <dt className="w-28 shrink-0 text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
                  {item.label}
                </dt>
                <dd className="flex-1 text-[15px] font-medium text-forest-deep">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
