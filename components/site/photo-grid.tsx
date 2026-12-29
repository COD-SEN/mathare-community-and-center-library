import Image from 'next/image'
import { photoDimensions } from '@/lib/photos'

export type PhotoGridItem = {
  src: string
  alt: string
  caption?: string
  sizes?: string
}

type PhotoGridProps = {
  photos: PhotoGridItem[]
  columns?: 2 | 3 | 4
}

const columnClasses = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-2 lg:grid-cols-4',
} as const

const defaultSizes = {
  2: '(min-width: 1024px) 580px, (min-width: 640px) 50vw, 100vw',
  3: '(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw',
  4: '(min-width: 1024px) 280px, (min-width: 640px) 25vw, 50vw',
} as const

export function PhotoGrid({ photos, columns = 3 }: PhotoGridProps) {
  return (
    <div className={`grid items-start gap-5 ${columnClasses[columns]}`}>
      {photos.map((photo) => {
        const size = photoDimensions(photo.src)
        return (
          <figure
            key={photo.src}
            className="overflow-hidden rounded-xl border border-line bg-white"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              width={size.width}
              height={size.height}
              sizes={photo.sizes ?? defaultSizes[columns]}
              className="h-auto w-full"
            />
            {photo.caption && (
              <figcaption className="border-t border-line px-4 py-3 text-sm leading-relaxed text-ink-soft">
                {photo.caption}
              </figcaption>
            )}
          </figure>
        )
      })}
    </div>
  )
}
