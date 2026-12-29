import { createPublicClient } from '@/lib/supabase/public'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  DEFAULT_CONTENT,
  withDefaults,
  type AboutContent,
  type BrandingContent,
  type GetInvolvedArea,
  type HomepageHero,
  type HomepageHighlights,
  type NavigationContent,
  type SeoContent,
  type SiteSettings,
  type ThemeContent,
} from './defaults'

/**
 * Reads an editable website content document. Returns the built-in defaults
 * when nothing has been saved, so public pages always render.
 */
export async function getSiteContent<T>(key: string): Promise<T> {
  const fallback = withDefaults<T>(key, null)
  const client = createPublicClient()
  if (!client) return fallback
  try {
    const { data, error } = await client.from('site_content').select('value').eq('key', key).maybeSingle()
    if (error) throw error
    return withDefaults<T>(key, data?.value)
  } catch (error) {
    console.error(`Could not load site content "${key}"`, error)
    return fallback
  }
}

export const getHomepageHero = () => getSiteContent<HomepageHero>('homepage.hero')
export const getHomepageHighlightsContent = () => getSiteContent<HomepageHighlights>('homepage.highlights')
export const getAboutContent = () => getSiteContent<AboutContent>('about.page')
export const getThemeContent = () => getSiteContent<ThemeContent>('appearance.theme')
export const getBrandingContent = () => getSiteContent<BrandingContent>('appearance.branding')
export const getNavigationContent = () => getSiteContent<NavigationContent>('appearance.navigation')
export const getSeoContent = () => getSiteContent<SeoContent>('seo.metadata')
export const getSiteSettings = () => getSiteContent<SiteSettings>('site.settings')

export async function getSocialContent() {
  return getSiteContent<{
    og_title: string
    og_description: string
    og_image: string
    og_image_alt: string
    twitter_card: string
  }>('seo.social')
}

export async function getInvolvedArea(
  area: 'volunteering' | 'donations' | 'partnerships' | 'mentorship' | 'community',
): Promise<GetInvolvedArea & { area: string }> {
  const content = await getSiteContent<GetInvolvedArea>(`get_involved.${area}`)
  return { ...content, area }
}

export async function getInvolvedAreas() {
  const areas = await Promise.all(
    (['volunteering', 'donations', 'partnerships', 'mentorship', 'community'] as const).map((area) =>
      getInvolvedArea(area),
    ),
  )
  return areas.filter((area) => area.summary || area.details.length > 0 || area.heading)
}

export type PublicProgramme = {
  id: string
  slug: string
  title: string
  subtitle: string
  description?: string
  objectives: string[]
  activities: string[]
  image: string
  imageAlt?: string
  imagePosition?: string
  icon: string
  isFeatured: boolean
}

export async function getPublishedProgrammes(): Promise<PublicProgramme[] | null> {
  const client = createPublicClient()
  if (!client) return null
  try {
    const { data, error } = await client
      .from('programmes')
      .select('*')
      .eq('status', 'published')
      .order('sort_order', { ascending: true })
    if (error) throw error
    if (!data || data.length === 0) return null
    return data.map((row) => ({
      id: String(row.id),
      slug: String(row.slug),
      title: String(row.title),
      subtitle: String(row.subtitle ?? ''),
      description: row.description ? String(row.description) : undefined,
      objectives: splitTextList(row.objectives),
      activities: splitTextList(row.activities),
      image: String(row.image_url ?? ''),
      imageAlt: row.image_alt ? String(row.image_alt) : undefined,
      imagePosition: row.image_position ? String(row.image_position) : undefined,
      icon: String(row.icon ?? 'BookOpen'),
      isFeatured: Boolean(row.is_featured),
    }))
  } catch (error) {
    console.error('Could not load programmes', error)
    return null
  }
}

export type PublicGalleryItem = {
  slug: string
  title: string
  image: string
  caption?: string
  category: string
  featured: boolean
  order: number
}

