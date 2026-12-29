import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'
import { getStories } from '@/lib/content'
import { getPublishedStorySummaries } from '@/lib/stories-server'

const staticRoutes: { path: string; priority: number; changeFrequency: 'weekly' | 'monthly' | 'yearly' }[] = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/about', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/history', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/library', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/stories', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/stories/share', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/programmes', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/impact', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/partners', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/get-involved', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/resources', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/news', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/gallery', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.8, changeFrequency: 'yearly' },
  { path: '/privacy', priority: 0.2, changeFrequency: 'yearly' },
  { path: '/terms', priority: 0.2, changeFrequency: 'yearly' },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [newsStories, communityStories] = await Promise.all([
    getStories(),
    getPublishedStorySummaries(),
  ])
  const lastModified = new Date()

  return [
    ...staticRoutes.map((route) => ({
      url: route.path === '/' ? SITE_URL : `${SITE_URL}${route.path}`,
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...communityStories.map((story) => ({
      url: `${SITE_URL}/stories/${story.slug}`,
      lastModified: new Date(story.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: story.isFeatured ? 0.8 : 0.6,
    })),
    ...newsStories.map((story) => ({
      url: `${SITE_URL}/news/${story.slug}`,
      lastModified: story.date ? new Date(`${story.date}T00:00:00Z`) : lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    })),
  ]
}
