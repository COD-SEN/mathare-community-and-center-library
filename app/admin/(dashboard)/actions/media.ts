'use server'

import { getAdminSession, createSignedImageUpload, resolveUploadedImage, uploadPublicImage, validateImageFile } from '@/lib/admin'
import { requireStaff, serviceClient, logActivity, createNotification, revalidatePaths } from '@/lib/admin/server'
import { STORY_IMAGES_BUCKET } from '@/lib/stories'
import { createAdminClient } from '@/lib/supabase/admin'

export type MediaUploadState = {
  status: 'idle' | 'error' | 'success'
  message?: string
  uploaded?: number
}

export type PrepareMediaUploadsResult =
  | { ok: true; targets: { path: string; token: string }[] }
  | { ok: false; message: string }

const CATEGORIES = ['reading', 'digital', 'activities', 'community', 'spaces']
const SECTIONS = ['gallery', 'homepage', 'stories', 'about', 'history', 'programmes', 'events', 'general']
const STATUSES = ['draft', 'published', 'archived']
const MAX_MEDIA_UPLOADS = 20

/**
 * Mints short-lived signed upload URLs so photographs go straight from the
 * browser to the story-images bucket instead of travelling inside the Server
 * Action body (Next.js caps those at 1 MB, Vercel Functions at 4.5 MB).
 */
export async function prepareMediaUploads(
  requests: { type: string; size: number }[],
): Promise<PrepareMediaUploadsResult> {
  const session = await getAdminSession()
  if (!session || !session.user || !session.can('media.manage')) {
    return { ok: false, message: 'Your role does not have permission to upload photographs.' }
  }
  const admin = createAdminClient()
  if (!admin) return { ok: false, message: 'Storage is not configured.' }

  if (!Array.isArray(requests) || requests.length === 0) return { ok: true, targets: [] }
  if (requests.length > MAX_MEDIA_UPLOADS) {
    return { ok: false, message: 'Upload up to 20 photographs at a time.' }
  }

  const targets: { path: string; token: string }[] = []
  for (const request of requests) {
    const created = await createSignedImageUpload(
      admin,
      'media',
      String(request?.type ?? ''),
      Number(request?.size),
    )
    if ('error' in created) return { ok: false, message: created.error }
    targets.push({ path: created.path, token: created.token })
  }
  return { ok: true, targets }
}

type IncomingUpload = { path: string; name: string }

function parseIncomingUploads(formData: FormData): IncomingUpload[] {
  const raw = formData.get('uploads')
  if (typeof raw !== 'string' || !raw.trim()) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.slice(0, MAX_MEDIA_UPLOADS).map((entry) => {
      const record = (entry ?? {}) as Record<string, unknown>
      return {
        path: typeof record.path === 'string' ? record.path : '',
        name: typeof record.name === 'string' ? record.name.slice(0, 200) : '',
      }
    })
  } catch {
    return []
  }
}

function titleFromFileName(name: string) {
  return (
    name
      .replace(/\.[^.]+$/, '')
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 140) || 'Library photograph'
  )
}

