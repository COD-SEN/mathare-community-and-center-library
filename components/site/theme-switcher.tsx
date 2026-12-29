'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { isThemeName, THEME_COLORS, THEME_STORAGE_KEY, type ThemeName } from '@/lib/theme'

const OPTIONS: { value: ThemeName; label: string; swatch: string }[] = [
  { value: 'green', label: 'Green', swatch: 'bg-swatch-green' },
  { value: 'red', label: 'Red', swatch: 'bg-swatch-red' },
]

function applyTheme(theme: ThemeName) {
  document.documentElement.setAttribute('data-theme', theme)
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', THEME_COLORS[theme])
}

export function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeName>('green')

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme')
    if (isThemeName(current)) setTheme(current)
  }, [])

  const selectTheme = (next: ThemeName) => {
    setTheme(next)
    applyTheme(next)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Storage can be blocked in private modes; the switch still works for this visit.
    }
  }

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-cream/20 bg-cream/10 p-0.5"
    >
      {OPTIONS.map((option) => {
        const active = theme === option.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            aria-label={`${option.label} theme`}
            onClick={() => selectTheme(option.value)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold leading-3 transition-colors',
              active
                ? 'bg-cream text-forest-deep shadow-sm'
                : 'text-cream/85 hover:bg-cream/10 hover:text-cream',
            )}
          >
            <span
              aria-hidden="true"
              className={cn('size-2 rounded-full ring-1 ring-black/15 ring-inset', option.swatch)}
            />
            <span className="hidden min-[420px]:inline">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
