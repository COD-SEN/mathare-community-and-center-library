'use server'

import { redirect } from 'next/navigation'
import { getContentDef } from '@/lib/admin/content-defs'
import { parseFields, type EntityFormState } from '@/lib/admin/records'
import { logActivity, requireStaff, revalidatePaths, serviceClient } from '@/lib/admin/server'
import { resolveUploadedImage, uploadPublicImage, validateImageFile } from '@/lib/admin'
import { splitLines, splitPairs } from '@/lib/admin/fields'

function formString(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

export async function saveContentAction(
  contentKey: string,
  _prevState: EntityFormState,
  formData: FormData,
): Promise<EntityFormState> {
  const def = getContentDef(contentKey)
  if (!def) return { status: 'error', message: 'Unknown content section.' }

  const requestedReturn = formString(formData, 'returnTo')
  const returnTo = requestedReturn.startsWith('/admin') && !requestedReturn.startsWith('//')
    ? requestedReturn
    : '/admin'
  const session = await requireStaff(returnTo)
  if (!session.can(def.capability)) {
    return { status: 'error', message: 'Your role does not have permission to edit this section.' }
  }

  const admin = serviceClient()
  if (!admin) return { status: 'error', message: 'The database is not configured.' }

  const parsed = parseFields(def.fields, formData, { partial: true })
  const fieldErrors = { ...parsed.errors }
  const doc: Record<string, unknown> = {}

  for (const field of def.fields) {
    if (field.readOnly) continue
    const raw = parsed.values[field.name]

    if (field.type === 'checkbox') {
      doc[field.name] = Boolean(raw)
    } else if (field.type === 'number') {
      doc[field.name] = typeof raw === 'number' ? raw : null
    } else if (field.type === 'lines') {
      doc[field.name] = splitLines(String(raw ?? ''))
    } else if (field.type === 'pairs') {
      doc[field.name] = splitPairs(String(raw ?? ''), field.pairKeys ?? ['value', 'label'])
    } else if (field.type === 'image') {
      doc[field.name] = typeof raw === 'string' && raw ? raw : ''
    } else {
      doc[field.name] = raw === null || raw === undefined ? '' : String(raw)
    }
  }

  for (const { field, file } of parsed.fileFields) {
    const problem = await validateImageFile(file)
    if (problem) {
      fieldErrors[field.name] = problem
      continue
    }
    const upload = await uploadPublicImage(admin, file, field.folder ?? 'pages')
    if ('error' in upload) {
      fieldErrors[field.name] = upload.error
      continue
    }
    doc[field.name] = upload.url
  }

  // Photographs the browser already uploaded straight to Storage.
  for (const { field, path } of parsed.uploadedFields) {
    if (field.type !== 'image') continue
    const resolved = await resolveUploadedImage(admin, path)
    if ('error' in resolved) {
      fieldErrors[field.name] = resolved.error
      continue
    }
    doc[field.name] = resolved.url
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: 'error',
      message: 'Please check the highlighted fields and try again.',
      fieldErrors,
    }
  }

  const { error } = await admin
    .from('site_content')
    .upsert(
      { key: contentKey, value: doc, updated_by: session.user.id },
      { onConflict: 'key' },
    )

  if (error) {
    console.error(`Could not save site content ${contentKey}`, error)
    return { status: 'error', message: 'We could not save these changes. Please try again.' }
  }

  await logActivity(admin, session.user.id, 'content.update', 'site_content', null, {
    key: contentKey,
    section: def.label,
  })
  revalidatePaths([...def.revalidate, returnTo])
  revalidatePaths(['/'])
  redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}saved=1`)
}
