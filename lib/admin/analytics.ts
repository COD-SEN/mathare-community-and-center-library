import type { SupabaseClient } from '@supabase/supabase-js'

export type AnalyticsOverview = {
  days: number
  views: number
  visitors: number
  prev_views: number
  prev_visitors: number
  daily: { day: string; views: number; visitors: number }[]
  top_pages: { path: string; views: number; visitors: number }[]
  referrers: { source: string; views: number }[]
  devices: { device: string; views: number }[]
}

export type StoryViewRow = { slug: string; views: number; visitors: number }

export type ContentMetrics = {
  publishedStories: number
  draftStories: number
  storySubmissions: number
  enquiries: number
  newEnquiries: number
  photographs: number
  publishedProgrammes: number
  upcomingEvents: number
  publishedTestimonials: number
  publishedFaqs: number
  publicDocuments: number
}

export function parseRange(value: string | undefined): 7 | 30 | 90 {
  return value === '7' ? 7 : value === '90' ? 90 : 30
}

export async function loadAnalytics(
  client: SupabaseClient,
  days: number,
): Promise<{ overview: AnalyticsOverview | null; storyViews: StoryViewRow[]; error: string | null }> {
  const [overviewResult, storyResult] = await Promise.all([
    client.rpc('analytics_overview', { p_days: days }),
    client.rpc('analytics_story_views', { p_days: days }),
  ])

  if (overviewResult.error) {
    console.error('Could not load analytics overview', overviewResult.error)
    return { overview: null, storyViews: [], error: 'Analytics could not be loaded right now.' }
  }

  const overview = overviewResult.data as AnalyticsOverview | null
  const storyViews = ((storyResult.data ?? []) as StoryViewRow[]).map((row) => ({
    slug: String(row.slug),
    views: Number(row.views ?? 0),
    visitors: Number(row.visitors ?? 0),
  }))

  return { overview, storyViews, error: null }
}

export async function loadContentMetrics(client: SupabaseClient): Promise<ContentMetrics> {
  const nowIso = new Date().toISOString()
  const [
    publishedStories,
    draftStories,
    storySubmissions,
    enquiries,
    newEnquiries,
    photographs,
    publishedProgrammes,
    upcomingEvents,
    publishedTestimonials,
    publishedFaqs,
    publicDocuments,
  ] = await Promise.all([
    client.from('stories').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    client.from('stories').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
    client.from('story_submissions').select('id', { count: 'exact', head: true }),
    client.from('enquiries').select('id', { count: 'exact', head: true }),
    client.from('enquiries').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    client.from('media_assets').select('id', { count: 'exact', head: true }),
    client.from('programmes').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    client
      .from('events')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'published')
      .gte('starts_at', nowIso),
    client.from('testimonials').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    client.from('faqs').select('id', { count: 'exact', head: true }).eq('is_published', true),
    client.from('documents').select('id', { count: 'exact', head: true }).eq('is_public', true),
  ])

  return {
    publishedStories: publishedStories.count ?? 0,
    draftStories: draftStories.count ?? 0,
    storySubmissions: storySubmissions.count ?? 0,
    enquiries: enquiries.count ?? 0,
    newEnquiries: newEnquiries.count ?? 0,
    photographs: photographs.count ?? 0,
    publishedProgrammes: publishedProgrammes.count ?? 0,
    upcomingEvents: upcomingEvents.count ?? 0,
    publishedTestimonials: publishedTestimonials.count ?? 0,
    publishedFaqs: publishedFaqs.count ?? 0,
    publicDocuments: publicDocuments.count ?? 0,
  }
}

export function percentChange(current: number, previous: number): string {
  if (previous === 0) return current === 0 ? '0%' : 'New'
  const change = Math.round(((current - previous) / previous) * 100)
  return `${change > 0 ? '+' : ''}${change}%`
}
