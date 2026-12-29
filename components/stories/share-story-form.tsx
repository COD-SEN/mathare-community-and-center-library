'use client'

import Link from 'next/link'
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { CircleAlert, CircleCheck, ImagePlus, LoaderCircle, Send, X } from 'lucide-react'
import { storySubmissionSchema } from '@/lib/stories-submission'
import {
  ACCEPTED_IMAGE_TYPES,
  IMAGE_ACCEPT_ATTRIBUTE,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_MB,
  relationshipOptions,
  STORY_SUBMISSIONS_BUCKET,
  type RelationshipKey,
} from '@/lib/stories'
import { createClient } from '@/lib/supabase/client'

type FieldKey = 'fullName' | 'email' | 'relationshipKey' | 'relationship' | 'title' | 'excerpt' | 'body' | 'permission' | 'photo'
type FieldErrors = Partial<Record<FieldKey, string>>

type Values = {
  fullName: string
  email: string
  relationshipKey: RelationshipKey | ''
  relationship: string
  title: string
  excerpt: string
  body: string
  permission: boolean
}

type Status = { kind: 'idle' } | { kind: 'success'; message: string } | { kind: 'error'; message: string }

const emptyValues: Values = {
  fullName: '',
  email: '',
  relationshipKey: '',
  relationship: '',
  title: '',
  excerpt: '',
  body: '',
  permission: false,
}

function photoProblem(file: File): string | null {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return 'Please choose a JPG, PNG, WebP or AVIF photograph.'
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `Photographs must be ${MAX_IMAGE_MB} MB or smaller.`
  }
  return null
}

