'use client'

import { useEffect, useState } from 'react'

/**
 * Previews a photograph selected in a file input before it is uploaded.
 * The image is contained, never cropped, and matches how the site displays it.
 */
export function LocalPhotoPreview({
  file,
  className = 'mx-auto block h-auto max-h-[340px] w-auto max-w-full object-contain',
}: {
  file: File
  className?: string
}) {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])

  if (!url) return null

  return (
    // Local object URL preview — not a remote image.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" decoding="async" className={className} />
  )
}