export async function uploadMediaAction(
  _prevState: MediaUploadState,
  formData: FormData,
): Promise<MediaUploadState> {
  const session = await requireStaff('/admin/media/upload')
  if (!session.can('media.manage')) {
    return { status: 'error', message: 'Your role does not have permission to upload photographs.' }
  }

  const admin = serviceClient()
  if (!admin) return { status: 'error', message: 'Storage is not configured.' }

  const files = formData
    .getAll('files')
    .filter(
      (entry): entry is File =>
        typeof entry === 'object' && entry !== null && 'size' in entry && entry.size > 0,
    )
  const uploads = parseIncomingUploads(formData)
  const total = files.length + uploads.length

  if (total === 0) {
    return { status: 'error', message: 'Choose at least one photograph to upload.' }
  }
  if (total > MAX_MEDIA_UPLOADS) {
    return { status: 'error', message: 'Upload up to 20 photographs at a time.' }
  }

  const albumIdRaw = String(formData.get('album_id') ?? '').trim()
  const albumId = /^[0-9a-f-]{36}$/i.test(albumIdRaw) ? albumIdRaw : null
  const categoryRaw = String(formData.get('category') ?? 'spaces')
  const category = CATEGORIES.includes(categoryRaw) ? categoryRaw : 'spaces'
  const sectionRaw = String(formData.get('section') ?? 'gallery')
  const section = SECTIONS.includes(sectionRaw) ? sectionRaw : 'gallery'
  const statusRaw = String(formData.get('status') ?? 'published')
  const status = STATUSES.includes(statusRaw) ? statusRaw : 'published'
  const isFeatured = formData.get('is_featured') === 'on'
  const showSlideshow = formData.get('show_in_slideshow') === 'on'
  const sharedCaption = String(formData.get('caption') ?? '').trim().slice(0, 400)

  const errors: string[] = []
  let uploaded = 0
  let slideIndex = 100

  async function recordPhoto(input: { url: string; path: string; title: string; label: string }) {
    const { error } = await admin!.from('media_assets').insert({
      url: input.url,
      storage_path: input.path,
      title: input.title,
      caption: sharedCaption || null,
      alt_text: sharedCaption || input.title,
      album_id: albumId,
      category,
      section,
      status,
      is_featured: isFeatured,
      show_in_slideshow: showSlideshow,
      slide_order: slideIndex,
      sort_order: slideIndex,
      uploaded_by: session.user.id,
    })
    slideIndex += 1

    if (error) {
      console.error('Could not save uploaded photograph', error)
      await admin!.storage.from(STORY_IMAGES_BUCKET).remove([input.path]).catch(() => undefined)
      errors.push(`${input.label}: photograph could not be saved`)
      return
    }
    uploaded += 1
  }

  // Photographs already placed in Storage by the browser.
  for (const entry of uploads) {
    const label = entry.name || 'Photograph'
    const resolved = await resolveUploadedImage(admin, entry.path)
    if ('error' in resolved) {
      errors.push(`${label}: ${resolved.error}`)
      continue
    }
    await recordPhoto({
      url: resolved.url,
      path: resolved.path,
      title: titleFromFileName(entry.name),
      label,
    })
  }

  // Direct file inputs (fallback for forms posted without the browser upload step).
  for (const file of files) {
    const problem = await validateImageFile(file)
    if (problem) {
      errors.push(`${file.name}: ${problem}`)
      continue
    }

    const upload = await uploadPublicImage(admin, file, 'media')
    if ('error' in upload) {
      errors.push(`${file.name}: ${upload.error}`)
      continue
    }

    await recordPhoto({
      url: upload.url,
      path: upload.path,
      title: titleFromFileName(file.name),
      label: file.name,
    })
  }

  if (uploaded > 0) {
    await logActivity(admin, session.user.id, 'media.upload', 'media_assets', null, {
      uploaded,
      section,
      category,
    })
    await createNotification(admin, {
      type: 'media',
      title: `${uploaded} new photograph${uploaded === 1 ? '' : 's'} uploaded`,
      message: `Added to the media library under ${section} › ${category}.`,
      link: '/admin/media',
    })
    revalidatePaths(['/', '/gallery', '/admin/media', '/admin/media/upload'])
  }

  if (errors.length > 0) {
    return {
      status: uploaded > 0 ? 'success' : 'error',
      uploaded,
      message: `${uploaded > 0 ? `${uploaded} uploaded. ` : ''}${errors.length} problem${errors.length === 1 ? '' : 's'}: ${errors.join('; ')}`,
    }
  }

  return {
    status: 'success',
    uploaded,
    message: `${uploaded} photograph${uploaded === 1 ? '' : 's'} uploaded to the media library.`,
  }
}
