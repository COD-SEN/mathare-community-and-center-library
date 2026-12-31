import Image from 'next/image'

type ContainedPhotoProps = {
  src: string
  alt: string
  sizes: string
  frameClassName?: string
  priority?: boolean
}

/**
 * Shows a photograph in full inside a fixed-ratio frame. Any space left over by
 * object-contain is filled with the site's soft brand tint rather than by
 * cropping the photo.
 */
export function ContainedPhoto({
  src,
  alt,
  sizes,
  frameClassName = 'aspect-[4/3]',
  priority = false,
}: ContainedPhotoProps) {
  return (
    <div className={`relative w-full overflow-hidden bg-cream-deep ${frameClassName}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        {...(priority ? { preload: true } : {})}
        className="object-contain"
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
 * Shows a photograph at its own aspect ratio, filling the available column
 * width and capped to the viewport height so tall portraits stay usable. The
 * whole photo is always visible and centred, with any leftover space showing
 * the site's soft brand tint.
 */
export function FullPhoto({ src, alt, className = '', priority = false }: FullPhotoProps) {
  return (
    <div className={`overflow-hidden bg-cream-deep ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        className="block h-auto max-h-[80vh] w-full object-contain"
      />
    </div>
  )
}
