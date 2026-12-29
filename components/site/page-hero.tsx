import type { ReactNode } from 'react'
import { Breadcrumbs, type Crumb } from './breadcrumbs'

type PageHeroProps = {
  eyebrow: string
  title: ReactNode
  lede?: ReactNode
  breadcrumbs: Crumb[]
  children?: ReactNode
}

export function PageHero({ eyebrow, title, lede, breadcrumbs, children }: PageHeroProps) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-forest-deep text-cream">
      <div className="shelf-lines pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <div className="container py-12 sm:py-16 lg:py-20">
        <Breadcrumbs items={breadcrumbs} />
        <p className="eyebrow eyebrow-on-dark mt-7">{eyebrow}</p>
        <h1 className="mt-4 max-w-4xl font-serif text-[2.15rem] font-bold leading-[1.1] tracking-[-0.015em] text-cream sm:text-5xl lg:text-[3.4rem]">
          {title}
        </h1>
        {lede && (
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream/80 sm:text-lg">
            {lede}
          </p>
        )}
        {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  )
}
