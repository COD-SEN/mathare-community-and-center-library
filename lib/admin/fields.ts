export type FieldType =
  | 'text'
  | 'email'
  | 'url'
  | 'tel'
  | 'number'
  | 'textarea'
  | 'select'
  | 'checkbox'
  | 'date'
  | 'datetime'
  | 'image'
  | 'file'
  | 'lines'
  | 'pairs'

export type FieldOption = { value: string; label: string }

export type FieldDef = {
  name: string
  label: string
  type: FieldType
  required?: boolean
  options?: FieldOption[]
  /** Options are loaded at render time (albums, stories, story categories). */
  optionsFrom?: 'albums' | 'stories' | 'categories'
  help?: string
  placeholder?: string
  rows?: number
  /** Storage folder used for image/file uploads. */
  folder?: string
  /** Companion column that receives the storage path when a file is uploaded. */
  pathName?: string
  accept?: string
  maxLength?: number
  width?: 'full' | 'half'
  /** For `pairs` fields: keys used for the two parts of each line ("a | b"). */
  pairKeys?: [string, string]
  min?: number
  max?: number
  /** Marks a field as read-only in generated forms. */
  readOnly?: boolean
}

export const STORY_LENGTHS = {
  title: 160,
  name: 120,
  excerpt: 400,
  body: 40000,
} as const

/** MIME type per document extension; browsers often report an empty type for Office files. */
export const DOCUMENT_MIME_BY_EXTENSION: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
}

const IMAGE_MIME_BY_EXTENSION: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
}

function extensionOf(name: string) {
  return name.split('.').pop()?.toLowerCase() ?? ''
}

export function documentMimeForFile(file: { name: string; type?: string }) {
  return DOCUMENT_MIME_BY_EXTENSION[extensionOf(file.name)] ?? (file.type || '')
}

export function imageMimeForFile(file: { name: string; type?: string }) {
  const fromName = IMAGE_MIME_BY_EXTENSION[extensionOf(file.name)]
  if (fromName) return fromName
  return file.type || ''
}

export function splitLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
}

export function splitPairs(value: string, keys: [string, string]): Record<string, string>[] {
  return splitLines(value).map((line) => {
    const [first, ...rest] = line.split('|')
    return { [keys[0]]: (first ?? '').trim(), [keys[1]]: rest.join('|').trim() }
  })
}

export function pairsToLines(items: unknown, keys: [string, string]): string {
  if (!Array.isArray(items)) return ''
  return items
    .map((item) => {
      if (Array.isArray(item)) return item.join(' | ')
      if (item && typeof item === 'object') {
        const record = item as Record<string, unknown>
        return `${String(record[keys[0]] ?? '')} | ${String(record[keys[1]] ?? '')}`
      }
      return String(item ?? '')
    })
    .join('\n')
}

export function linesToText(value: unknown): string {
  if (Array.isArray(value)) return value.map((item) => String(item ?? '')).join('\n')
  return typeof value === 'string' ? value : ''
}

export function formatFieldValue(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  return JSON.stringify(value)
}
