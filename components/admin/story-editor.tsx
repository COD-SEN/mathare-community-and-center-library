'use client'

import {
  useActionState,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import {
  CircleAlert,
  CircleCheck,
  ImagePlus,
  LoaderCircle,
  Save,
  Send,
  X,
} from 'lucide-react'
import {
  discardStoryImageUploads,
  prepareStoryImageUploads,
  saveStory,
} from '@/app/admin/actions'
import { initialStoryFormState, type EditorStory } from '@/lib/admin-types'
import {
  ACCEPTED_IMAGE_TYPES,
  IMAGE_ACCEPT_ATTRIBUTE,
  MAX_GALLERY_PHOTOS,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_MB,
  normaliseLineBreaks,
  relationshipOptions,
  STORY_IMAGES_BUCKET,
  type RelationshipKey,
} from '@/lib/stories'
import { createClient } from '@/lib/supabase/client'
import { MarkdownField } from './markdown-field'

type EditorValues = {
  title: string
  fullName: string
  relationshipKey: RelationshipKey
  relationship: string
  excerpt: string
  body: string
  publicationDate: string
  coverAlt: string
  isFeatured: boolean
  showOnHomepage: boolean
}

type LocalErrorKey = 'cover' | 'gallery'

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

function photoProblem(file: File): string | null {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return 'Please choose JPG, PNG, WebP or AVIF photographs only.'
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `Photographs must be ${MAX_IMAGE_MB} MB or smaller.`
  }
  return null
}

