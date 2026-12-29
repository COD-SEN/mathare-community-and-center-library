'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export type SlideshowPhoto = {
  slug: string
  src: string
  title: string
  alt: string
  caption?: string
}

const SLIDE_INTERVAL_MS = 6500

export function HeroSlideshow({ photos }: { photos: SlideshowPhoto[] }) {
  const count = photos.length
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduceMotion(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const goTo = useCallback(
    (next: number) => {
      setIndex(((next % count) + count) % count)
    },
    [count],
  )

  useEffect(() => {
    if (paused || reduceMotion || count <= 1) return
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % count)
    }, SLIDE_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [paused, reduceMotion, count])

  if (count === 0) return null

  const current = photos[index]
  const caption = current.caption ?? current.title

  return (
    <figure
      className="overflow-hidden rounded-2xl border border-cream/15 bg-forest"
      role="group"
      aria-roledescription="carousel"
      aria-label="Photographs of Mathare Community Centre Library"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-forest-deep sm:aspect-[16/11]">
        {photos.map((photo, i) => {
          const active = i === index
          return (
            <div
              key={photo.slug}
              aria-hidden={!active}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                active ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {/* Blurred copy of the same photograph fills the frame around the uncropped image */}
              <Image
                src={photo.src}
                alt=""
                aria-hidden="true"
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className="scale-110 object-cover opacity-45 blur-2xl"
              />
              <div className="absolute inset-0 bg-forest-deep/30" aria-hidden="true" />
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                preload={i === 0}
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-contain"
              />
            </div>
          )
        })}

        <span className="absolute right-4 top-4 rounded-full bg-forest-deep/75 px-2.5 py-1 text-[11px] font-semibold tabular-nums tracking-wide text-cream backdrop-blur">
          {index + 1} / {count}
        </span>

        <button
          type="button"
          onClick={() => goTo(index - 1)}
          aria-label="Previous photograph"
          className="absolute left-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-cream/25 bg-forest-deep/65 text-cream backdrop-blur transition-colors hover:bg-forest-deep/90 focus-visible:outline-terracotta sm:size-10"
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => goTo(index + 1)}
          aria-label="Next photograph"
          className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-cream/25 bg-forest-deep/65 text-cream backdrop-blur transition-colors hover:bg-forest-deep/90 focus-visible:outline-terracotta sm:size-10"
        >
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>

      <figcaption className="flex items-center justify-between gap-4 border-t border-cream/10 bg-forest-deep px-4 py-3">
        <p className="min-h-[2.5em] text-xs leading-relaxed text-cream/80 sm:text-[13px]">
          {caption}
        </p>
        <div className="flex shrink-0 items-center gap-1.5">
          {photos.map((photo, i) => (
            <button
              key={photo.slug}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show photograph ${i + 1} of ${count}: ${photo.title}`}
              aria-current={i === index ? 'true' : undefined}
              className="grid h-6 place-items-center px-0.5 focus-visible:outline-terracotta"
            >
              <span
                aria-hidden="true"
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === index ? 'w-5 bg-terracotta' : 'w-1.5 bg-cream/40 hover:bg-cream/70'
                }`}
              />
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  )
}
