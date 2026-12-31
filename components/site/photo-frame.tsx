import Image from 'next/image'

type CoverPhotoProps = {
  src: string
  alt: string
  sizes: string
  frameClassName?: string
  priority?: boolean
  position?: string
}

/**
 * Fills its frame edge to edge. The photograph is cropped to the frame ratio
 * around `position`, so cards of the same kind stay the same shape.
 */
export function CoverPhoto({
  src,
  alt,
  sizes,
  frameClassName = 'aspect-[4/3]',
  priority = false,
  position = 'center',
}: CoverPhotoProps) {
  return (
    <div className={`relative w-full overflow-hidden bg-cream-deep ${frameClassName}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        {...(priority ? { preload: true } : {})}
        style={{ objectPosition: position }}
        className="object-cover"
      />
    </div>
  )
}

type FullPhotoProps = {
  src: string
  alt: string
  className?: string
  priority?: boolean
}

/**
 * Shows the complete photograph at its own proportions, centred in the column.
 * Tall portraits are capped to a comfortable viewing height so they never
 * overwhelm the story text; the original image is never cropped or stretched.
 */
export function FullPhoto({ src, alt, className = '', priority = false }: FullPhotoProps) {
  return (
    <div className="flex justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        className={`block h-auto max-h-[min(72vh,640px)] w-auto max-w-full object-contain ${className}`}
      />
    </div>
  )
}
