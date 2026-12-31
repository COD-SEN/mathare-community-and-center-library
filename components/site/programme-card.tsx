import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { Programme } from '@/lib/content'
import { ProgrammeIcon } from './programme-icon'

type ProgrammeCardProps = {
  programme: Programme
  showEnquiryLink?: boolean
}

export function ProgrammeCard({ programme, showEnquiryLink = false }: ProgrammeCardProps) {
  const { title, subtitle, description, image, imageAlt, imagePosition, icon } = programme

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white transition-shadow duration-300 hover:shadow-brand-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-deep">
        <Image
          src={image}
          alt={imageAlt ?? `Photograph from the ${title} programme at Mathare Community Centre Library`}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 460px, (min-width: 640px) 50vw, 100vw"
          style={{ objectPosition: imagePosition || 'center' }}
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-forest text-cream">
            <ProgrammeIcon name={icon} />
          </span>
          <div>
            <h3 className="font-serif text-xl font-bold leading-snug text-forest-deep">{title}</h3>
            <p className="mt-1 text-[12px] font-semibold uppercase tracking-[0.13em] text-forest-mid">
              {subtitle}
            </p>
          </div>
        </div>

        {description && (
          <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">{description}</p>
        )}

        {showEnquiryLink && (
          <Link
            href="/contact?topic=programmes"
            className="link-arrow mt-6 self-start text-sm"
            aria-label={`Ask about the ${title} programme`}
          >
            Ask about this programme
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  )
}
