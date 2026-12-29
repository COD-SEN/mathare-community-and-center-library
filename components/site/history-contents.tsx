import { ArrowDown } from 'lucide-react'
import { historyChapters } from '@/lib/history'

export function HistoryContents() {
  return (
    <section aria-labelledby="history-contents-title" className="border-y border-line bg-white">
      <div className="container py-12 sm:py-16">
        <div className="max-w-2xl">
          <p className="eyebrow">Contents</p>
          <h2
            id="history-contents-title"
            className="mt-4 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl"
          >
            The story in six chapters.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
            From the founding of the library in 2018 to the library, centre and community it
            serves today.
          </p>
        </div>

        <ol className="mt-8 grid gap-x-10 sm:grid-cols-2">
          {historyChapters.map((chapter) => (
            <li
              key={chapter.id}
              className="border-b border-line last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0"
            >
              <a href={`#${chapter.id}`} className="group flex items-baseline gap-4 py-4">
                <span
                  aria-hidden="true"
                  className="w-7 shrink-0 font-serif text-sm font-bold text-terracotta"
                >
                  {chapter.number}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-serif text-lg font-bold leading-snug text-forest-deep transition-colors group-hover:text-forest-mid">
                    {chapter.title}
                  </span>
                  <span className="mt-1 block text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft">
                    {chapter.period}
                  </span>
                </span>
                <ArrowDown
                  size={16}
                  aria-hidden="true"
                  className="mt-1 shrink-0 text-forest-mid transition-transform group-hover:translate-y-0.5"
                />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