export function StoryEditor({ story }: { story: EditorStory | null }) {
  const [values, setValues] = useState<EditorValues>(() => ({
    title: story?.title ?? '',
    fullName: story?.fullName ?? '',
    relationshipKey: story?.relationshipKey ?? 'student',
    relationship: story?.relationship ?? '',
    excerpt: normaliseLineBreaks(story?.excerpt ?? ''),
    body: normaliseLineBreaks(story?.body ?? ''),
    publicationDate: story?.publicationDate ?? todayIso(),
    coverAlt: story?.coverImageAlt ?? '',
    isFeatured: story?.isFeatured ?? false,
    showOnHomepage: story?.showOnHomepage ?? false,
  }))

  const [photoEdits, setPhotoEdits] = useState<Record<string, { caption: string; alt: string }>>(() =>
    Object.fromEntries(
      (story?.photos ?? []).map((photo) => [
        photo.id,
        { caption: photo.caption ?? '', alt: photo.altText ?? '' },
      ]),
    ),
  )
  const [removedPhotoIds, setRemovedPhotoIds] = useState<string[]>([])
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)
  const [removeCover, setRemoveCover] = useState(false)
  const [galleryFiles, setGalleryFiles] = useState<File[]>([])
  const [localErrors, setLocalErrors] = useState<Partial<Record<LocalErrorKey, string>>>({})
  const [state, formAction, actionPending] = useActionState(saveStory, initialStoryFormState)
  // Object paths of photographs the browser has already uploaded to Storage.
  const [uploaded, setUploaded] = useState<{ coverPath: string | null; galleryPaths: string[] } | null>(
    null,
  )
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [isSubmitting, startTransition] = useTransition()

  const coverInputRef = useRef<HTMLInputElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)

  const isPublished = story?.status === 'published'
  const errors = state.fieldErrors ?? {}
  const pending = uploading || isSubmitting || actionPending

  function setField<K extends keyof EditorValues>(key: K, value: EditorValues[K]) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  function clearLocalError(key: LocalErrorKey) {
    setLocalErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  function handleCoverChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    if (!file) {
      setCoverFile(null)
      return
    }

    const problem = photoProblem(file)
    if (problem) {
      setLocalErrors((current) => ({ ...current, cover: problem }))
      event.target.value = ''
      return
    }

    if (coverPreview) URL.revokeObjectURL(coverPreview)
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
    setRemoveCover(false)
    setUploaded(null)
    setUploadError(null)
    clearLocalError('cover')
  }

  function clearNewCover() {
    if (coverPreview) URL.revokeObjectURL(coverPreview)
    setCoverFile(null)
    setCoverPreview(null)
    setUploaded(null)
    setUploadError(null)
    clearLocalError('cover')
    if (coverInputRef.current) coverInputRef.current.value = ''
  }

  function handleGalleryChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    if (files.length === 0) {
      setGalleryFiles([])
      return
    }

    const keptExisting = (story?.photos ?? []).filter(
      (photo) => !removedPhotoIds.includes(photo.id),
    ).length
    if (keptExisting + files.length > MAX_GALLERY_PHOTOS) {
      setLocalErrors((current) => ({
        ...current,
        gallery: `A story can have up to ${MAX_GALLERY_PHOTOS} additional photographs in total.`,
      }))
      event.target.value = ''
      setGalleryFiles([])
      return
    }

    for (const file of files) {
      const problem = photoProblem(file)
      if (problem) {
        setLocalErrors((current) => ({ ...current, gallery: problem }))
        event.target.value = ''
        setGalleryFiles([])
        return
      }
    }

    setGalleryFiles(files)
    setUploaded(null)
    setUploadError(null)
    clearLocalError('gallery')
  }

  function clearGallerySelection() {
    setGalleryFiles([])
    setUploaded(null)
    setUploadError(null)
    clearLocalError('gallery')
    if (galleryInputRef.current) galleryInputRef.current.value = ''
  }

  function togglePhotoRemoved(photoId: string, removed: boolean) {
    setRemovedPhotoIds((current) =>
      removed ? [...new Set([...current, photoId])] : current.filter((id) => id !== photoId),
    )
    clearLocalError('gallery')
  }

  /**
   * Photographs are sent straight from the browser to Supabase Storage with
   * short-lived signed upload URLs, then their object paths are submitted to
   * the save action. Sending files through the action itself exceeds the
   * request body limit as soon as a real photograph is attached.
   */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
    const formData = new FormData(event.currentTarget)
    formData.set('intent', submitter?.value === 'published' ? 'published' : 'draft')
    formData.delete('cover')
    formData.delete('gallery')
    setUploadError(null)

    const coverToUpload = coverFile && !uploaded?.coverPath ? coverFile : null
    const galleryToUpload = galleryFiles.length > 0 && !uploaded?.galleryPaths.length ? galleryFiles : []
    let coverPath = uploaded?.coverPath ?? null
    let galleryPaths = uploaded?.galleryPaths ?? []

    if (coverToUpload || galleryToUpload.length > 0) {
      setUploading(true)
      try {
        const prepared = await prepareStoryImageUploads([
          ...(coverToUpload
            ? [{ kind: 'cover' as const, type: coverToUpload.type, size: coverToUpload.size }]
            : []),
          ...galleryToUpload.map((file) => ({
            kind: 'gallery' as const,
            type: file.type,
            size: file.size,
          })),
        ])
        if (!prepared.ok) {
          setUploadError(prepared.message)
          return
        }

        const files = [...(coverToUpload ? [coverToUpload] : []), ...galleryToUpload]
        const supabase = createClient()
        const uploadedPaths: string[] = []

        for (const [index, file] of files.entries()) {
          const target = prepared.targets[index]
          const { error } = await supabase.storage
            .from(STORY_IMAGES_BUCKET)
            .uploadToSignedUrl(target.path, target.token, file, {
              contentType: file.type,
              cacheControl: '31536000',
            })

          if (error) {
            if (uploadedPaths.length > 0) void discardStoryImageUploads(uploadedPaths)
            setUploadError('We could not upload that photograph. Check your connection and try again.')
            return
          }
          uploadedPaths.push(target.path)
        }

        if (coverToUpload) coverPath = uploadedPaths[0]
        if (galleryToUpload.length > 0) galleryPaths = uploadedPaths.slice(coverToUpload ? 1 : 0)
        setUploaded({ coverPath, galleryPaths })
      } finally {
        setUploading(false)
      }
    }

    if (coverPath) formData.set('coverUpload', coverPath)
    if (galleryPaths.length > 0) formData.set('galleryUploads', JSON.stringify(galleryPaths))
    startTransition(() => formAction(formData))
  }

  const coverError = localErrors.cover ?? errors.cover
  const galleryError = localErrors.gallery ?? errors.gallery

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
      {story && <input type="hidden" name="storyId" value={story.id} />}
      <div className="grid min-w-0 gap-6">
        {(uploadError || (state.status === 'error' && state.message)) && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-white p-4 text-sm leading-relaxed text-destructive"
          >
            <CircleAlert size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
            <p>{uploadError ?? state.message}</p>
          </div>
        )}

        <section aria-labelledby="editor-story-heading" className="grid gap-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div>
            <h2 id="editor-story-heading" className="font-serif text-xl font-bold text-forest-deep">
              The story
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Everything here comes from the storyteller. Nothing is written for you — leave the
              fields accurate to their own words.
            </p>
          </div>

          <div>
            <label htmlFor="story-title" className="form-label">
              Story title *
            </label>
            <input
              id="story-title"
              name="title"
              type="text"
              required
              maxLength={160}
              value={values.title}
              onChange={(event) => setField('title', event.target.value)}
              className="form-input"
              placeholder="A compelling title for the story"
              aria-invalid={errors.title ? true : undefined}
              aria-describedby={errors.title ? 'story-title-error' : 'story-title-hint'}
            />
            {errors.title ? (
              <p id="story-title-error" className="form-error">
                {errors.title}
              </p>
            ) : (
              <p id="story-title-hint" className="form-hint">
                Up to 160 characters.
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="story-full-name" className="form-label">
                Full name *
              </label>
              <input
                id="story-full-name"
                name="fullName"
                type="text"
                required
                maxLength={120}
                value={values.fullName}
                onChange={(event) => setField('fullName', event.target.value)}
                className="form-input"
                placeholder="The storyteller's full name"
                aria-invalid={errors.fullName ? true : undefined}
                aria-describedby={errors.fullName ? 'story-full-name-error' : undefined}
              />
              {errors.fullName && (
                <p id="story-full-name-error" className="form-error">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="story-relationship-key" className="form-label">
                Category of connection *
              </label>
              <select
                id="story-relationship-key"
                name="relationshipKey"
                value={values.relationshipKey}
                onChange={(event) =>
                  setField('relationshipKey', event.target.value as RelationshipKey)
                }
                className="form-input"
                aria-invalid={errors.relationshipKey ? true : undefined}
                aria-describedby={errors.relationshipKey ? 'story-relationship-key-error' : undefined}
              >
                {relationshipOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.relationshipKey && (
                <p id="story-relationship-key-error" className="form-error">
                  {errors.relationshipKey}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="story-relationship" className="form-label">
              Relationship with the library *
            </label>
            <input
              id="story-relationship"
              name="relationship"
              type="text"
              required
              maxLength={140}
              value={values.relationship}
              onChange={(event) => setField('relationship', event.target.value)}
              className="form-input"
              placeholder="e.g. Former student, Class of 2022, or Volunteer since 2023"
              aria-invalid={errors.relationship ? true : undefined}
              aria-describedby={errors.relationship ? 'story-relationship-error' : 'story-relationship-hint'}
            />
            {errors.relationship ? (
              <p id="story-relationship-error" className="form-error">
                {errors.relationship}
              </p>
            ) : (
              <p id="story-relationship-hint" className="form-hint">
                Shown under the storyteller&apos;s name on Our Stories.
              </p>
            )}
          </div>

          <div>
            <div className="flex items-end justify-between gap-3">
              <label htmlFor="story-excerpt" className="form-label">
                Short introductory excerpt
              </label>
              <span className="mb-1.5 text-xs tabular-nums text-ink-soft">
                {values.excerpt.length}/400
              </span>
            </div>
            <textarea
              id="story-excerpt"
              name="excerpt"
              rows={3}
              maxLength={400}
              value={values.excerpt}
              onChange={(event) => setField('excerpt', event.target.value)}
              className="form-input"
              placeholder="One or two sentences that introduce the story"
              aria-invalid={errors.excerpt ? true : undefined}
              aria-describedby={errors.excerpt ? 'story-excerpt-error' : 'story-excerpt-hint'}
            />
            {errors.excerpt ? (
              <p id="story-excerpt-error" className="form-error">
                {errors.excerpt}
              </p>
            ) : (
              <p id="story-excerpt-hint" className="form-hint">
                Appears on story cards, the featured spread and the homepage. Required before
                publishing (up to 400 characters).
              </p>
            )}
          </div>

          <div>
            <label htmlFor="story-body" className="form-label">
              Full story
            </label>
            <MarkdownField
              id="story-body"
              name="body"
              value={values.body}
              onChange={(value) => setField('body', value)}
              invalid={Boolean(errors.body)}
              describedBy={errors.body ? 'story-body-error' : 'story-body-hint'}
            />
            {errors.body ? (
              <p id="story-body-error" className="form-error">
                {errors.body}
              </p>
            ) : (
              <p id="story-body-hint" className="form-hint">
                Use the toolbar to add headings, bold or italic text, quotations, lists and links.
                Leave blank lines between paragraphs.
              </p>
            )}
          </div>
        </section>

        <section aria-labelledby="editor-photos-heading" className="grid gap-6 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div>
            <h2 id="editor-photos-heading" className="font-serif text-xl font-bold text-forest-deep">
              Photographs
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Upload the storyteller&apos;s personal photograph and any additional photographs.
              JPG, PNG, WebP or AVIF, up to {MAX_IMAGE_MB} MB each.
            </p>
          </div>

          <div>
            <p className="form-label">Cover photograph</p>

            {coverPreview ? (
              <div className="relative overflow-hidden rounded-xl border border-line bg-cream-deep">
                {/* Local object URL preview — not a remote image. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverPreview}
                  alt="Preview of the new cover photograph"
                  className="max-h-[340px] w-full bg-cream-deep object-cover"
                />
                <div className="flex items-center justify-between gap-3 border-t border-line bg-white px-3.5 py-2.5">
                  <span className="min-w-0 truncate text-sm text-ink">{coverFile?.name}</span>
                  <button
                    type="button"
                    onClick={clearNewCover}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-destructive hover:bg-cream"
                  >
                    <X size={13} aria-hidden="true" />
                    Remove new photo
                  </button>
                </div>
              </div>
            ) : story?.coverImageUrl && !removeCover ? (
              <div className="overflow-hidden rounded-xl border border-line bg-cream-deep">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={story.coverImageUrl}
                  alt={story.coverImageAlt || 'Current cover photograph'}
                  className="max-h-[340px] w-full bg-cream-deep object-cover"
                />
                <div className="border-t border-line bg-white px-3.5 py-2.5">
                  <label className="flex items-center gap-2.5 text-sm text-ink">
                    <input
                      type="checkbox"
                      name="removeCover"
                      checked={removeCover}
                      onChange={(event) => setRemoveCover(event.target.checked)}
                      className="size-4 shrink-0 accent-[var(--destructive)]"
                    />
                    Remove the current cover photograph when saving
                  </label>
                </div>
              </div>
            ) : (
              <div className="flex min-h-36 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-cream px-4 py-6 text-center text-sm text-ink-soft">
                <ImagePlus size={22} aria-hidden="true" className="text-forest-mid" />
                {removeCover && story?.coverImageUrl
                  ? 'The current cover photograph will be removed when you save.'
                  : 'No cover photograph yet. Upload the storyteller’s personal photograph below.'}
              </div>
            )}

            <div className="mt-3">
              <label htmlFor="story-cover" className="form-label">
                {story?.coverImageUrl || coverFile ? 'Replace cover photograph' : 'Upload cover photograph'}
              </label>
              <input
                ref={coverInputRef}
                id="story-cover"
                name="cover"
                type="file"
                accept={IMAGE_ACCEPT_ATTRIBUTE}
                onChange={handleCoverChange}
                className="block w-full cursor-pointer rounded-lg border border-line bg-cream text-sm text-ink-soft file:mr-4 file:cursor-pointer file:rounded-l-lg file:border-0 file:bg-forest file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-cream hover:file:bg-forest-deep"
                aria-invalid={coverError ? true : undefined}
                aria-describedby={coverError ? 'story-cover-error' : undefined}
              />
              {coverError && (
                <p id="story-cover-error" className="form-error">
                  {coverError}
                </p>
              )}
            </div>

            <div className="mt-4">
              <label htmlFor="story-cover-alt" className="form-label">
                Cover photograph description{' '}
                <span className="font-normal text-ink-soft">(alt text)</span>
              </label>
              <input
                id="story-cover-alt"
                name="coverAlt"
                type="text"
                maxLength={300}
                value={values.coverAlt}
                onChange={(event) => setField('coverAlt', event.target.value)}
                className="form-input"
                placeholder="e.g. Amina reading in the library’s reading room"
                aria-invalid={errors.coverAlt ? true : undefined}
                aria-describedby={errors.coverAlt ? 'story-cover-alt-error' : 'story-cover-alt-hint'}
              />
              {errors.coverAlt ? (
                <p id="story-cover-alt-error" className="form-error">
                  {errors.coverAlt}
                </p>
              ) : (
                <p id="story-cover-alt-hint" className="form-hint">
                  Describes the photograph for people who use screen readers. If left blank, a
                  description is generated from the story title and name.
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-line pt-6">
            <p className="form-label">Additional photographs</p>

            {story && story.photos.length > 0 ? (
              <ul className="grid gap-4 sm:grid-cols-2">
                {story.photos.map((photo, index) => {
                  const removed = removedPhotoIds.includes(photo.id)
                  const edit = photoEdits[photo.id] ?? { caption: '', alt: '' }
                  return (
                    <li
                      key={photo.id}
                      className={`overflow-hidden rounded-xl border bg-white ${
                        removed ? 'border-destructive/40 opacity-60' : 'border-line'
                      }`}
                    >
                      <input type="hidden" name="photo_id" value={photo.id} />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.imageUrl}
                        alt={photo.altText || photo.caption || `Gallery photograph ${index + 1}`}
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <div className="grid gap-3 p-3.5">
                        <div>
                          <label htmlFor={`photo-caption-${photo.id}`} className="form-label">
                            Caption
                          </label>
                          <input
                            id={`photo-caption-${photo.id}`}
                            name={`photo_caption_${photo.id}`}
                            type="text"
                            maxLength={300}
                            value={edit.caption}
                            disabled={removed}
                            onChange={(event) =>
                              setPhotoEdits((current) => ({
                                ...current,
                                [photo.id]: { ...edit, caption: event.target.value },
                              }))
                            }
                            className="form-input"
                            placeholder="Optional caption"
                          />
                        </div>
                        <div>
                          <label htmlFor={`photo-alt-${photo.id}`} className="form-label">
                            Photo description (alt text)
                          </label>
                          <input
                            id={`photo-alt-${photo.id}`}
                            name={`photo_alt_${photo.id}`}
                            type="text"
                            maxLength={300}
                            value={edit.alt}
                            disabled={removed}
                            onChange={(event) =>
                              setPhotoEdits((current) => ({
                                ...current,
                                [photo.id]: { ...edit, alt: event.target.value },
                              }))
                            }
                            className="form-input"
                            placeholder="What the photograph shows"
                          />
                        </div>
                        <label className="flex items-center gap-2 text-sm text-ink">
                          <input
                            type="checkbox"
                            name={`photo_remove_${photo.id}`}
                            checked={removed}
                            onChange={(event) => togglePhotoRemoved(photo.id, event.target.checked)}
                            className="size-4 shrink-0 accent-[var(--destructive)]"
                          />
                          Remove this photograph when saving
                        </label>
                      </div>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="text-sm text-ink-soft">No additional photographs yet.</p>
            )}

            <div className="mt-4">
              <label htmlFor="story-gallery" className="form-label">
                Add additional photographs
              </label>
              <input
                ref={galleryInputRef}
                id="story-gallery"
                name="gallery"
                type="file"
                accept={IMAGE_ACCEPT_ATTRIBUTE}
                multiple
                onChange={handleGalleryChange}
                className="block w-full cursor-pointer rounded-lg border border-line bg-cream text-sm text-ink-soft file:mr-4 file:cursor-pointer file:rounded-l-lg file:border-0 file:bg-forest file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-cream hover:file:bg-forest-deep"
                aria-invalid={galleryError ? true : undefined}
                aria-describedby={galleryError ? 'story-gallery-error' : 'story-gallery-hint'}
              />
              {galleryError ? (
                <p id="story-gallery-error" className="form-error">
                  {galleryError}
                </p>
              ) : (
                <p id="story-gallery-hint" className="form-hint">
                  Choose one or several photographs at once (up to {MAX_GALLERY_PHOTOS} in total
                  per story). Captions and descriptions can be edited after saving.
                </p>
              )}

              {galleryFiles.length > 0 && (
                <div className="mt-3 rounded-lg border border-line bg-cream px-3.5 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-forest-deep">
                      {galleryFiles.length} photograph{galleryFiles.length === 1 ? '' : 's'}{' '}
                      ready to upload when you save
                    </p>
                    <button
                      type="button"
                      onClick={clearGallerySelection}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-destructive hover:bg-white"
                    >
                      <X size={13} aria-hidden="true" />
                      Clear selection
                    </button>
                  </div>
                  <ul className="mt-2 grid gap-1 text-xs text-ink-soft">
                    {galleryFiles.map((file, index) => (
                      <li key={`${file.name}-${index}`} className="truncate">
                        {file.name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:sticky lg:top-6">
        <section aria-labelledby="editor-publication-heading" className="grid gap-4 rounded-2xl border border-line bg-white p-5">
          <div>
            <h2 id="editor-publication-heading" className="font-serif text-xl font-bold text-forest-deep">
              Publication
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              {isPublished
                ? 'This story is published on Our Stories.'
                : 'This story is a draft — only administrators can see it.'}
            </p>
          </div>

          <div>
            <label htmlFor="story-publication-date" className="form-label">
              Publication date
            </label>
            <input
              id="story-publication-date"
              name="publicationDate"
              type="date"
              required
              value={values.publicationDate}
              onChange={(event) => setField('publicationDate', event.target.value)}
              className="form-input"
              aria-invalid={errors.publicationDate ? true : undefined}
              aria-describedby={errors.publicationDate ? 'story-publication-date-error' : undefined}
            />
            {errors.publicationDate && (
              <p id="story-publication-date-error" className="form-error">
                {errors.publicationDate}
              </p>
            )}
          </div>

          <fieldset className="grid gap-3 border-t border-line pt-4">
            <legend className="sr-only">Feature settings</legend>

            <label className="flex items-start gap-2.5 text-sm leading-relaxed text-ink">
              <input
                type="checkbox"
                name="isFeatured"
                checked={values.isFeatured}
                onChange={(event) => setField('isFeatured', event.target.checked)}
                className="mt-1 size-4 shrink-0 accent-[var(--forest)]"
                aria-describedby="story-featured-hint"
              />
              <span>
                <span className="font-semibold text-forest-deep">Feature this story</span>
                <span className="block text-xs text-ink-soft" id="story-featured-hint">
                  Gives the story the large spot at the top of Our Stories. Only one story is
                  featured at a time — featuring a new story replaces the current one. The story
                  must be published first.
                </span>
              </span>
            </label>
            {errors.isFeatured && <p className="form-error">{errors.isFeatured}</p>}

            <label className="flex items-start gap-2.5 text-sm leading-relaxed text-ink">
              <input
                type="checkbox"
                name="showOnHomepage"
                checked={values.showOnHomepage}
                onChange={(event) => setField('showOnHomepage', event.target.checked)}
                className="mt-1 size-4 shrink-0 accent-[var(--forest)]"
                aria-describedby="story-homepage-hint"
              />
              <span>
                <span className="font-semibold text-forest-deep">Show on the homepage</span>
                <span className="block text-xs text-ink-soft" id="story-homepage-hint">
                  Adds the story to the homepage &ldquo;Our Stories&rdquo; section once it is
                  published.
                </span>
              </span>
            </label>
          </fieldset>

          <div className="grid gap-2.5 border-t border-line pt-4">
            <button type="submit" name="intent" value="published" className="btn btn-primary w-full" disabled={pending}>
              {pending ? (
                <LoaderCircle size={17} className="spin" aria-hidden="true" />
              ) : isPublished ? (
                <Save size={16} aria-hidden="true" />
              ) : (
                <Send size={16} aria-hidden="true" />
              )}
              {pending ? 'Saving…' : isPublished ? 'Save changes' : 'Publish story'}
            </button>
            <button type="submit" name="intent" value="draft" className="btn btn-outline w-full" disabled={pending}>
              {isPublished ? 'Move to drafts (unpublish)' : 'Save as draft'}
            </button>
            {isPublished && (
              <p className="text-xs leading-relaxed text-ink-soft">
                Moving a published story to drafts hides it from Our Stories and the homepage
                immediately.
              </p>
            )}
          </div>

          {pending && (
            <p className="flex items-center gap-2 text-xs text-ink-soft" role="status">
              <CircleCheck size={14} aria-hidden="true" className="text-forest-mid" />
              {uploading ? 'Uploading photographs…' : 'Saving your story…'}
            </p>
          )}
        </section>
      </div>
    </form>
  )
}
