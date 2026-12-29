import type { SupabaseClient } from '@supabase/supabase-js'
import type { EntityDef } from './entities'
import type { FieldDef, FieldOption } from './fields'

export type EntityFormState = {
  status: 'idle' | 'error'
  message?: string
  fieldErrors?: Record<string, string>
}

export const initialEntityFormState: EntityFormState = { status: 'idle' }

export function slugify(value: string, fallback = 'item'): string {
  const base = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 110)
    .replace(/-+$/g, '')
  return base.length >= 2 ? base : fallback
}

export async function uniqueSlug(
  client: SupabaseClient,
  table: string,
  base: string,
  excludeId?: string | null,
): Promise<string> {
  const root = slugify(base)
  let candidate = root
  for (let n = 2; n < 60; n += 1) {
    let query = client.from(table).select('id').eq('slug', candidate).limit(1)
    if (excludeId) query = query.neq('id', excludeId)
    const { data, error } = await query
    if (error) return `${root}-${crypto.randomUUID().slice(0, 6)}`
    if (!data || data.length === 0) return candidate
    candidate = `${root.slice(0, (110 - String(n).length - 1))}-${n}`
  }
  return `${root}-${crypto.randomUUID().slice(0, 6)}`
}

function formString(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

function formChecked(formData: FormData, key: string): boolean {
  const value = formData.get(key)
  return value === 'on' || value === 'true' || value === '1'
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type ParsedFields = {
  values: Record<string, unknown>
  fileFields: { field: FieldDef; file: File }[]
  uploadedFields: { field: FieldDef; path: string }[]
  errors: Record<string, string>
}

/**
 * Validates submitted fields against the entity/content definition. File inputs
 * are returned separately so the caller can upload them after validation, and
 * `upload_<field>` carries the Storage object path when the browser already
 * uploaded the file directly.
 */
export function parseFields(
  fields: FieldDef[],
  formData: FormData,
  options: { partial?: boolean } = {},
): ParsedFields {
  const values: Record<string, unknown> = {}
  const fileFields: { field: FieldDef; file: File }[] = []
  const uploadedFields: { field: FieldDef; path: string }[] = []
  const errors: Record<string, string> = {}

  for (const field of fields) {
    if (field.readOnly) continue
    const { name, type } = field

    if (type === 'checkbox') {
      values[name] = formChecked(formData, name)
      continue
    }

    if (type === 'image' || type === 'file') {
      const upload = formData.get(name)
      const file =
        upload && typeof upload === 'object' && 'size' in upload && upload.size > 0
          ? (upload as File)
          : null
      if (file) fileFields.push({ field, file })

      const uploadedPath = formString(formData, `upload_${name}`).trim()
      if (uploadedPath) uploadedFields.push({ field, path: uploadedPath })

      if (formChecked(formData, `remove_${name}`)) {
        values[name] = null
        if (field.pathName) values[field.pathName] = null
      } else {
        const current = formString(formData, `current_${name}`).trim()
        if (current) values[name] = current
      }
      if (field.required && !values[name] && !file && !uploadedPath) {
        // Only enforce on create-style forms; updates may keep an existing file.
        if (!options.partial) errors[name] = `${field.label} is required.`
      }
      continue
    }

    const raw = formString(formData, name).trim()

    if (raw === '') {
      if (field.required && !options.partial) {
        errors[name] = `${field.label} is required.`
      }
      // Empty values: keep database defaults for selects/numbers, clear
      // optional relations, and store text as an empty string where allowed.
      if (type === 'number') continue
      if (type === 'select') {
        if (field.optionsFrom) values[name] = null
        continue
      }
      if (type === 'date' || type === 'datetime') {
        values[name] = null
        continue
      }
      if (type === 'text' || type === 'textarea' || type === 'email' || type === 'tel' || type === 'url' || type === 'lines' || type === 'pairs') {
        values[name] = ''
      }
      continue
    }

    if (field.maxLength && raw.length > field.maxLength) {
      errors[name] = `${field.label} must be ${field.maxLength} characters or fewer.`
      continue
    }

    switch (type) {
      case 'number': {
        const parsed = Number(raw)
        if (!Number.isFinite(parsed)) {
          errors[name] = `${field.label} must be a number.`
        } else {
          values[name] = Math.round(parsed)
        }
        break
      }
      case 'email': {
        if (!EMAIL_PATTERN.test(raw)) errors[name] = 'Enter a valid email address.'
        else values[name] = raw
        break
      }
      case 'datetime': {
        const parsed = new Date(raw)
        if (Number.isNaN(parsed.getTime())) errors[name] = 'Enter a valid date and time.'
        else values[name] = parsed.toISOString()
        break
      }
      case 'date': {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(raw) && Number.isNaN(new Date(raw).getTime())) {
          errors[name] = 'Enter a valid date.'
        } else values[name] = raw
        break
      }
      case 'select': {
        if (field.options && !field.options.some((option) => option.value === raw)) {
          errors[name] = 'Choose one of the available options.'
        } else {
          values[name] = raw
        }
        break
      }
      default:
        values[name] = raw
    }
  }

  return { values, fileFields, uploadedFields, errors }
}

/** Converts a database row into strings/booleans for the generic form. */
export function recordToFormValues(fields: FieldDef[], record: Record<string, unknown> | null) {
  const values: Record<string, string | boolean> = {}
  for (const field of fields) {
    const raw = record?.[field.name]
    if (field.type === 'checkbox') {
      values[field.name] = Boolean(raw)
    } else if (field.type === 'number') {
      values[field.name] = raw === null || raw === undefined ? '' : String(raw)
    } else {
      values[field.name] = raw === null || raw === undefined ? '' : String(raw)
    }
  }
  return values
}

export function resolveOptions(
  field: FieldDef,
  optionSets?: Record<string, FieldOption[]>,
): FieldOption[] {
  if (field.options?.length) return field.options
  if (field.optionsFrom && optionSets?.[field.optionsFrom]) return optionSets[field.optionsFrom]
  return []
}

export type ListParams = {
  q?: string
  status?: string
  category?: string
  featured?: string
  limit?: number
}

/** Lists records for an entity, applying search, status and category filters. */
export async function listEntityRecords(
  client: SupabaseClient,
  def: EntityDef,
  params: ListParams = {},
) {
  let query = client.from(def.table).select('*')

  if (params.q && def.searchFields.length > 0) {
    const term = params.q.replace(/[%,()]/g, ' ').trim()
    if (term) {
      query = query.or(def.searchFields.map((column) => `${column}.ilike.%${term}%`).join(','))
    }
  }
  if (def.statusField && params.status && params.status !== 'all') {
    query = query.eq(def.statusField, params.status)
  }
  if (params.category && params.category !== 'all') {
    query = query.eq('category', params.category)
  }
  if (def.featuredField && params.featured === '1') {
    query = query.eq(def.featuredField, true)
  }

  const orderColumn = def.orderField ?? 'created_at'
  query = query.order(orderColumn, { ascending: def.orderField ? true : false })
  if (params.limit) query = query.limit(params.limit)

  const { data, error } = await query
  if (error) {
    console.error(`Could not list ${def.table}`, error)
    return []
  }
  return (data ?? []) as Record<string, unknown>[]
}
