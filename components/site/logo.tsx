import Link from 'next/link'
import { BookOpen } from 'lucide-react'
import { cn } from '@/lib/utils'

type LogoProps = {
  /** light = for cream backgrounds, dark = for forest-deep backgrounds */
  variant?: 'light' | 'dark'
  className?: string
}

export function Logo({ variant = 'light', className }: LogoProps) {
  const onLight = variant === 'light'

  return (
    <Link
      href="/"
      aria-label="Mathare Community Centre Library — home"
      className={cn('group inline-flex shrink-0 items-center gap-2.5', className)}
    >
      <span
        className={cn(
          'relative grid size-10 place-items-center rounded-[10px] transition-transform duration-200 group-hover:-translate-y-0.5',
          onLight ? 'bg-forest text-cream' : 'bg-cream text-forest-deep',
        )}
      >
        <BookOpen size={20} strokeWidth={2.2} aria-hidden="true" />
        <span
          aria-hidden="true"
          className={cn(
            'absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 bg-terracotta',
            onLight ? 'border-cream' : 'border-forest-deep',
          )}
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'text-[10.5px] font-bold uppercase tracking-[0.14em]',
            onLight ? 'text-forest' : 'text-cream',
          )}
        >
          Mathare Community
        </span>
        <span
          className={cn(
            'mt-1 text-[10.5px] font-bold uppercase tracking-[0.14em]',
            onLight ? 'text-forest-mid' : 'text-cream/70',
          )}
        >
          Centre Library
        </span>
      </span>
    </Link>
  )
}
