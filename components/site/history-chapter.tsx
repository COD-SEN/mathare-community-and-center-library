import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type HistoryChapterProps = {
  id: string
  number: string
  period: string
  title: string
  tone?: 'light' | 'dark'
  children: ReactNode
}

export function HistoryChapter({
  id,
  number,
  period,
  title,
  tone = 'light',
  children,
}: HistoryChapterProps) {
  const dark = tone === 'dark'

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(
        'scroll-mt-24 border-t py-12 first:border-t-0 first:pt-0 sm:py-16',
        dark ? 'border-line-dark' : 'border-line',
      )}
    >
      <div className="grid gap-6 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-14">
        <header className="lg:sticky lg:top-28 lg:self-start">
          <p
            aria-hidden="true"
            className="font-serif text-5xl font-bold leading-none text-terracotta sm:text-6xl"
          >
            {number}
          </p>
          <p
            className={cn(
              'mt-3 text-[11px] font-bold uppercase tracking-[0.18em]',
              dark ? 'text-cream/80' : 'text-forest-mid',
            )}
          >
            Chapter {Number(number)} · {period}
          </p>
        </header>

        <div className="min-w-0">
          <h2
            id={`${id}-title`}
            className={cn(
              'max-w-2xl font-serif text-3xl font-bold leading-tight sm:text-4xl',
              dark ? 'text-cream' : 'text-forest-deep',
            )}
          >
            {title}
          </h2>
          {children}
        </div>
      </div>
    </section>
  )
}

export function HistoryProse({
  dark = false,
  children,
}: {
  dark?: boolean
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        'mt-5 flex max-w-2xl flex-col gap-4 text-base leading-relaxed sm:text-[17px]',
        dark ? 'text-cream/80' : 'text-ink-soft',
      )}
    >
      {children}
    </div>
  )
}

export function HistoryQuote({
  quote,
  attribution,
  dark = false,
}: {
  quote: string
  attribution: string
  dark?: boolean
}) {
  return (
    <figure className="mt-8 max-w-2xl border-l-2 border-terracotta pl-5 sm:pl-6">
      <blockquote
        className={cn(
          'font-serif text-xl italic leading-snug sm:text-2xl',
          dark ? 'text-cream' : 'text-forest-deep',
        )}
      >
        {quote}
      </blockquote>
      <figcaption
        className={cn(
          'mt-3 text-[11px] font-bold uppercase tracking-[0.16em]',
          dark ? 'text-cream/80' : 'text-ink-soft',
        )}
      >
        {attribution}
      </figcaption>
    </figure>
  )
}
