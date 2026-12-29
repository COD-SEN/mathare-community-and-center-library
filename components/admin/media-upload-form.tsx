'use client'

import { useActionState, useState, useTransition, type FormEvent } from 'react'
import { LoaderCircle, UploadCloud } from 'lucide-react'
import { prepareMediaUploads, uploadMediaAction, type MediaUploadState } from '@/app/admin/(dashboard)/actions/media'
import { imageMimeForFile } from '@/lib/admin/fields'
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_IMAGE_MB, STORY_IMAGES_BUCKET } from '@/lib/stories'
import { createClient } from '@/lib/supabase/client'

const initialState: MediaUploadState = { status: 'idle' }

export function MediaUploadForm({ albums }: { albums: { id: string; name: string }[] }) {
  const [state, formAction, actionPending] = useActionState(uploadMediaAction, initialState)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [isSubmitting, startTransition] = useTransition()
  const pending = uploading || isSubmitting || actionPending

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const form = event.currentTarget
    const input = form.elements.namedItem('files') as HTMLInputElement | null
    const files = Array.from(input?.files ?? [])
    setUploadError(null)

    if (files.length === 0) {
      setUploadError('Choose at least one photograph to upload.')
      return
    }
    if (files.length > 20) {
      setUploadError('Upload up to 20 photographs at a time.')
      return
    }
    for (const file of files) {
      const type = imageMimeForFile(file)
      if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(type)) {
        setUploadError(`“${file.name}” is not a JPG, PNG, WebP or AVIF photograph.`)
        return
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setUploadError(`“${file.name}” is larger than ${MAX_IMAGE_MB} MB.`)
        return
      }
    }

    const formData = new FormData(form)
    formData.delete('files')
    setUploading(true)
    try {
      const prepared = await prepareMediaUploads(
        files.map((file) => ({ type: imageMimeForFile(file), size: file.size })),
      )
      if (!prepared.ok) {
        setUploadError(prepared.message)
        return
      }

      const supabase = createClient()
      const uploads: { path: string; name: string }[] = []
      for (const [index, file] of files.entries()) {
        const target = prepared.targets[index]
        const { error } = await supabase.storage
          .from(STORY_IMAGES_BUCKET)
          .uploadToSignedUrl(target.path, target.token, file, {
            contentType: imageMimeForFile(file),
            cacheControl: '31536000',
          })
        if (error) {
          setUploadError(`We could not upload “${file.name}”. Check your connection and try again.`)
          return
        }
        uploads.push({ path: target.path, name: file.name })
      }

      formData.set('uploads', JSON.stringify(uploads))
      startTransition(() => formAction(formData))
    } catch (error) {
      console.error('Media upload failed', error)
      setUploadError('We could not upload those photographs right now. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const message = uploadError ?? (state.status !== 'idle' ? state.message : null)
  const tone = uploadError ? 'error' : state.status

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5">
      {message && (
        <p
          className="admin-flash"
          data-tone={tone === 'error' ? 'error' : 'success'}
          role={tone === 'error' ? 'alert' : 'status'}
        >
          {message}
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
        />
        <p className="admin-hint">
          JPG, PNG, WebP or AVIF, up to {MAX_IMAGE_MB} MB each. Up to 20 photographs at a time.
          Original files are stored unchanged in the library&apos;s existing story-images storage
          bucket.
        </p>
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
