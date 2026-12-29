'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import {
  getAdminSession,
  removePublicImages,
  todayIsoDate,
  uniqueStorySlug,
  uploadPublicImage,
  validateImageFile,
} from '@/lib/admin'
import type { StoryFormField, StoryFormState } from '@/lib/admin-types'
import { LOGIN_PATH } from '@/lib/auth/paths'
import {
  MAX_GALLERY_PHOTOS,
  normaliseLineBreaks,
  RELATIONSHIP_KEYS,
  relationshipLabel,
  STORY_IMAGES_BUCKET,
  STORY_SUBMISSIONS_BUCKET,
} from '@/lib/stories'
import { createAdminClient } from '@/lib/supabase/admin'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const storySchema = z.object({
  id: z.string().uuid().optional(),
  title: z
    .string()
    .trim()
    .min(3, 'Give the story a title of at least 3 characters.')
    .max(160, 'Keep the title under 160 characters.'),
  fullName: z
    .string()
    .trim()
    .min(2, 'Enter the full name of the person whose story this is.')
    .max(120, 'Keep the name under 120 characters.'),
  relationshipKey: z.enum(RELATIONSHIP_KEYS, {
    message: 'Choose how this person is connected to the library.',
  }),
  relationship: z
    .string()
    .trim()
    .min(2, 'Describe the relationship with the library, e.g. “Former student, Class of 2022”.')
    .max(140, 'Keep the relationship under 140 characters.'),
  excerpt: z.string().trim().max(400, 'Keep the excerpt under 400 characters.'),
  body: z.string().trim().max(40000, 'Keep the story under 40,000 characters.'),
  publicationDate: z.string().trim().regex(ISO_DATE, 'Choose a publication date.'),
  coverAlt: z.string().trim().max(300, 'Keep the photo description under 300 characters.'),
  isFeatured: z.boolean(),
  showOnHomepage: z.boolean(),
  intent: z.enum(['draft', 'published']),
  removeCover: z.boolean(),
})

function formBoolean(value: FormDataEntryValue | null) {
  return value === 'on' || value === 'true' || value === '1'
}

function formString(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

function collectFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const fieldErrors: Partial<Record<StoryFormField, string>> = {}
  for (const issue of issues) {
    const key = String(issue.path[0] ?? 'form') as StoryFormField
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message
  }
  return fieldErrors
}

function requireAdmin() {
  return getAdminSession()
}

/**
 * Administrators use their RLS-scoped client; other dashboard staff roles are
 * authorised by the capability checks below and act through the service role.
 */
function storyClient(session: NonNullable<Awaited<ReturnType<typeof getAdminSession>>>) {
  return session.isAdmin ? session.supabase : (createAdminClient() ?? session.supabase)
}

function revalidateStoryPages(slug?: string) {
  revalidatePath('/')
  revalidatePath('/stories')
  if (slug) revalidatePath(`/stories/${slug}`)
  revalidatePath('/admin')
  revalidatePath('/admin/stories')
  revalidatePath('/admin/submissions')
}

function fileEntries(formData: FormData, key: string): File[] {
  return formData
    .getAll(key)
    .filter((entry): entry is File => typeof entry === 'object' && entry !== null && 'size' in entry && entry.size > 0)
}

