'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import {
  GALLERY_CATEGORIES,
  GALLERY_CATEGORY_META,
  photoDimensions,
  type GalleryCategory,
} from '@/lib/photos'

export type GalleryPhoto = {
  slug: string
  title: string
  image: string
  caption?: string
  category: GalleryCategory
}

type Filter = 'all' | GalleryCategory

export function GalleryBrowser({ photos }: { photos: GalleryPhoto[] }) {
  const [filter, setFilter] = useState<Filter>('all')
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null)

  const categories = useMemo(
    () =>
      GALLERY_CATEGORIES.map((category) => ({
        category,
        count: photos.filter((photo) => photo.category === category).length,
      })).filter((entry) => entry.count > 0),
    [photos],
  )

  const visible = useMemo(
    () => (filter === 'all' ? photos : photos.filter((photo) => photo.category === filter)),
    [filter, photos],
  )

  const close = useCallback(() => setOpenIndex(null), [])

  const step = useCallback(
    (direction: number) => {
      setOpenIndex((current) =>
        current === null ? current : (current + direction + visible.length) % visible.length,
      )
    },
    [visible.length],
  )

  const selectFilter = (next: Filter) => {
    setOpenIndex(null)
    setFilter(next)
  }

  useEffect(() => {
    if (openIndex === null) {
      lastTriggerRef.current?.focus()
      lastTriggerRef.current = null
      return
    }

    closeButtonRef.current?.focus()

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close()
        return
      }
      if (event.key === 'ArrowRight') {
        step(1)
        return
      }
      if (event.key === 'ArrowLeft') {
        step(-1)
        return
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        )
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [openIndex, close, step])

  const current = openIndex === null ? null : visible[openIndex]

  return (
    <div>
      <div
        role="group"
        aria-label="Filter photographs by category"
        className="mt-8 flex flex-wrap gap-2"
      >
        <button
          type="button"
          onClick={() => selectFilter('all')}
          aria-pressed={filter === 'all'}
          className={`filter-chip ${filter === 'all' ? 'filter-chip-active' : ''}`}
        >
          All photographs
          <span className="filter-count">{photos.length}</span>
        </button>
        {categories.map(({ category, count }) => (
          <button
            key={category}
            type="button"
            onClick={() => selectFilter(category)}
            aria-pressed={filter === category}
            className={`filter-chip ${filter === category ? 'filter-chip-active' : ''}`}
          >
            {GALLERY_CATEGORY_META[category].label}
            <span className="filter-count">{count}</span>
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-ink-soft" aria-live="polite">
        Showing {visible.length} of {photos.length} photographs
        {filter !== 'all' ? ` in ${GALLERY_CATEGORY_META[filter].label}` : ''}.
      </p>

      <div className="mt-6 columns-1 gap-5 sm:columns-2 lg:columns-3">
        {visible.map((photo, index) => {
          const size = photoDimensions(photo.image)
          return (
            <figure
              key={photo.slug}
              className="mb-5 break-inside-avoid overflow-hidden rounded-xl border border-line bg-white"
            >
              <button
                type="button"
                onClick={(event) => {
                  lastTriggerRef.current = event.currentTarget
                  setOpenIndex(index)
                }}
                aria-label={`Open larger view of: ${photo.title}`}
                className="group block w-full cursor-zoom-in overflow-hidden"
              >
                <Image
                  src={photo.image}
                  alt={photo.caption ?? photo.title}
                  width={size.width}
                  height={size.height}
                  sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 100vw"
                  className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>
              <figcaption className="px-4 py-3">
                <p className="font-serif text-[15px] font-bold leading-snug text-forest-deep">
                  {photo.title}
                </p>
              </figcaption>
            </figure>
          )
        })}
      </div>

      {visible.length === 0 && (
        <p className="mt-8 rounded-xl border border-dashed border-forest-mid/35 bg-cream p-6 text-[15px] text-ink-soft">
          No photographs in this category yet.
        </p>
      )}

      {current && openIndex !== null && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Photograph ${openIndex + 1} of ${visible.length}: ${current.title}`}
          className="on-dark fixed inset-0 z-[100] flex flex-col bg-forest-deep/95 text-cream backdrop-blur-sm"
        >
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/85">
              <span className="tabular-nums">
                {openIndex + 1} / {visible.length}
              </span>
              <span aria-hidden="true"> · </span>
              {GALLERY_CATEGORY_META[current.category].label}
            </p>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={close}
              aria-label="Close photograph"
              className="grid size-10 place-items-center rounded-full border border-cream/25 bg-forest-deep/60 text-cream transition-colors hover:bg-cream/15 focus-visible:outline-terracotta"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-12 sm:px-20"
            onClick={(event) => {
              if (event.target === event.currentTarget) close()
            }}
          >
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photograph"
              className="absolute left-2 top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-cream/25 bg-forest-deep/60 text-cream transition-colors hover:bg-cream/15 focus-visible:outline-terracotta sm:left-4 sm:size-11"
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </button>

            <Image
              key={current.slug}
              src={current.image}
              alt={current.caption ?? current.title}
              width={photoDimensions(current.image).width}
              height={photoDimensions(current.image).height}
              sizes="(min-width: 1024px) 80vw, 100vw"
              className="h-auto max-h-full w-auto max-w-full rounded-lg object-contain shadow-2xl"
            />

            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next photograph"
              className="absolute right-2 top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-cream/25 bg-forest-deep/60 text-cream transition-colors hover:bg-cream/15 focus-visible:outline-terracotta sm:right-4 sm:size-11"
            >
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          </div>

          <div className="mx-auto w-full max-w-3xl px-5 pb-6 pt-3 text-center">
            <p className="font-serif text-lg font-bold leading-snug text-cream sm:text-xl">
              {current.title}
            </p>
            {current.caption && (
              <p className="mt-1.5 text-sm leading-relaxed text-cream/80">{current.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