export function ShareStoryForm() {
  const [values, setValues] = useState<Values>(emptyValues)
  const [photo, setPhoto] = useState<File | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [pending, setPending] = useState(false)
  const startedAt = useRef(Date.now())
  const photoInputRef = useRef<HTMLInputElement>(null)

  function clearError(key: FieldKey) {
    setFieldErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const target = event.target
    const name = target.name as keyof Values

    if (target instanceof HTMLInputElement && target.type === 'checkbox') {
      setValues((current) => ({ ...current, [name]: target.checked }))
    } else {
      setValues((current) => ({ ...current, [name]: target.value }))
    }
    clearError(name as FieldKey)
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    if (!file) {
      setPhoto(null)
      clearError('photo')
      return
    }

    const problem = photoProblem(file)
    if (problem) {
      setPhoto(null)
      setFieldErrors((current) => ({ ...current, photo: problem }))
      if (photoInputRef.current) photoInputRef.current.value = ''
      return
    }

    setPhoto(file)
    clearError('photo')
  }

  function removePhoto() {
    setPhoto(null)
    clearError('photo')
    if (photoInputRef.current) photoInputRef.current.value = ''
  }

  function resetForm() {
    setValues(emptyValues)
    setPhoto(null)
    setFieldErrors({})
    setStatus({ kind: 'idle' })
    startedAt.current = Date.now()
    if (photoInputRef.current) photoInputRef.current.value = ''
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const formData = new FormData(event.currentTarget)
    const parsed = storySubmissionSchema.safeParse({
      fullName: values.fullName,
      email: values.email,
      relationshipKey: values.relationshipKey,
      relationship: values.relationship,
      title: values.title,
      excerpt: values.excerpt,
      body: values.body,
      permission: values.permission,
      website: String(formData.get('website') ?? ''),
      startedAt: startedAt.current,
    })

    if (!parsed.success) {
      const errors: FieldErrors = {}
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '') as FieldKey
        if (key && !errors[key]) errors[key] = issue.message
      }
      setFieldErrors(errors)
      setStatus({ kind: 'error', message: 'Please check the highlighted fields and try again.' })
      return
    }

    setFieldErrors({})
    setStatus({ kind: 'idle' })
    setPending(true)

    try {
      // The photograph goes straight from the browser to the private
      // submissions bucket; the form itself is sent as a small JSON body.
      let photoPath: string | null = null
      if (photo) {
        const targetResponse = await fetch('/api/stories/uploads', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ type: photo.type, size: photo.size }),
        })
        const target = (await targetResponse.json().catch(() => null)) as {
          ok?: boolean
          path?: string
          token?: string
          message?: string
        } | null

        if (!targetResponse.ok || !target?.ok || !target.path || !target.token) {
          setStatus({
            kind: 'error',
            message:
              target?.message ??
              'We could not start the photograph upload. Please try again, or send your story without it.',
          })
          return
        }

        const supabase = createClient()
        const { error: uploadError } = await supabase.storage
          .from(STORY_SUBMISSIONS_BUCKET)
          .uploadToSignedUrl(target.path, target.token, photo, {
            contentType: photo.type,
            cacheControl: '3600',
          })

        if (uploadError) {
          setStatus({
            kind: 'error',
            message:
              'We could not upload your photograph. Please try again, or send your story without it.',
          })
          return
        }
        photoPath = target.path
      }

      const response = await fetch('/api/stories/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          fullName: values.fullName,
          email: values.email,
          relationshipKey: values.relationshipKey,
          relationship: values.relationship,
          title: values.title,
          excerpt: values.excerpt,
          body: values.body,
          permission: values.permission,
          website: String(formData.get('website') ?? ''),
          startedAt: startedAt.current,
          photoPath,
        }),
      })
      const result = (await response.json().catch(() => null)) as {
        ok?: boolean
        message?: string
        fieldErrors?: FieldErrors
      } | null

      if (response.ok && result?.ok) {
        setStatus({
          kind: 'success',
          message:
            result.message ??
            'Your story has been sent to the library team. If it is approved for publication, we will be in touch by email.',
        })
        setValues(emptyValues)
        setPhoto(null)
        startedAt.current = Date.now()
        if (photoInputRef.current) photoInputRef.current.value = ''
        return
      }

      if (result?.fieldErrors) setFieldErrors(result.fieldErrors)
      setStatus({
        kind: 'error',
        message:
          result?.message ??
          'We could not send your story right now. Please try again in a moment.',
      })
    } catch {
      setStatus({
        kind: 'error',
        message: 'We could not reach the submission service. Please check your connection and try again.',
      })
    } finally {
      setPending(false)
    }
  }

  const err = (key: FieldKey) => fieldErrors[key]

  if (status.kind === 'success') {
    return (
      <div className="rounded-2xl border border-line border-t-[3px] border-t-terracotta bg-white p-6 sm:p-8">
        <div role="status">
          <span className="grid size-12 place-items-center rounded-full bg-forest text-cream">
            <CircleCheck size={24} aria-hidden="true" />
          </span>
          <h2 className="mt-5 font-serif text-2xl font-bold text-forest-deep sm:text-3xl">
            Thank you — your story is with us.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{status.message}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
            Every submission is read by a member of the library team before it is published, so
            please allow some time for a reply.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn btn-outline btn-sm" onClick={resetForm}>
              Share another story
            </button>
            <Link href="/stories" className="btn btn-primary btn-sm">
              Back to Our Stories
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-line border-t-[3px] border-t-terracotta bg-white p-6 sm:p-8">
      <h2 className="font-serif text-2xl font-bold text-forest-deep sm:text-3xl">
        Tell us your story
      </h2>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
        Fields marked with an asterisk are required. Your email address is only used to contact
        you about this story.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 grid gap-5">
        {status.kind === 'error' && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-cream p-4 text-sm leading-relaxed text-destructive"
          >
            <CircleAlert size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
            <p>{status.message}</p>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="story-full-name" className="form-label">
              Full name *
            </label>
            <input
              id="story-full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              maxLength={120}
              value={values.fullName}
              onChange={handleChange}
              className="form-input"
              placeholder="Your full name"
              aria-invalid={err('fullName') ? true : undefined}
              aria-describedby={err('fullName') ? 'story-full-name-error' : undefined}
            />
            {err('fullName') && (
              <p id="story-full-name-error" className="form-error">
                {err('fullName')}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="story-email" className="form-label">
              Email address *
            </label>
            <input
              id="story-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              maxLength={254}
              value={values.email}
              onChange={handleChange}
              className="form-input"
              placeholder="you@example.com"
              aria-invalid={err('email') ? true : undefined}
              aria-describedby={err('email') ? 'story-email-error' : undefined}
            />
            {err('email') && (
              <p id="story-email-error" className="form-error">
                {err('email')}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="story-relationship-key" className="form-label">
              Your connection to the library *
            </label>
            <select
              id="story-relationship-key"
              name="relationshipKey"
              required
              value={values.relationshipKey}
              onChange={handleChange}
              className="form-input"
              aria-invalid={err('relationshipKey') ? true : undefined}
              aria-describedby={err('relationshipKey') ? 'story-relationship-key-error' : undefined}
            >
              <option value="">Please choose one…</option>
              {relationshipOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {err('relationshipKey') && (
              <p id="story-relationship-key-error" className="form-error">
                {err('relationshipKey')}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="story-relationship" className="form-label">
              Tell us a little more <span className="font-normal text-ink-soft">(optional)</span>
            </label>
            <input
              id="story-relationship"
              name="relationship"
              type="text"
              maxLength={140}
              value={values.relationship}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g. Former student, Class of 2022"
              aria-invalid={err('relationship') ? true : undefined}
              aria-describedby={err('relationship') ? 'story-relationship-error' : undefined}
            />
            {err('relationship') && (
              <p id="story-relationship-error" className="form-error">
                {err('relationship')}
              </p>
            )}
          </div>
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
            onChange={handleChange}
            className="form-input"
            placeholder="Give your story a title"
            aria-invalid={err('title') ? true : undefined}
            aria-describedby={err('title') ? 'story-title-error' : 'story-title-hint'}
          />
          {err('title') ? (
            <p id="story-title-error" className="form-error">
              {err('title')}
            </p>
          ) : (
            <p id="story-title-hint" className="form-hint">
              Up to 160 characters.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="story-excerpt" className="form-label">
            Short summary <span className="font-normal text-ink-soft">(optional)</span>
          </label>
          <textarea
            id="story-excerpt"
            name="excerpt"
            rows={2}
            maxLength={400}
            value={values.excerpt}
            onChange={handleChange}
            className="form-input"
            placeholder="One or two sentences that introduce your story"
            aria-invalid={err('excerpt') ? true : undefined}
            aria-describedby={err('excerpt') ? 'story-excerpt-error' : 'story-excerpt-hint'}
          />
          {err('excerpt') ? (
            <p id="story-excerpt-error" className="form-error">
              {err('excerpt')}
            </p>
          ) : (
            <p id="story-excerpt-hint" className="form-hint">
              This may be shown on Our Stories and the homepage next to your title.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="story-body" className="form-label">
            Your story *
          </label>
          <textarea
            id="story-body"
            name="body"
            rows={12}
            required
            maxLength={40000}
            value={values.body}
            onChange={handleChange}
            className="form-input"
            placeholder="Share your experience, memories, achievements and connection with the library in your own words."
            aria-invalid={err('body') ? true : undefined}
            aria-describedby={err('body') ? 'story-body-error' : 'story-body-hint'}
          />
          {err('body') ? (
            <p id="story-body-error" className="form-error">
              {err('body')}
            </p>
          ) : (
            <p id="story-body-hint" className="form-hint">
              Write as much as you like — leave a blank line between paragraphs. Please do not
              include private information about other people without their permission.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="story-photo" className="form-label">
            A photograph <span className="font-normal text-ink-soft">(optional)</span>
          </label>
          <input
            ref={photoInputRef}
            id="story-photo"
            name="photo"
            type="file"
            accept={IMAGE_ACCEPT_ATTRIBUTE}
            onChange={handlePhotoChange}
            className="block w-full cursor-pointer rounded-lg border border-line bg-cream text-sm text-ink-soft file:mr-4 file:cursor-pointer file:rounded-l-lg file:border-0 file:bg-forest file:px-4 file:py-3 file:text-sm file:font-semibold file:text-cream hover:file:bg-forest-deep"
            aria-invalid={err('photo') ? true : undefined}
            aria-describedby={err('photo') ? 'story-photo-error' : 'story-photo-hint'}
          />
          {err('photo') ? (
            <p id="story-photo-error" className="form-error">
              {err('photo')}
            </p>
          ) : (
            <p id="story-photo-hint" className="form-hint">
              One photograph is plenty — a picture of you, or a moment that connects you to the
              library. JPG, PNG, WebP or AVIF, up to {MAX_IMAGE_MB} MB.
            </p>
          )}

          {photo && (
            <div className="mt-3 flex items-center gap-3 rounded-lg border border-line bg-cream px-3 py-2.5 text-sm text-ink">
              <ImagePlus size={17} aria-hidden="true" className="shrink-0 text-forest-mid" />
              <span className="min-w-0 flex-1 truncate">{photo.name}</span>
              <button
                type="button"
                onClick={removePhoto}
                className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-destructive hover:bg-white"
              >
                <X size={13} aria-hidden="true" />
                Remove
              </button>
            </div>
          )}
        </div>

        <div className="flex items-start gap-3">
          <input
            id="story-permission"
            name="permission"
            type="checkbox"
            checked={values.permission}
            onChange={handleChange}
            required
            className="mt-1 size-4 shrink-0 accent-[var(--forest)]"
            aria-invalid={err('permission') ? true : undefined}
            aria-describedby={err('permission') ? 'story-permission-error' : 'story-permission-hint'}
          />
          <div>
            <label htmlFor="story-permission" className="text-sm leading-relaxed text-ink">
              I confirm this story is mine to share, and I give Mathare Community Centre Library
              permission to publish my story and any photograph I send on its website. *
            </label>
            <p id="story-permission-hint" className="form-hint">
              The library team will review your story before anything is published. Read our{' '}
              <Link href="/privacy" className="font-medium text-forest underline">
                Privacy Policy
              </Link>
              .
            </p>
            {err('permission') && (
              <p id="story-permission-error" className="form-error">
                {err('permission')}
              </p>
            )}
          </div>
        </div>

        <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor="story-website">Leave this field blank</label>
          <input id="story-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <button type="submit" className="btn btn-primary w-full sm:w-fit" disabled={pending}>
          {pending ? (
            <LoaderCircle size={17} className="spin" aria-hidden="true" />
          ) : (
            <Send size={16} aria-hidden="true" />
          )}
          {pending ? 'Sending your story…' : 'Send my story'}
        </button>
      </form>
    </div>
  )
}
