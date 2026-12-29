'use server'

import { redirect } from 'next/navigation'
import type { SupabaseClient } from '@supabase/supabase-js'
import { getEntity } from '@/lib/admin/entities'
import {
  parseFields,
  uniqueSlug,
  type EntityFormState,
} from '@/lib/admin/records'
import { logActivity, requireStaff, revalidatePaths, serviceClient } from '@/lib/admin/server'
import {
  DOCUMENT_EXTENSIONS,
  DOCUMENT_MIME_EXTENSIONS,
  MAX_DOCUMENT_BYTES,
  resolveUploadedDocument,
  resolveUploadedImage,
  storyImagePathFromUrl,
  uploadPublicImage,
  validateImageFile,
} from '@/lib/admin'
import { DOCUMENTS_BUCKET } from '@/lib/admin/constants'
import { STORY_IMAGES_BUCKET } from '@/lib/stories'

const DOCUMENT_MIME_TYPES = new Set(Object.keys(DOCUMENT_MIME_EXTENSIONS))

function formString(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

function safeReturnTo(value: string, fallback: string) {
  if (value.startsWith('/admin') && !value.startsWith('//')) return value
  return fallback
}

export async function uploadDocument(
  admin: SupabaseClient,
  file: File,
  folder: string,
): Promise<{ path: string } | { error: string }> {
  if (file.size === 0) return { error: 'That file is empty. Please choose another document.' }
  if (file.size > MAX_DOCUMENT_BYTES) return { error: 'Documents must be 25 MB or smaller.' }

  const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (!DOCUMENT_EXTENSIONS.has(extension)) {
    return { error: 'Please upload a PDF, Word, PowerPoint or Excel document.' }
  }
  if (file.type && !DOCUMENT_MIME_TYPES.has(file.type)) {
    return { error: 'That file type is not supported for documents.' }
  }

  const path = `${folder}/${crypto.randomUUID()}.${extension}`
  const { error } = await admin.storage
    .from(DOCUMENTS_BUCKET)
    .upload(path, await file.arrayBuffer(), {
      contentType: file.type || 'application/octet-stream',
      cacheControl: '31536000',
      upsert: false,
    })

  if (error) {
    console.error('Document upload failed', error)
    return { error: 'We could not upload that document. Please try again.' }
  }
  return { path }
}

export async function saveEntityAction(
  entityKey: string,
  _prevState: EntityFormState,
  formData: FormData,
): Promise<EntityFormState> {
  const def = getEntity(entityKey)
  if (!def) return { status: 'error', message: 'Unknown content type.' }

  const returnTo = safeReturnTo(formString(formData, 'returnTo'), '/admin')
  const session = await requireStaff(returnTo)
  if (!session.can(def.capability)) {
    return { status: 'error', message: 'Your role does not have permission to make this change.' }
  }

  const admin = serviceClient()
  if (!admin) return { status: 'error', message: 'The database is not configured.' }

  const id = formString(formData, 'id').trim()
  const isUpdate = Boolean(id) && /^[0-9a-f-]{36}$/i.test(id)
  if (!isUpdate && def.allowCreate === false) {
    return { status: 'error', message: `${def.label} records cannot be created here.` }
  }
  if (id && !isUpdate) {
    return { status: 'error', message: 'That record could not be found.' }
  }

  const parsed = parseFields(def.fields, formData, { partial: isUpdate })
  const values: Record<string, unknown> = { ...parsed.values }
  const fieldErrors: Record<string, string> = { ...parsed.errors }

  for (const { field, file } of parsed.fileFields) {
    const folder = field.folder ?? def.key
    if (field.type === 'image') {
      const problem = await validateImageFile(file)
      if (problem) {
        fieldErrors[field.name] = problem
        continue
      }
      const upload = await uploadPublicImage(admin, file, folder)
      if ('error' in upload) {
        fieldErrors[field.name] = upload.error
        continue
      }
      values[field.name] = upload.url
      if (field.pathName) values[field.pathName] = upload.path
    } else if (field.type === 'file') {
      const upload = await uploadDocument(admin, file, folder)
      if ('error' in upload) {
        fieldErrors[field.name] = upload.error
        continue
      }
      values[field.name] = upload.path
      if (field.pathName) values[field.pathName] = upload.path
      if (def.table === 'documents') {
        values.mime_type = file.type || null
        values.file_size = file.size
      }
    }
  }

  // Files the browser already uploaded straight to Storage via signed URLs.
  for (const { field, path } of parsed.uploadedFields) {
    if (field.type === 'image') {
      const resolved = await resolveUploadedImage(admin, path)
      if ('error' in resolved) {
        fieldErrors[field.name] = resolved.error
        continue
      }
      values[field.name] = resolved.url
      if (field.pathName) values[field.pathName] = resolved.path
    } else if (field.type === 'file') {
      const resolved = await resolveUploadedDocument(admin, path)
      if ('error' in resolved) {
        fieldErrors[field.name] = resolved.error
        continue
      }
      values[field.name] = resolved.path
      if (field.pathName) values[field.pathName] = resolved.path
      if (def.table === 'documents') {
        values.mime_type = resolved.mimeType
        values.file_size = resolved.size
      }
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: 'error',
      message: 'Please check the highlighted fields and try again.',
      fieldErrors,
    }
  }

  if (def.slugFrom) {
    const source = String(values.slug ?? values[def.slugFrom] ?? def.label)
    values.slug = await uniqueSlug(admin, def.table, source, isUpdate ? id : null)
  }

  if (def.key === 'media' && values.storage_path === undefined) {
    const derived = storyImagePathFromUrl(String(values.url ?? ''))
    if (derived) values.storage_path = derived
  }

  let recordId = id
  if (isUpdate) {
    const { error } = await admin.from(def.table).update(values).eq('id', id)
    if (error) {
      console.error(`Could not update ${def.table}`, error)
      return { status: 'error', message: `We could not save this ${def.label.toLowerCase()}. Please try again.` }
    }
  } else {
    const { data, error } = await admin.from(def.table).insert(values).select('id').single()
    if (error || !data) {
      console.error(`Could not create ${def.table}`, error)
      return { status: 'error', message: `We could not create this ${def.label.toLowerCase()}. Please try again.` }
    }
    recordId = String(data.id)
  }

  await logActivity(admin, session.user.id, `${def.key}.${isUpdate ? 'update' : 'create'}`, def.table, recordId, {
    title: String(values[def.titleField] ?? ''),
  })
  revalidatePaths([...def.revalidate, returnTo])
  redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}saved=1`)
}

export async function deleteEntityAction(formData: FormData) {
  const entityKey = formString(formData, 'entity')
  const def = getEntity(entityKey)
  if (!def) return
  const returnTo = safeReturnTo(formString(formData, 'returnTo'), '/admin')
  const session = await requireStaff(returnTo)
  if (!session.can(def.capability)) return

  const id = formString(formData, 'id')
  if (!/^[0-9a-f-]{36}$/i.test(id)) return

  const admin = serviceClient()
  if (!admin) return

  const { data: row } = await admin.from(def.table).select('*').eq('id', id).maybeSingle()
  if (!row) return

  const { error } = await admin.from(def.table).delete().eq('id', id)
  if (error) {
    console.error(`Could not delete from ${def.table}`, error)
    redirect(`${returnTo}?error=delete_failed`)
  }

  // Best-effort storage cleanup after the row is gone, so a failed delete never
  // leaves the record pointing at a removed file.
  for (const field of def.fields) {
    if (field.type !== 'image' && field.type !== 'file') continue
    const value = (row as Record<string, unknown>)[field.name]
    if (typeof value !== 'string' || !value) continue
    try {
      if (field.type === 'file') {
        await admin.storage.from(DOCUMENTS_BUCKET).remove([value])
      } else {
        const path = (row as Record<string, unknown>)[field.pathName ?? ''] ?? storyImagePathFromUrl(value)
        if (typeof path === 'string' && path) {
          await admin.storage.from(STORY_IMAGES_BUCKET).remove([path])
        }
      }
    } catch (error) {
      console.error('Could not remove uploaded file', error)
    }
  }

  await logActivity(admin, session.user.id, `${def.key}.delete`, def.table, id, {
    title: String((row as Record<string, unknown>)[def.titleField] ?? ''),
  })
  revalidatePaths([...def.revalidate, returnTo])
  redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}deleted=1`)
}

