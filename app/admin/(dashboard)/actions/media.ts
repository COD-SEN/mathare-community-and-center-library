'use server'

import { requireStaff, serviceClient, logActivity, createNotification, revalidatePaths } from '@/lib/admin/server'
import { uploadPublicImage, validateImageFile } from '@/lib/admin'
import { STORY_IMAGES_BUCKET } from '@/lib/stories'

export type MediaUploadState = {
  status: 'idle' | 'error' | 'success'
  message?: string
  uploaded?: number
}

const CATEGORIES = ['reading', 'digital', 'activities', 'community', 'spaces']
const SECTIONS = ['gallery', 'homepage', 'stories', 'about', 'history', 'programmes', 'events', 'general']
const STATUSES = ['draft', 'published', 'archived']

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

  if (files.length === 0) {
    return { status: 'error', message: 'Choose at least one photograph to upload.' }
  }
  if (files.length > 20) {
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

    const title =
      file.name
        .replace(/\.[^.]+$/, '')
        .replace(/[-_]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 140) || 'Library photograph'

    const { error } = await admin.from('media_assets').insert({
      url: upload.url,
      storage_path: upload.path,
      title,
      caption: sharedCaption || null,
      alt_text: sharedCaption || title,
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
      await admin.storage.from(STORY_IMAGES_BUCKET).remove([upload.path]).catch(() => undefined)
      errors.push(`${file.name}: photograph could not be saved`)
      continue
    }
    uploaded += 1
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