export async function getManagedGallery(): Promise<PublicGalleryItem[] | null> {
  const client = createPublicClient()
  if (!client) return null
  try {
    const { data, error } = await client
      .from('media_assets')
      .select('id, title, url, caption, category, is_featured, sort_order, section')
      .eq('status', 'published')
      .in('section', ['gallery', 'homepage', 'general'])
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })
    if (error) throw error
    if (!data || data.length === 0) return null
    return data.map((row) => ({
      slug: String(row.id),
      title: String(row.title),
      image: String(row.url),
      caption: row.caption ? String(row.caption) : undefined,
      category: String(row.category ?? 'spaces'),
      featured: Boolean(row.is_featured),
      order: Number(row.sort_order ?? 100),
    }))
  } catch (error) {
    console.error('Could not load gallery items', error)
    return null
  }
}

export type PublicSlideshowPhoto = {
  slug: string
  src: string
  title: string
  alt: string
  caption?: string
}

export async function getHomepageSlideshow(): Promise<PublicSlideshowPhoto[] | null> {
  const client = createPublicClient()
  if (!client) return null
  try {
    const { data, error } = await client
      .from('media_assets')
      .select('id, title, url, caption, alt_text, slide_order')
      .eq('status', 'published')
      .eq('show_in_slideshow', true)
      .order('slide_order', { ascending: true })
      .order('created_at', { ascending: true })
      .limit(10)
    if (error) throw error
    if (!data || data.length === 0) return null
    return data
      .filter((row) => Boolean(row.url))
      .map((row) => ({
        slug: String(row.id),
        src: String(row.url),
        title: String(row.title),
        alt: String(row.alt_text || row.caption || row.title),
        caption: row.caption ? String(row.caption) : undefined,
      }))
  } catch (error) {
    console.error('Could not load slideshow photographs', error)
    return null
  }
}

export type PublicAnnouncement = {
  id: string
  title: string
  content: string
  image_url: string | null
  published_at: string | null
  is_featured: boolean
}

export async function getPublishedAnnouncements(limit = 4): Promise<PublicAnnouncement[]> {
  const client = createPublicClient()
  if (!client) return []
  try {
    const { data, error } = await client
      .from('announcements')
      .select('id, title, content, image_url, published_at, is_featured, created_at')
      .eq('status', 'published')
      .order('is_featured', { ascending: false })
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
      .limit(limit)
    if (error) throw error
    return ((data ?? []) as Record<string, unknown>[]).map((row) => ({
      id: String(row.id),
      title: String(row.title),
      content: String(row.content ?? ''),
      image_url: row.image_url ? String(row.image_url) : null,
      published_at: row.published_at ? String(row.published_at) : null,
      is_featured: Boolean(row.is_featured),
    }))
  } catch (error) {
    console.error('Could not load announcements', error)
    return []
  }
}

export type PublicEvent = {
  id: string
  title: string
  excerpt: string | null
  description: string | null
  location: string | null
  starts_at: string
  ends_at: string | null
  image_url: string | null
  status: string
  is_featured: boolean
}

export async function getPublishedEvents(limit = 6): Promise<PublicEvent[]> {
  const client = createPublicClient()
  if (!client) return []
  try {
    const { data, error } = await client
      .from('events')
      .select('id, title, excerpt, description, location, starts_at, ends_at, image_url, status, is_featured')
      .in('status', ['published', 'completed'])
      .order('starts_at', { ascending: false })
      .limit(limit)
    if (error) throw error
    return ((data ?? []) as Record<string, unknown>[]).map((row) => ({
      id: String(row.id),
      title: String(row.title),
      excerpt: row.excerpt ? String(row.excerpt) : null,
      description: row.description ? String(row.description) : null,
      location: row.location ? String(row.location) : null,
      starts_at: String(row.starts_at),
      ends_at: row.ends_at ? String(row.ends_at) : null,
      image_url: row.image_url ? String(row.image_url) : null,
      status: String(row.status),
      is_featured: Boolean(row.is_featured),
    }))
  } catch (error) {
    console.error('Could not load events', error)
    return []
  }
}

export type PublicTestimonial = {
  id: string
  name: string
  role: string | null
  quote: string
  photo_url: string | null
  is_featured: boolean
}