export async function toggleEntityFieldAction(formData: FormData) {
  const entityKey = formString(formData, 'entity')
  const def = getEntity(entityKey)
  if (!def) return
  const returnTo = safeReturnTo(formString(formData, 'returnTo'), '/admin')
  const session = await requireStaff(returnTo)
  if (!session.can(def.capability)) return

  const id = formString(formData, 'id')
  const field = formString(formData, 'field')
  const allowed = [def.featuredField, 'is_published', 'is_active'].filter(Boolean) as string[]
  if (!/^[0-9a-f-]{36}$/i.test(id) || !allowed.includes(field)) return

  const admin = serviceClient()
  if (!admin) return

  const { data: row } = await admin.from(def.table).select('*').eq('id', id).maybeSingle()
  if (!row) return
  const current = Boolean((row as Record<string, unknown>)[field])

  const { error } = await admin.from(def.table).update({ [field]: !current }).eq('id', id)
  if (error) {
    console.error(`Could not toggle ${field} on ${def.table}`, error)
    return
  }

  await logActivity(admin, session.user.id, `${def.key}.${!current ? 'enable' : 'disable'}_${field}`, def.table, id)
  revalidatePaths([...def.revalidate, returnTo])
}

export async function moveEntityAction(formData: FormData) {
  const entityKey = formString(formData, 'entity')
  const def = getEntity(entityKey)
  if (!def || !def.orderField) return
  const returnTo = safeReturnTo(formString(formData, 'returnTo'), '/admin')
  const session = await requireStaff(returnTo)
  if (!session.can(def.capability)) return

  const id = formString(formData, 'id')
  const direction = formString(formData, 'direction') === 'up' ? -1 : 1
  if (!/^[0-9a-f-]{36}$/i.test(id)) return

  const admin = serviceClient()
  if (!admin) return

  const { data: rows } = await admin
    .from(def.table)
    .select('*')
    .order(def.orderField, { ascending: true })
  if (!rows || rows.length < 2) return

  const list = [...(rows as Record<string, unknown>[])]
  const index = list.findIndex((row) => String(row.id) === id)
  const neighbourIndex = index + direction
  if (index === -1 || neighbourIndex < 0 || neighbourIndex >= list.length) return

  const reordered = [...list]
  const [moved] = reordered.splice(index, 1)
  reordered.splice(neighbourIndex, 0, moved)

  // Renumber 1..n so ties and gaps can never stall a reorder.
  for (let position = 0; position < reordered.length; position += 1) {
    const row = reordered[position]
    const nextOrder = position + 1
    if (Number(row[def.orderField]) === nextOrder) continue
    await admin.from(def.table).update({ [def.orderField]: nextOrder }).eq('id', String(row.id))
  }

  await logActivity(admin, session.user.id, `${def.key}.reorder`, def.table, id)
  revalidatePaths([...def.revalidate, returnTo])
}
