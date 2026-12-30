'use client'

import { useActionState, useState, type ChangeEvent } from 'react'
import { LoaderCircle, UploadCloud } from 'lucide-react'
import { uploadMediaAction, type MediaUploadState } from '@/app/admin/(dashboard)/actions/media'
import { LocalPhotoPreview } from '@/components/ui/local-photo-preview'
import { runClientAction } from '@/lib/action-client'

const initialState: MediaUploadState = { status: 'idle' }

async function uploadAction(prev: MediaUploadState, formData: FormData): Promise<MediaUploadState> {
  return runClientAction(() => uploadMediaAction(prev, formData), {
    status: 'error',
    message: 'We could not reach the server. Check your connection and try again.',
  })
}

export function MediaUploadForm({ albums }: { albums: { id: string; name: string }[] }) {
  const [state, formAction, pending] = useActionState(uploadAction, initialState)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])

  function handleFilesChange(event: ChangeEvent<HTMLInputElement>) {
    setSelectedFiles(Array.from(event.target.files ?? []))
  }

  return (
    <form action={formAction} className="grid gap-5">
      {state.status !== 'idle' && state.message && (
        <p className="admin-flash" data-tone={state.status === 'error' ? 'error' : 'success'} role="status">
          {state.message}
        </p>
      )}

      <div>
        <label htmlFor="media-files" className="admin-label">
          Photographs <span aria-hidden="true">*</span>
        </label>
        <input
          id="media-files"
          name="files"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          required
          className="admin-input"
          onChange={handleFilesChange}
        />
        <p className="admin-hint">
          JPG, PNG, WebP or AVIF, up to 8 MB each. Up to 20 photographs at a time. Original files
          are stored unchanged in the library&apos;s existing story-images storage bucket.
        </p>
        {selectedFiles.length > 0 && (
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {selectedFiles.map((file, index) => (
              <li key={`${file.name}-${index}`} className="min-w-0">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-[var(--admin-border)] bg-[var(--admin-neutral-soft)]">
                  <LocalPhotoPreview file={file} className="size-full object-contain" />
                </div>
                <p className="mt-1 truncate text-xs text-[var(--admin-muted)]">{file.name}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="admin-field-grid">
        <div>
          <label htmlFor="media-album" className="admin-label">
            Album
          </label>
          <select id="media-album" name="album_id" className="admin-select" defaultValue="">
            <option value="">— No album —</option>
            {albums.map((album) => (
              <option key={album.id} value={album.id}>
                {album.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="media-category" className="admin-label">
            Category
          </label>
          <select id="media-category" name="category" className="admin-select" defaultValue="spaces">
            <option value="reading">Reading</option>
            <option value="digital">Digital</option>
            <option value="activities">Activities</option>
            <option value="community">Community</option>
            <option value="spaces">Spaces</option>
          </select>
        </div>
        <div>
          <label htmlFor="media-section" className="admin-label">
            Website section
          </label>
          <select id="media-section" name="section" className="admin-select" defaultValue="gallery">
            <option value="gallery">Gallery</option>
            <option value="homepage">Homepage slideshow</option>
            <option value="stories">Our Stories</option>
            <option value="about">About Us</option>
            <option value="history">Our History</option>
            <option value="programmes">Programmes</option>
            <option value="events">Events</option>
            <option value="general">General</option>
          </select>
        </div>
        <div>
          <label htmlFor="media-status" className="admin-label">
            Status
          </label>
          <select id="media-status" name="status" className="admin-select" defaultValue="published">
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="media-caption" className="admin-label">
          Shared caption (optional)
        </label>
        <textarea
          id="media-caption"
          name="caption"
          rows={2}
          maxLength={400}
          className="admin-textarea"
          placeholder="Applied to every photograph in this upload. You can edit captions individually afterwards."
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <label className="admin-check flex-1">
          <input type="checkbox" name="is_featured" />
          <span>Feature these photographs</span>
        </label>
        <label className="admin-check flex-1">
          <input type="checkbox" name="show_in_slideshow" />
          <span>Use in the homepage slideshow</span>
        </label>
      </div>

      <div>
        <button type="submit" className="admin-btn admin-btn-primary" disabled={pending}>
          {pending ? (
            <LoaderCircle size={16} aria-hidden="true" className="animate-spin" />
          ) : (
            <UploadCloud size={16} aria-hidden="true" />
          )}
          {pending ? 'Uploading…' : 'Upload photographs'}
        </button>
      </div>
    </form>
  )
}