export async function saveStory(
  _prevState: StoryFormState,
  formData: FormData,
): Promise<StoryFormState> {
  const session = await requireAdmin()
  if (!session || !session.user || !session.can('stories.edit')) {
    return { status: 'error', message: 'Your role does not have permission to save stories.' }
  }
  const { user } = session
  const supabase = storyClient(session)

  const parsed = storySchema.safeParse({
    id: formString(formData, 'storyId') || undefined,
    title: formString(formData, 'title'),
    fullName: formString(formData, 'fullName'),
    relationshipKey: formString(formData, 'relationshipKey'),
    relationship: formString(formData, 'relationship'),
    excerpt: formString(formData, 'excerpt'),
    body: formString(formData, 'body'),
    publicationDate: formString(formData, 'publicationDate'),
    coverAlt: formString(formData, 'coverAlt'),
    isFeatured: formBoolean(formData.get('isFeatured')),
    showOnHomepage: formBoolean(formData.get('showOnHomepage')),
    intent: formString(formData, 'intent') === 'published' ? 'published' : 'draft',
    removeCover: formBoolean(formData.get('removeCover')),
  })

  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Please check the highlighted fields and try again.',
      fieldErrors: collectFieldErrors(parsed.error.issues),
    }
  }

  const fieldErrors: Partial<Record<StoryFormField, string>> = {}
  const data = parsed.data

  if (Number.isNaN(new Date(`${data.publicationDate}T00:00:00Z`).getTime())) {
    fieldErrors.publicationDate = 'Enter a valid publication date.'
  }

  if (data.intent === 'published') {
    if (data.excerpt.length < 20) {
      fieldErrors.excerpt = 'Add a short introductory excerpt (at least 20 characters) before publishing.'
    }
    if (data.body.length < 50) {
      fieldErrors.body = 'Write the full story (at least 50 characters) before publishing.'
    }
  }
  // Moving a story to drafts always clears the featured flag; the featured
  // toggle only applies to published stories.

  const coverFile = fileEntries(formData, 'cover')[0] ?? null
  const galleryFiles = fileEntries(formData, 'gallery')

  if (galleryFiles.length > MAX_GALLERY_PHOTOS) {
    fieldErrors.gallery = `Please add up to ${MAX_GALLERY_PHOTOS} photographs at a time.`
  }
  if (coverFile) {
    const problem = await validateImageFile(coverFile)
    if (problem) fieldErrors.cover = problem
  }
  for (const file of galleryFiles) {
    const problem = await validateImageFile(file)
    if (problem) {
      fieldErrors.gallery ??= problem
      break
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: 'error',
      message: 'Please check the highlighted fields and try again.',
      fieldErrors,
    }
  }

  // Load the existing story (and its current photographs) when editing.
  type ExistingPhoto = { id: string; image_url: string; sort_order: number }
  type ExistingStory = {
    id: string
    slug: string
    cover_image_url: string | null
    story_photos: ExistingPhoto[]
  }
  let existing: ExistingStory | null = null

  if (data.id) {
    const { data: row, error } = await supabase
      .from('stories')
      .select('id, slug, cover_image_url, story_photos ( id, image_url, sort_order )')
      .eq('id', data.id)
      .maybeSingle()

    if (error || !row) {
      console.error('Story lookup failed', error)
      return {
        status: 'error',
        message: 'That story could not be found. It may have been deleted.',
      }
    }
    existing = row as unknown as ExistingStory
  }

  const existingPhotos: ExistingPhoto[] = existing?.story_photos ?? []
  const photoIds = formData.getAll('photo_id').map(String).filter(Boolean)
  const knownPhotoIds = new Set(existingPhotos.map((photo) => photo.id))
  const removedPhotoIds = new Set(
    photoIds.filter((id) => knownPhotoIds.has(id) && formBoolean(formData.get(`photo_remove_${id}`))),
  )
  const removedPhotos = existingPhotos.filter((photo) => removedPhotoIds.has(photo.id))
  const keptPhotos = existingPhotos.filter((photo) => !removedPhotoIds.has(photo.id))

  if (keptPhotos.length + galleryFiles.length > MAX_GALLERY_PHOTOS) {
    return {
      status: 'error',
      message: 'Please check the highlighted fields and try again.',
      fieldErrors: {
        gallery: `A story can have up to ${MAX_GALLERY_PHOTOS} additional photographs. Remove a few and try again.`,
      },
    }
  }

  const storage = createAdminClient()
  if ((coverFile || galleryFiles.length > 0) && !storage) {
    return {
      status: 'error',
      message: 'Photo storage is not configured yet, so photographs cannot be uploaded right now.',
    }
  }

  const storyId = existing?.id ?? crypto.randomUUID()
  const slug = existing?.slug ?? (await uniqueStorySlug(supabase, data.title))
  const oldCoverUrl = existing?.cover_image_url ?? null

  let coverUrl: string | null = oldCoverUrl
  if (!existing && !coverFile) coverUrl = null
  if (data.removeCover && !coverFile) coverUrl = null

  if (coverFile && storage) {
    const upload = await uploadPublicImage(storage, coverFile, `stories/${storyId}`)
    if ('error' in upload) {
      return {
        status: 'error',
        message: 'Please check the highlighted fields and try again.',
        fieldErrors: { cover: upload.error },
      }
    }
    coverUrl = upload.url
  }

  const status = data.intent === 'published' ? 'published' : 'draft'
  const rawCategoryId = formString(formData, 'categoryId').trim()
  const categoryId = /^[0-9a-f-]{36}$/i.test(rawCategoryId) ? rawCategoryId : null
  const row = {
    title: data.title,
    full_name: data.fullName,
    relationship_key: data.relationshipKey,
    relationship: data.relationship,
    excerpt: normaliseLineBreaks(data.excerpt),
    body: normaliseLineBreaks(data.body),
    cover_image_url: coverUrl,
    cover_image_alt: coverUrl ? data.coverAlt || null : null,
    publication_date: data.publicationDate,
    is_featured: false,
    show_on_homepage: data.showOnHomepage,
    status,
    ...(formData.has('categoryId') ? { category_id: categoryId } : {}),
  }

  if (!existing) {
    const { error } = await supabase
      .from('stories')
      .insert({ id: storyId, slug, ...row, created_by: user.id })

    if (error) {
      console.error('Story insert failed', error)
      await removePublicImages(storage, [coverUrl])
      return {
        status: 'error',
        message: 'We could not save the story right now. Please try again in a moment.',
      }
    }
  } else {
    const { error } = await supabase.from('stories').update(row).eq('id', storyId)

    if (error) {
      console.error('Story update failed', error)
      return {
        status: 'error',
        message: 'We could not save your changes right now. Please try again in a moment.',
      }
    }
  }

  if (status === 'published' && data.isFeatured) {
    const { error } = await supabase.rpc('set_featured_story', { p_story_id: storyId })
    if (error) {
      console.error('Featuring story failed', error)
      revalidateStoryPages(slug)
      return {
        status: 'error',
        message:
          'The story was saved, but it could not be marked as the featured story. Please tick “Feature this story” and save again.',
      }
    }
  }

  // Update or remove photographs that already belong to the story.
  for (const photo of existingPhotos) {
    if (removedPhotoIds.has(photo.id)) {
      const { error } = await supabase
        .from('story_photos')
        .delete()
        .eq('id', photo.id)
        .eq('story_id', storyId)
      if (error) console.error('Could not remove story photograph', error)
      continue
    }

    const caption = formString(formData, `photo_caption_${photo.id}`).trim().slice(0, 300)
    const altText = formString(formData, `photo_alt_${photo.id}`).trim().slice(0, 300)
    const { error } = await supabase
      .from('story_photos')
      .update({ caption: caption || null, alt_text: altText || null })
      .eq('id', photo.id)
      .eq('story_id', storyId)
    if (error) console.error('Could not update story photograph', error)
  }

  // Upload new gallery photographs.
  if (galleryFiles.length > 0 && storage) {
    const highestOrder = keptPhotos.reduce((max, photo) => Math.max(max, photo.sort_order ?? 0), 0)
    const uploads: string[] = []
    const newRows: { story_id: string; image_url: string; sort_order: number }[] = []

    for (const [index, file] of galleryFiles.entries()) {
      const upload = await uploadPublicImage(storage, file, `stories/${storyId}`)
      if ('error' in upload) {
        await removePublicImages(storage, uploads)
        revalidateStoryPages(slug)
        return {
          status: 'error',
          message: 'The story was saved, but a new photograph could not be uploaded. Please try again.',
          fieldErrors: { gallery: upload.error },
        }
      }
      uploads.push(upload.url)
      newRows.push({ story_id: storyId, image_url: upload.url, sort_order: highestOrder + 1 + index })
    }

    const { error } = await supabase.from('story_photos').insert(newRows)
    if (error) {
      console.error('Could not add story photographs', error)
      await removePublicImages(storage, uploads)
      revalidateStoryPages(slug)
      return {
        status: 'error',
        message: 'The story was saved, but the new photographs could not be added. Please try again.',
      }
    }
  }

  // Best-effort cleanup of replaced or removed photographs.
  await removePublicImages(storage, [
    oldCoverUrl && oldCoverUrl !== coverUrl ? oldCoverUrl : null,
    ...removedPhotos.map((photo) => photo.image_url),
  ])

  revalidateStoryPages(slug)
  redirect(`/admin/stories/${storyId}?saved=1`)
}

