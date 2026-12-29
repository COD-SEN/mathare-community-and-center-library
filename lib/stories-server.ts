import { createPublicClient } from './supabase/public'
import {
  isRelationshipKey,
  type RelationshipKey,
  type Story,
  type StoryPhoto,
  type StoryStatus,
  type StorySummary,
} from './stories'

type StoryRow = {
  id: string
  slug: string
  title: string
  full_name: string
  relationship_key: string
  relationship: string
  excerpt: string
  body?: string
  cover_image_url: string | null
  cover_image_alt: string | null
  publication_date: string
  is_featured: boolean
  show_on_homepage: boolean
  status: string
  created_at: string
  updated_at: string
  story_photos?: PhotoRow[]
}

type PhotoRow = {
  id: string
  image_url: string
  caption: string | null
  alt_text: string | null
  sort_order: number
}

const SUMMARY_COLUMNS =
  'id, slug, title, full_name, relationship_key, relationship, excerpt, cover_image_url, cover_image_alt, publication_date, is_featured, show_on_homepage, status, created_at, updated_at'

const STORY_COLUMNS = `${SUMMARY_COLUMNS}, body`

function normaliseRelationshipKey(value: string): RelationshipKey {
  return isRelationshipKey(value) ? value : 'other'
}

function normaliseStatus(value: string): StoryStatus {
  return value === 'published' ? 'published' : 'draft'
}

function toSummary(row: StoryRow): StorySummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    fullName: row.full_name,
    relationshipKey: normaliseRelationshipKey(row.relationship_key),
    relationship: row.relationship,
    excerpt: row.excerpt ?? '',
    coverImageUrl: row.cover_image_url,
    coverImageAlt: row.cover_image_alt,
    publicationDate: row.publication_date,
    isFeatured: row.is_featured,
    showOnHomepage: row.show_on_homepage,
    status: normaliseStatus(row.status),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function toPhotos(rows: PhotoRow[] | undefined): StoryPhoto[] {
  return [...(rows ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((row) => ({
      id: row.id,
      imageUrl: row.image_url,
      caption: row.caption,
      altText: row.alt_text,
      sortOrder: row.sort_order,
    }))
}

function toStory(row: StoryRow): Story {
  return {
    ...toSummary(row),
    body: row.body ?? '',
    photos: toPhotos(row.story_photos),
  }
}

/** Every published story, featured first and then newest first. */
export async function getPublishedStorySummaries(): Promise<StorySummary[]> {
  const client = createPublicClient()
  if (!client) return []

  try {
    const { data, error } = await client
      .from('stories')
      .select(SUMMARY_COLUMNS)
      .eq('status', 'published')
      .order('is_featured', { ascending: false })
      .order('publication_date', { ascending: false })
      .order('created_at', { ascending: false })

    if (error) throw error
    return ((data ?? []) as unknown as StoryRow[]).map(toSummary)
  } catch (error) {
    console.error('Could not load published stories', error)
    return []
  }
}

/** The single story currently holding the featured spot, with photographs. */
export async function getFeaturedPublishedStory(): Promise<Story | null> {
  const client = createPublicClient()
  if (!client) return null

  try {
    const { data, error } = await client
      .from('stories')
      .select(`${STORY_COLUMNS}, story_photos ( id, image_url, caption, alt_text, sort_order )`)
      .eq('status', 'published')
      .eq('is_featured', true)
      .maybeSingle()

    if (error) throw error
    return data ? toStory(data as unknown as StoryRow) : null
  } catch (error) {
    console.error('Could not load the featured story', error)
    return null
  }
}

export async function getPublishedStoryBySlug(slug: string): Promise<Story | null> {
  const client = createPublicClient()
  if (!client) return null

  try {
    const { data, error } = await client
      .from('stories')
      .select(`${STORY_COLUMNS}, story_photos ( id, image_url, caption, alt_text, sort_order )`)
      .eq('status', 'published')
      .eq('slug', slug)
      .maybeSingle()

    if (error) throw error
    return data ? toStory(data as unknown as StoryRow) : null
  } catch (error) {
    console.error('Could not load story', slug, error)
    return null
  }
}

/** Published stories the administrator has chosen to show on the homepage. */
export async function getHomepageStories(limit = 3): Promise<StorySummary[]> {
  const client = createPublicClient()
  if (!client) return []

  try {
    const { data, error } = await client
      .from('stories')
      .select(SUMMARY_COLUMNS)
      .eq('status', 'published')
      .eq('show_on_homepage', true)
      .order('homepage_order', { ascending: true })
      .order('publication_date', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return ((data ?? []) as unknown as StoryRow[]).map(toSummary)
  } catch (error) {
    console.error('Could not load homepage stories', error)
    return []
  }
}

/** Other published stories for the "More stories" strip on a story page. */
export async function getMorePublishedStories(excludeSlug: string, limit = 3): Promise<StorySummary[]> {
  const client = createPublicClient()
  if (!client) return []

  try {
    const { data, error } = await client
      .from('stories')
      .select(SUMMARY_COLUMNS)
      .eq('status', 'published')
      .neq('slug', excludeSlug)
      .order('is_featured', { ascending: false })
      .order('publication_date', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return ((data ?? []) as unknown as StoryRow[]).map(toSummary)
  } catch (error) {
    console.error('Could not load more stories', error)
    return []
  }
}

export type { Story, StoryPhoto, StorySummary }
