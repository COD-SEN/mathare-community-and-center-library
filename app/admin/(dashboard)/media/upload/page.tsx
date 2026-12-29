import type { Metadata } from 'next'
import Link from 'next/link'
import { ImagePlus } from 'lucide-react'
import { Card, Flash, PageHeader } from '@/components/admin/ui'
import { MediaUploadForm } from '@/components/admin/media-upload-form'
import { requireCapability, serviceClient } from '@/lib/admin/server'

export const metadata: Metadata = { title: 'Upload Photos' }

export default async function AdminMediaUploadPage() {
  const session = await requireCapability('media.manage', '/admin/media/upload')
  const client = serviceClient() ?? session.supabase
  const { data: albums } = await client
    .from('media_albums')
    .select('id, name')
    .order('sort_order', { ascending: true })

  const albumOptions = (albums ?? []).map((album) => ({ id: String(album.id), name: String(album.name) }))

  return (
    <>
      <PageHeader
        eyebrow="Media Library"
        title="Upload Photos"
        description="Upload several photographs at once. Each upload is saved to the media library and can be assigned to albums, website sections and the homepage slideshow."
        actions={
          <Link href="/admin/media" className="admin-btn admin-btn-outline">
            Back to all photos
          </Link>
        }
      />

      {albumOptions.length === 0 && (
        <Flash tone="error">
          No albums exist yet — you can still upload photographs, then create albums under Media
          Library › Albums.
        </Flash>
      )}

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
        <Card title="Upload photographs" subtitle="Stored in the existing story-images bucket">
          <MediaUploadForm albums={albumOptions} />
        </Card>

        <Card title="Upload tips" subtitle="Keeping the library collection organised">
          <ul className="grid gap-3 text-sm leading-relaxed text-[var(--admin-muted)]">
            <li className="flex gap-2">
              <ImagePlus size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--admin-green)]" />
              Original photographs are stored at full quality — there is no resizing or recompression.
            </li>
            <li className="flex gap-2">
              <ImagePlus size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--admin-green)]" />
              Choose the section where a photograph should appear. Gallery photographs appear on the
              public Gallery page when published.
            </li>
            <li className="flex gap-2">
              <ImagePlus size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--admin-green)]" />
              Tick “Use in the homepage slideshow” on the hero slideshow page to manage ordering.
            </li>
            <li className="flex gap-2">
              <ImagePlus size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--admin-green)]" />
              After uploading, edit each photograph to add captions, alt text and albums.
            </li>
          </ul>
        </Card>
      </div>
    </>
  )
}
