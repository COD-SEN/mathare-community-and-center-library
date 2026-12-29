'use server'

import {
  createSignedDocumentUpload,
  createSignedImageUpload,
  getAdminSession,
  type ImageFolder,
} from '@/lib/admin'
import { getContentDef } from '@/lib/admin/content-defs'
import { DOCUMENTS_BUCKET } from '@/lib/admin/constants'
import { getEntity } from '@/lib/admin/entities'
import { STORY_IMAGES_BUCKET } from '@/lib/stories'
import { createAdminClient } from '@/lib/supabase/admin'

export type FieldUploadRequest = { name: string; type: string; size: number }
export type FieldUploadTarget = {
  name: string
  bucket: string
  path: string
  token: string
  kind: 'image' | 'file'
}
export type PrepareFieldUploadsResult =
  | { ok: true; targets: FieldUploadTarget[] }
  | { ok: false; message: string; field?: string }

const IMAGE_FOLDERS = new Set([
  'stories',
  'media',
  'programmes',
  'history',
  'events',
  'announcements',
  'testimonials',
  'pages',
  'seo',
])

const MAX_FIELD_UPLOADS = 4

/**
 * Mints short-lived signed upload URLs for the image/document fields that
 * dynamic admin forms can contain, so large files go straight from the browser
 * to Storage instead of through a Server Action body.
 */
export async function prepareFieldUploads(
  mode: 'entity' | 'content',
  kindKey: string,
  requests: FieldUploadRequest[],
): Promise<PrepareFieldUploadsResult> {
  const session = await getAdminSession()
  if (!session || !session.user) {
    return { ok: false, message: 'Your session has expired. Please sign in again to upload files.' }
  }

  const def = mode === 'content' ? getContentDef(kindKey) : getEntity(kindKey)
  if (!def) return { ok: false, message: 'Unknown content section.' }
  if (!session.can(def.capability)) {
    return { ok: false, message: 'Your role does not have permission to upload files in this section.' }
  }

  const admin = createAdminClient()
  if (!admin) {
    return { ok: false, message: 'File storage is not configured yet, so files cannot be uploaded right now.' }
  }

  if (!Array.isArray(requests) || requests.length === 0) return { ok: true, targets: [] }
  if (requests.length > MAX_FIELD_UPLOADS) {
    return { ok: false, message: `Upload up to ${MAX_FIELD_UPLOADS} files at a time.` }
  }

  const targets: FieldUploadTarget[] = []
  for (const request of requests) {
    const name = String(request?.name ?? '')
    const field = def.fields.find((entry) => entry.name === name)
    if (!field || field.readOnly || (field.type !== 'image' && field.type !== 'file')) {
      return { ok: false, message: 'That upload is not allowed for this form.', field: name }
    }

    if (field.type === 'image') {
      const folder = (
        field.folder && IMAGE_FOLDERS.has(field.folder)
          ? field.folder
          : mode === 'content'
            ? 'pages'
            : 'media'
      ) as ImageFolder
      const created = await createSignedImageUpload(
        admin,
        folder,
        String(request.type ?? ''),
        Number(request.size),
      )
      if ('error' in created) return { ok: false, message: created.error, field: field.name }
      targets.push({
        name: field.name,
        bucket: STORY_IMAGES_BUCKET,
        path: created.path,
        token: created.token,
        kind: 'image',
      })
    } else {
      const created = await createSignedDocumentUpload(
        admin,
        String(request.type ?? ''),
        Number(request.size),
      )
      if ('error' in created) return { ok: false, message: created.error, field: field.name }
      targets.push({
        name: field.name,
        bucket: DOCUMENTS_BUCKET,
        path: created.path,
        token: created.token,
        kind: 'file',
      })
    }
  }

  return { ok: true, targets }
}
