import type { SupabaseClient, User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { DOCUMENTS_BUCKET } from '@/lib/admin/constants'
import {
  ACCEPTED_IMAGE_TYPES,
  IMAGE_MIME_EXTENSIONS,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_MB,
  STORY_IMAGES_BUCKET,
} from '@/lib/stories'
import {
  isStaffRole,
  resolveCapabilities,
  type Capability,
  type RoleOverrides,
  type StaffRole,
} from '@/lib/admin/roles'

export const ADMIN_ROLES = ['admin', 'super_admin'] as const

export type AdminProfile = {
  id: string
  fullName: string
  email: string
  role: string
  accountStatus: string
  username: string | null
  mustChangePassword: boolean
}

export type AdminSession = {
  supabase: SupabaseClient
  user: User | null
  profile: AdminProfile | null
  /** True only for active admin/super_admin accounts (matches is_library_admin()). */
  isAdmin: boolean
  /** Active dashboard staff role, if the account has one. */
  staffRole: StaffRole | null
  /** Capabilities granted to the staff role (role defaults + saved overrides). */
  capabilities: Capability[]
  can: (capability: Capability) => boolean
}

/**
 * Resolves the signed-in user and their profile. `isAdmin` is only true when
 * the account has an active administrator role, matching public.is_library_admin().
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  if (!isSupabaseConfigured()) return null

  const supabase = await createClient()

  let user: User | null = null
  try {
    const { data } = await supabase.auth.getUser()
    user = data.user ?? null
  } catch {
    user = null
  }

  if (!user) {
    return {
      supabase,
      user: null,
      profile: null,
      isAdmin: false,
      staffRole: null,
      capabilities: [],
      can: () => false,
    }
  }

  const { data } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, account_status, username, must_change_password')
    .eq('id', user.id)
    .maybeSingle()

  const profile: AdminProfile | null = data
    ? {
        id: String(data.id),
        fullName: String(data.full_name ?? ''),
        email: String(data.email ?? user.email ?? ''),
        role: String(data.role ?? 'student'),
        accountStatus: String(data.account_status ?? 'pending'),
        username: data.username ? String(data.username) : null,
        mustChangePassword: Boolean(data.must_change_password),
      }
    : null

  const isAdmin = Boolean(
    profile &&
      (ADMIN_ROLES as readonly string[]).includes(profile.role) &&
      profile.accountStatus === 'active',
  )

  const staffRole: StaffRole | null =
    profile && profile.accountStatus === 'active' && isStaffRole(profile.role) ? profile.role : null

  let capabilities: Capability[] = []
  if (staffRole) {
    let overrides: RoleOverrides | null = null
    try {
      const { data: saved } = await supabase
        .from('site_content')
        .select('value')
        .eq('key', 'roles.permissions')
        .maybeSingle()
      if (saved?.value && typeof saved.value === 'object') {
        overrides = saved.value as RoleOverrides
      }
    } catch {
      overrides = null
    }
    capabilities = resolveCapabilities(staffRole, overrides)
  }

  return {
    supabase,
    user,
    profile,
    isAdmin,
    staffRole,
    capabilities,
    can: (capability: Capability) => capabilities.includes(capability),
  }
}

export type DetectedImage = { mime: string; ext: string }

/** Identifies an image from its magic bytes instead of trusting the upload's MIME type. */
export async function detectImageType(file: File): Promise<DetectedImage | null> {
  const bytes = new Uint8Array(await file.slice(0, 32).arrayBuffer())
  const startsWith = (signature: number[], offset = 0) =>
    signature.every((value, index) => bytes[offset + index] === value)
  const ascii = (offset: number, length: number) =>
    String.fromCharCode(...bytes.slice(offset, offset + length))

  if (startsWith([0xff, 0xd8, 0xff])) return { mime: 'image/jpeg', ext: 'jpg' }
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { mime: 'image/png', ext: 'png' }
  }
  if (ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP') return { mime: 'image/webp', ext: 'webp' }
  if (ascii(4, 4) === 'ftyp' && ['avif', 'avis'].includes(ascii(8, 4))) {
    return { mime: 'image/avif', ext: 'avif' }
  }
  return null
}

export async function validateImageFile(file: File): Promise<string | null> {
  if (file.size === 0) return 'That file is empty. Please choose a different photograph.'
  if (file.size > MAX_IMAGE_BYTES) {
    return `Photographs must be ${MAX_IMAGE_MB} MB or smaller.`
  }
  const detected = await detectImageType(file)
  if (!detected || !(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(detected.mime)) {
    return 'Please upload a JPG, PNG, WebP or AVIF photograph.'
  }
  return null
}

/**
 * Uploads a validated photograph to the public story-images bucket and
 * returns its public URL. Callers must have authorised an administrator.
 */
export async function uploadPublicImage(
  admin: SupabaseClient,
  file: File,
  folder: string,
): Promise<{ url: string; path: string } | { error: string }> {
  const detected = await detectImageType(file)
  if (!detected) {
    return { error: 'Please upload a JPG, PNG, WebP or AVIF photograph.' }
  }

  const path = `${folder}/${crypto.randomUUID()}.${detected.ext}`
  const { error } = await admin.storage
    .from(STORY_IMAGES_BUCKET)
    .upload(path, await file.arrayBuffer(), {
      contentType: detected.mime,
      cacheControl: '31536000',
      upsert: false,
    })

  if (error) {
    console.error('Story image upload failed', error)
    return { error: 'We could not upload that photograph. Please try again.' }
  }

  const { data } = admin.storage.from(STORY_IMAGES_BUCKET).getPublicUrl(path)
  return { url: data.publicUrl, path }
}

export const MAX_DOCUMENT_BYTES = 25 * 1024 * 1024

/** Allowed document types mapped to the file extension used in Storage. */
export const DOCUMENT_MIME_EXTENSIONS: Record<string, string> = {
  'application/pdf': 'pdf',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.ms-powerpoint': 'ppt',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
  'application/vnd.ms-excel': 'xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
}

export const DOCUMENT_EXTENSIONS = new Set(Object.values(DOCUMENT_MIME_EXTENSIONS))

const IMAGE_FOLDERS = [
  'stories',
  'media',
  'programmes',
  'history',
  'events',
  'announcements',
  'testimonials',
  'pages',
  'seo',
] as const

export type ImageFolder = (typeof IMAGE_FOLDERS)[number]

const IMAGE_UPLOAD_PATH = new RegExp(`^(${IMAGE_FOLDERS.join('|')})/[0-9a-f-]{36}\\.(jpg|png|webp|avif)$`)
const DOCUMENT_UPLOAD_PATH = /^documents\/[0-9a-f-]{36}\.(pdf|doc|docx|ppt|pptx|xls|xlsx)$/

/** Shape of an object path minted by createSignedImageUpload or the story upload action. */
export function isImageUploadPath(value: unknown): value is string {
  return typeof value === 'string' && IMAGE_UPLOAD_PATH.test(value)
}

export function isDocumentUploadPath(value: unknown): value is string {
  return typeof value === 'string' && DOCUMENT_UPLOAD_PATH.test(value)
}

/** Creates a short-lived signed URL so the browser can upload a photograph directly. */
export async function createSignedImageUpload(
  admin: SupabaseClient,
  folder: ImageFolder,
  type: string,
  size: number,
): Promise<{ path: string; token: string } | { error: string }> {
  const extension = IMAGE_MIME_EXTENSIONS[String(type ?? '').toLowerCase()] ?? null
  if (!extension || !Number.isFinite(size) || size <= 0 || size > MAX_IMAGE_BYTES) {
    return { error: `Photographs must be JPG, PNG, WebP or AVIF and ${MAX_IMAGE_MB} MB or smaller.` }
  }

  const path = `${folder}/${crypto.randomUUID()}.${extension}`
  const { data, error } = await admin.storage
    .from(STORY_IMAGES_BUCKET)
    .createSignedUploadUrl(path, { upsert: false })

  if (error || !data) {
    console.error('Could not prepare a photograph upload', error)
    return { error: 'We could not start the photograph upload right now. Please try again.' }
  }
  return { path: data.path, token: data.token }
}

export async function createSignedDocumentUpload(
  admin: SupabaseClient,
  type: string,
  size: number,
): Promise<{ path: string; token: string } | { error: string }> {
  const extension = DOCUMENT_MIME_EXTENSIONS[String(type ?? '').toLowerCase()] ?? null
  if (!extension || !Number.isFinite(size) || size <= 0 || size > MAX_DOCUMENT_BYTES) {
    return { error: 'Please upload a PDF, Word, PowerPoint or Excel document up to 25 MB.' }
  }

  const path = `documents/${crypto.randomUUID()}.${extension}`
  const { data, error } = await admin.storage
    .from(DOCUMENTS_BUCKET)
    .createSignedUploadUrl(path, { upsert: false })

  if (error || !data) {
    console.error('Could not prepare a document upload', error)
    return { error: 'We could not start the document upload right now. Please try again.' }
  }
  return { path: data.path, token: data.token }
}

/**
 * Confirms a photograph the browser uploaded straight to Storage and returns
 * its public URL. Rejects anything that is not a correctly typed object.
 */
export async function resolveUploadedImage(
  admin: SupabaseClient,
  path: string,
): Promise<{ url: string; path: string } | { error: string }> {
  if (!isImageUploadPath(path)) {
    return { error: 'Please upload a JPG, PNG, WebP or AVIF photograph.' }
  }

  const bucket = admin.storage.from(STORY_IMAGES_BUCKET)
  const { data, error } = await bucket.info(path)
  if (error || !data) {
    return { error: 'That photograph did not finish uploading. Please choose it again and save.' }
  }

  const contentType = String(data.contentType ?? '').toLowerCase()
  const extension = path.slice(path.lastIndexOf('.') + 1)
  if (
    !(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(contentType) ||
    IMAGE_MIME_EXTENSIONS[contentType] !== extension
  ) {
    return { error: 'Please upload a JPG, PNG, WebP or AVIF photograph.' }
  }
  if (typeof data.size === 'number' && data.size > MAX_IMAGE_BYTES) {
    return { error: `Photographs must be ${MAX_IMAGE_MB} MB or smaller.` }
  }

  return { url: bucket.getPublicUrl(path).data.publicUrl, path }
}

/** Confirms a document the browser uploaded straight to the private documents bucket. */
export async function resolveUploadedDocument(
  admin: SupabaseClient,
  path: string,
): Promise<{ path: string; mimeType: string; size: number | null } | { error: string }> {
  if (!isDocumentUploadPath(path)) {
    return { error: 'Please upload a PDF, Word, PowerPoint or Excel document.' }
  }

  const bucket = admin.storage.from(DOCUMENTS_BUCKET)
  const { data, error } = await bucket.info(path)
  if (error || !data) {
    return { error: 'That document did not finish uploading. Please choose it again and save.' }
  }

  const contentType = String(data.contentType ?? '').toLowerCase()
  const extension = path.slice(path.lastIndexOf('.') + 1)
  if (DOCUMENT_MIME_EXTENSIONS[contentType] !== extension) {
    return { error: 'That file type is not supported for documents.' }
  }
  if (typeof data.size === 'number' && data.size > MAX_DOCUMENT_BYTES) {
    return { error: 'Documents must be 25 MB or smaller.' }
  }

  return {
    path,
    mimeType: contentType,
    size: typeof data.size === 'number' ? data.size : null,
  }
}

const STORY_UPLOAD_PATH = /^stories\/[0-9a-f-]{36}\.(jpg|png|webp|avif)$/

/** Shape of an object path minted by prepareStoryImageUploads. */
export function isStoryImageUploadPath(value: unknown): value is string {
  return typeof value === 'string' && STORY_UPLOAD_PATH.test(value)
}

/**
 * Confirms a photograph that the browser uploaded straight to Storage and
 * returns the public URL to save. Rejects anything that is not a real,
 * correctly typed object in the story bucket.
 */
export async function resolveStoryImageUpload(
  admin: SupabaseClient,
  path: string,
): Promise<{ url: string } | { error: string }> {
  if (!isStoryImageUploadPath(path)) {
    return { error: 'Please upload a JPG, PNG, WebP or AVIF photograph.' }
  }
  const resolved = await resolveUploadedImage(admin, path)
  return 'error' in resolved ? resolved : { url: resolved.url }
}

export function storyImagePathFromUrl(url: string | null | undefined): string | null {
  if (!url) return null
  const marker = `/storage/v1/object/public/${STORY_IMAGES_BUCKET}/`
  const index = url.indexOf(marker)
  if (index === -1) return null
  return decodeURIComponent(url.slice(index + marker.length).split('?')[0])
}

/** Best-effort cleanup of story photographs in the public bucket. */
export async function removePublicImages(
  admin: SupabaseClient | null,
  urls: (string | null | undefined)[],
): Promise<void> {
  if (!admin) return
  const paths = urls
    .map((url) => storyImagePathFromUrl(url))
    .filter((path): path is string => Boolean(path))
  if (paths.length === 0) return
  try {
    await admin.storage.from(STORY_IMAGES_BUCKET).remove(paths)
  } catch (error) {
    console.error('Could not remove story images', error)
  }
}

export function slugifyStoryTitle(title: string): string {
  const base = title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)
    .replace(/-+$/g, '')

  if (base.length < 2) return 'library-story'
  if (base === 'share') return 'share-story'
  return base
}

/** Builds a URL-safe slug from the title, adding a numeric suffix when taken. */
export async function uniqueStorySlug(supabase: SupabaseClient, title: string): Promise<string> {
  const base = slugifyStoryTitle(title)
  let candidate = base

  for (let n = 2; n < 50; n += 1) {
    const { data, error } = await supabase
      .from('stories')
      .select('id')
      .eq('slug', candidate)
      .maybeSingle()

    if (error) {
      return `${base.slice(0, 108)}-${crypto.randomUUID().slice(0, 6)}`
    }
    if (!data) return candidate

    const suffix = `-${n}`
    candidate = `${base.slice(0, 120 - suffix.length)}${suffix}`
  }

  return `${base.slice(0, 108)}-${crypto.randomUUID().slice(0, 6)}`
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10)
}
