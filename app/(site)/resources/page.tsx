import type { Metadata } from 'next'
import { Download, FileText } from 'lucide-react'
import { PageHero } from '@/components/site/page-hero'
import { getPublicDocuments } from '@/lib/cms/public'
import { pageMetadata } from '@/lib/metadata'

export const metadata: Metadata = pageMetadata({
  title: 'Documents & Resources',
  description:
    'Downloadable library documents, reports and educational resources from Mathare Community Centre Library.',
  path: '/resources',
})

export const revalidate = 60

function formatSize(bytes: number | null) {
  if (!bytes) return null
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default async function ResourcesPage() {
  const documents = await getPublicDocuments()

  const grouped = new Map<string, typeof documents>()
  for (const document of documents) {
    const list = grouped.get(document.category) ?? []
    list.push(document)
    grouped.set(document.category, list)
  }

  return (
    <main>
      <PageHero
        eyebrow="Resources"
        title="Documents and resources from the library."
        lede="Reports, guides and educational resources the library has chosen to share publicly."
        breadcrumbs={[{ label: 'Resources' }]}
      />

      <section className="container py-16 sm:py-20">
        {documents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
            <FileText size={28} aria-hidden="true" className="mx-auto text-forest-mid" />
            <h2 className="mt-3 font-serif text-2xl font-bold text-forest-deep">
              No public documents yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-ink-soft">
              Documents published by the library team will be available to download here.
            </p>
          </div>
        ) : (
          <div className="grid gap-10">
            {Array.from(grouped.entries()).map(([category, items]) => (
              <div key={category}>
                <h2 className="font-serif text-2xl font-bold text-forest-deep">{category}</h2>
                <ul className="mt-5 grid gap-4 md:grid-cols-2">
                  {items.map((document) => (
                    <li
                      key={document.id}
                      className="flex flex-col rounded-xl border border-line bg-white p-5"
                    >
                      <div className="flex items-start gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-forest text-cream">
                          <FileText size={18} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-serif text-lg font-bold leading-snug text-forest-deep">
                            {document.title}
                          </h3>
                          {document.description && (
                            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                              {document.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <span className="text-xs text-ink-soft">
                          {[document.mimeType?.split('/').pop()?.toUpperCase(), formatSize(document.fileSize)]
                            .filter(Boolean)
                            .join(' · ') || 'Document'}
                        </span>
                        {document.downloadUrl ? (
                          <a
                            href={document.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-outline btn-sm"
                          >
                            <Download size={15} aria-hidden="true" />
                            Download
                          </a>
                        ) : (
                          <span className="text-xs text-ink-soft">Temporarily unavailable</span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
