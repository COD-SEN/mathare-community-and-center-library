'use client'

import { useEffect, useState } from 'react'
import { ChevronUp } from 'lucide-react'

const RING_CIRCUMFERENCE = 2 * Math.PI * 25.5
const SHOW_AFTER_PIXELS = 300

export function BackToTop() {
  const [scrollState, setScrollState] = useState({ visible: false, progress: 0 })

  useEffect(() => {
    let frame = 0

    const updateScrollState = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const scrollTop = window.scrollY
        const scrollableDistance =
          document.documentElement.scrollHeight - window.innerHeight
        const progress =
          scrollableDistance > 0
            ? Math.min(1, Math.max(0, scrollTop / scrollableDistance))
            : 0

        setScrollState({
          visible: scrollTop > SHOW_AFTER_PIXELS,
          progress,
        })
      })
    }

    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    window.addEventListener('resize', updateScrollState)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
    }
  }, [])

  const scrollToTop = () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  return (
    <button
      type="button"
      className={`back-to-top${scrollState.visible ? ' back-to-top-visible' : ''}`}
      aria-label="Back to top"
      aria-hidden={!scrollState.visible}
      tabIndex={scrollState.visible ? 0 : -1}
      onClick={scrollToTop}
    >
      <svg
        className="back-to-top-ring"
        viewBox="0 0 56 56"
        aria-hidden="true"
      >
        <circle className="back-to-top-ring-track" cx="28" cy="28" r="25.5" />
        <circle
          className="back-to-top-ring-progress"
          cx="28"
          cy="28"
          r="25.5"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={RING_CIRCUMFERENCE * (1 - scrollState.progress)}
        />
      </svg>
      <span className="back-to-top-content" aria-hidden="true">
        <ChevronUp size={19} strokeWidth={2.5} />
        <span>TOP</span>
      </span>
    </button>
  )
}
