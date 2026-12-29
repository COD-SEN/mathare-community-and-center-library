import { cms } from './cms'
import type { GalleryCategory } from './photos'
import { getManagedGallery, getPublishedProgrammes } from './cms/public'

export const PROGRAMME_ICONS = ['BookOpen', 'Monitor', 'Trophy', 'Mic2'] as const
export type ProgrammeIconName = (typeof PROGRAMME_ICONS)[number]

export type Programme = {
  slug: string
  title: string
  subtitle: string
  description?: string
  objectives?: string[]
  activities?: string[]
  image: string
  imageAlt?: string
  imagePosition?: string
  icon: ProgrammeIconName
}

export type Story = {
  slug: string
  title: string
  description?: string
  date?: string
  tags: string[]
  image?: string
  author?: string
  body: string
}

export type GalleryItem = {
  slug: string
  title: string
  image: string
  caption?: string
  date?: string
  category: GalleryCategory
  featured: boolean
  order: number
}

export async function getProgrammes(): Promise<Programme[]> {
  // Programmes are managed in the administrator dashboard; the file-based CMS
  // remains as a fallback when no programme rows exist yet.
  const managed = await getPublishedProgrammes()
  if (managed && managed.length > 0) {
    return managed.map((programme) => ({
      slug: programme.slug,
      title: programme.title,
      subtitle: programme.subtitle,
      description: programme.description,
      objectives: programme.objectives,
      activities: programme.activities,
      image: programme.image,
      imageAlt: programme.imageAlt,
      imagePosition: programme.imagePosition,
      icon: (PROGRAMME_ICONS as readonly string[]).includes(programme.icon)
        ? (programme.icon as ProgrammeIconName)
        : 'BookOpen',
    }))
  }

  const entries = await cms.getEntries('programmes')

  return entries
    .filter((entry) => entry.data.status === 'published')
    .map((entry) => ({
      slug: entry.slug,
      title: entry.data.title,
      subtitle: entry.data.subtitle,
      description: entry.data.description,
      image: entry.data.image,
      imageAlt: entry.data.imageAlt,
      imagePosition: entry.data.imagePosition,
      icon: entry.data.icon as ProgrammeIconName,
    }))
}

export async function getStories(): Promise<Story[]> {
  const entries = await cms.getEntries('stories')

  return entries
    .filter((entry) => entry.data.status === 'published')
    .map((entry) => ({
      slug: entry.slug,
      title: entry.data.title,
      description: entry.data.description,
      date: entry.data.date,
      tags: entry.data.tags ?? [],
      image: entry.data.image,
      author: entry.data.author,
      body: entry.body,
    }))
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
}

export async function getStory(slug: string): Promise<Story | null> {
  const entry = await cms.getEntry('stories', slug)
  if (!entry || entry.data.status !== 'published') return null

  return {
    slug: entry.slug,
    title: entry.data.title,
    description: entry.data.description,
    date: entry.data.date,
    tags: entry.data.tags ?? [],
    image: entry.data.image,
    author: entry.data.author,
    body: entry.body,
  }
}

export async function getGalleryItems(): Promise<GalleryItem[]> {
  // Gallery photographs are managed in the administrator media library; the
  // file-based CMS remains as a fallback when the media library is empty.
  const managed = await getManagedGallery()
  if (managed && managed.length > 0) {
    return managed.map((item) => ({
      slug: item.slug,
      title: item.title,
      image: item.image,
      caption: item.caption,
      category: item.category as GalleryCategory,
      featured: item.featured,
      order: item.order,
    }))
  }

  const entries = await cms.getEntries('gallery')

  return entries
    .filter((entry) => entry.data.status === 'published')
    .map((entry) => ({
      slug: entry.slug,
      title: entry.data.title,
      image: entry.data.image,
      caption: entry.data.caption,
      date: entry.data.date,
      category: (entry.data.category ?? 'spaces') as GalleryCategory,
      featured: entry.data.featured ?? false,
      order: entry.data.order ?? 100,
    }))
    .sort((a, b) => a.order - b.order)
}