export async function deleteStory(formData: FormData) {
  const session = await requireAdmin()
  if (!session || !session.user || !session.can('stories.delete')) {
    redirect(`${LOGIN_PATH}?next=/admin/stories`)
  }
  const supabase = storyClient(session)

  const storyId = formString(formData, 'storyId')
  if (!/^[0-9a-f-]{36}$/i.test(storyId)) {
    redirect('/admin/stories?error=notfound')
  }

  const { data: row } = await supabase
    .from('stories')
    .select('id, slug, cover_image_url, story_photos ( image_url )')
    .eq('id', storyId)
    .maybeSingle()

  if (!row) {
    redirect('/admin/stories?error=notfound')
  }

  const { error } = await supabase.from('stories').delete().eq('id', storyId)
  if (error) {
    console.error('Story delete failed', error)
    redirect('/admin/stories?error=delete_failed')
  }

  const photos = (row.story_photos ?? []) as { image_url: string }[]
  await removePublicImages(createAdminClient(), [
    row.cover_image_url as string | null,
    ...photos.map((photo) => photo.image_url),
  ])

  revalidateStoryPages(row.slug as string)
  redirect('/admin/stories?deleted=1')
}

export async function approveSubmission(formData: FormData) {
  const session = await requireAdmin()
  if (!session || !session.user || !session.can('submissions.review')) {
    redirect(`${LOGIN_PATH}?next=/admin/submissions`)
  }
  const { user } = session
  const supabase = storyClient(session)

  const submissionId = formString(formData, 'submissionId')
  if (!/^[0-9a-f-]{36}$/i.test(submissionId)) {
    redirect('/admin/submissions?error=notfound')
  }

  const { data: submission, error: lookupError } = await supabase
    .from('story_submissions')
    .select(
      'id, full_name, relationship_key, relationship, title, excerpt, body, photo_path, status',
    )
    .eq('id', submissionId)
    .eq('status', 'pending')
    .maybeSingle()

  if (lookupError || !submission) {
    redirect('/admin/submissions?error=notfound')
  }

  const storyId = crypto.randomUUID()
  const storage = createAdminClient()
  const photoPath = (submission.photo_path as string | null) ?? null
  let coverUrl: string | null = null

  // Move the submitted photograph from the private inbox bucket to the public
  // story bucket so it can be shown with the draft story.
  if (photoPath && storage) {
    try {
      const { data: blob, error: downloadError } = await storage.storage
        .from(STORY_SUBMISSIONS_BUCKET)
        .download(photoPath)

      if (!downloadError && blob) {
        const extension = photoPath.split('.').pop()?.toLowerCase().slice(0, 5) || 'jpg'
        const destination = `stories/${storyId}/${crypto.randomUUID()}.${extension}`
        const { error: uploadError } = await storage.storage
          .from(STORY_IMAGES_BUCKET)
          .upload(destination, await blob.arrayBuffer(), {
            contentType: blob.type || 'image/jpeg',
            cacheControl: '31536000',
            upsert: false,
          })

        if (!uploadError) {
          coverUrl = storage.storage.from(STORY_IMAGES_BUCKET).getPublicUrl(destination).data.publicUrl
          try {
            await storage.storage.from(STORY_SUBMISSIONS_BUCKET).remove([photoPath])
          } catch (cleanupError) {
            console.error('Could not remove reviewed submission photograph', cleanupError)
          }
        } else {
          console.error('Could not copy submission photograph', uploadError)
        }
      } else if (downloadError) {
        console.error('Could not download submission photograph', downloadError)
      }
    } catch (photoError) {
      console.error('Submission photograph transfer failed', photoError)
    }
  }

  const slug = await uniqueStorySlug(supabase, String(submission.title))
  const rawRelationship = String(submission.relationship ?? '').trim()

  const { error: insertError } = await supabase.from('stories').insert({
    id: storyId,
    slug,
    title: String(submission.title),
    full_name: String(submission.full_name),
    relationship_key: String(submission.relationship_key),
    relationship:
      rawRelationship.length >= 2
        ? rawRelationship
        : relationshipLabel(String(submission.relationship_key)),
    excerpt: normaliseLineBreaks(String(submission.excerpt ?? '')),
    body: normaliseLineBreaks(String(submission.body)),
    cover_image_url: coverUrl,
    cover_image_alt: null,
    publication_date: todayIsoDate(),
    is_featured: false,
    show_on_homepage: false,
    status: 'draft',
    created_by: user.id,
  })

  if (insertError) {
    console.error('Could not create story from submission', insertError)
    redirect('/admin/submissions?error=approve_failed')
  }

  const { error: updateError } = await supabase
    .from('story_submissions')
    .update({
      status: 'approved',
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      published_story_id: storyId,
    })
    .eq('id', submissionId)
    .eq('status', 'pending')

  if (updateError) {
    console.error('Could not mark submission as approved', updateError)
    redirect(`/admin/stories/${storyId}?from=submission`)
  }

  revalidateStoryPages()
  redirect(`/admin/stories/${storyId}?from=submission`)
}

export async function rejectSubmission(formData: FormData) {
  const session = await requireAdmin()
  if (!session || !session.user || !session.can('submissions.review')) {
    redirect(`${LOGIN_PATH}?next=/admin/submissions`)
  }
  const { user } = session
  const supabase = storyClient(session)

  const submissionId = formString(formData, 'submissionId')
  if (!/^[0-9a-f-]{36}$/i.test(submissionId)) {
    redirect('/admin/submissions?error=notfound')
  }

  const note = formString(formData, 'admin_notes').trim().slice(0, 2000)

  const { error } = await supabase
    .from('story_submissions')
    .update({
      status: 'rejected',
      admin_notes: note || null,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', submissionId)
    .eq('status', 'pending')

  if (error) {
    console.error('Could not reject submission', error)
    redirect('/admin/submissions?error=reject_failed')
  }

  revalidatePath('/admin/submissions')
  revalidatePath('/admin')
  redirect('/admin/submissions?rejected=1')
}
