import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'
import { getSeoContent } from '@/lib/cms/public'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const seo = await getSeoContent().catch(() => null)

  if (seo?.noindex) {
    return {
      rules: [{ userAgent: '*', disallow: '/' }],
      sitemap: `${SITE_URL}/sitemap.xml`,
      host: SITE_URL,
    }
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/student', '/auth', '/admin', '/api'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