export async function getPublishedTestimonials(limit = 6): Promise<PublicTestimonial[]> {
  const client = createPublicClient()
  if (!client) return []
  try {
    const { data, error } = await client
      .from('testimonials')
      .select('id, name, role, quote, photo_url, is_featured, sort_order')
      .eq('status', 'published')
      .order('is_featured', { ascending: false })
      .order('sort_order', { ascending: true })
      .limit(limit)
    if (error) throw error
    return ((data ?? []) as Record<string, unknown>[]).map((row) => ({
      id: String(row.id),
      name: String(row.name),
      role: row.role ? String(row.role) : null,
      quote: String(row.quote),
      photo_url: row.photo_url ? String(row.photo_url) : null,
      is_featured: Boolean(row.is_featured),
    }))
  } catch (error) {
    console.error('Could not load testimonials', error)
    return []
  }
}

export type PublicFaq = {
  id: string
  question: string
  answer: string
  category: string
}

export async function getPublishedFaqs(): Promise<PublicFaq[]> {
  const client = createPublicClient()
  if (!client) return []
  try {
    const { data, error } = await client
      .from('faqs')
      .select('id, question, answer, category, sort_order')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })
    if (error) throw error
    return ((data ?? []) as Record<string, unknown>[]).map((row) => ({
      id: String(row.id),
      question: String(row.question),
      answer: String(row.answer),
      category: String(row.category ?? 'General'),
    }))
  } catch (error) {
    console.error('Could not load FAQs', error)
    return []
  }
}

export type PublicMilestone = {
  id: string
  period: string
  title: string
  description: string
  image_url: string | null
  image_alt: string | null
  is_featured: boolean
}

export async function getPublishedMilestones(): Promise<PublicMilestone[]> {
  const client = createPublicClient()
  if (!client) return []
  try {
    const { data, error } = await client
      .from('history_milestones')
      .select('id, period, title, description, image_url, image_alt, is_featured, sort_order')
      .eq('status', 'published')
      .order('sort_order', { ascending: true })
      .order('period', { ascending: true })
    if (error) throw error
    return ((data ?? []) as Record<string, unknown>[]).map((row) => ({
      id: String(row.id),
      period: String(row.period),
      title: String(row.title),
      description: String(row.description ?? ''),
      image_url: row.image_url ? String(row.image_url) : null,
      image_alt: row.image_alt ? String(row.image_alt) : null,
      is_featured: Boolean(row.is_featured),
    }))
  } catch (error) {
    console.error('Could not load history milestones', error)
    return []
  }
}

export type PublicDocument = {
  id: string
  title: string
  description: string | null
  category: string
  downloadUrl: string | null
  mimeType: string | null
  fileSize: number | null
}

/**
 * Public documents live in a private bucket; the page lists only rows marked
 * public and signs each download URL for one hour on the server.
 */
export async function getPublicDocuments(): Promise<PublicDocument[]> {
  const publicClient = createPublicClient()
  if (!publicClient) return []
  try {
    const { data, error } = await publicClient
      .from('documents')
      .select('id, title, description, category, file_url, mime_type, file_size, sort_order')
      .eq('is_public', true)
      .order('sort_order', { ascending: true })
    if (error) throw error
    const rows = (data ?? []) as Record<string, unknown>[]
    if (rows.length === 0) return []

    const admin = createAdminClient()
    return Promise.all(
      rows.map(async (row) => {
        let downloadUrl: string | null = null
        if (admin && row.file_url) {
          const { data: signed } = await admin.storage
            .from('library-documents')
            .createSignedUrl(String(row.file_url), 60 * 60)
          downloadUrl = signed?.signedUrl ?? null
        }
        return {
          id: String(row.id),
          title: String(row.title),
          description: row.description ? String(row.description) : null,
          category: String(row.category ?? 'General'),
          downloadUrl,
          mimeType: row.mime_type ? String(row.mime_type) : null,
          fileSize: row.file_size ? Number(row.file_size) : null,
        }
      }),
    )
  } catch (error) {
    console.error('Could not load public documents', error)
    return []
  }
}

export function splitTextList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((item) => String(item)).filter(Boolean)
  if (typeof value !== 'string') return []
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
}

export const CMS_DEFAULT_KEYS = Object.keys(DEFAULT_CONTENT)
