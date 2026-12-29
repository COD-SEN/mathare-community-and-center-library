import { site } from '@/lib/site'

export function LibraryMap({ className = 'h-80 w-full border-0' }: { className?: string }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-white">
      <iframe
        title="Live map showing the location of Mathare Community Centre Library, Plus Code PVRG+Q93, Mathare, Nairobi"
        src={site.mapsEmbedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className={className}
      />
      <figcaption className="border-t border-line px-4 py-3 text-xs text-ink-soft">
        Live map via Google Maps. The library is near Huruma Nursing Hospital, Mathare.
      </figcaption>
    </figure>
  )
}
