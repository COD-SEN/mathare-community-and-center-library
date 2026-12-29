import type { Metadata } from 'next'
import { SITE_URL, site } from './site'
import { getSeoContent, getSocialContent } from './cms/public'

type PageMetadataInput = {
  title: string
  description: string
  path: string
  /** Set to true for the home page so no title template is applied. */
  absoluteTitle?: boolean
  type?: 'website' | 'article'
  publishedTime?: string
  modifiedTime?: string
}

export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  type = 'website',
  publishedTime,
  modifiedTime,
}: PageMetadataInput): Metadata {
  const url = path === '/' ? SITE_URL : `${SITE_URL}${path}`
  const socialTitle = absoluteTitle ? title : `${title} | ${site.name}`

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: socialTitle,
      description,
      url,
      siteName: site.name,
      locale: 'en_KE',
      type,
      ...(type === 'article'
        ? {
            publishedTime,
            modifiedTime,
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
    },
  }
}

type ManagedMetadataInput = PageMetadataInput & {
  /** Key used in the SEO metadata document, e.g. "about" or "home". */
  seoKey: string
}

/**
 * Builds page metadata, layering administrator-managed SEO overrides on top of
 * the page's built-in defaults. Blank overrides fall back to the defaults.
 */
export async function managedPageMetadata({
  seoKey,
  title,
  description,
  ...rest
}: ManagedMetadataInput): Promise<Metadata> {
  const base = pageMetadata({ title, description, ...rest })
  try {
    const [seo, social] = await Promise.all([getSeoContent(), getSocialContent()])
    const overrideTitle = typeof seo[`${seoKey}_title`] === 'string' ? String(seo[`${seoKey}_title`]).trim() : ''
    const overrideDescription =
      typeof seo[`${seoKey}_description`] === 'string' ? String(seo[`${seoKey}_description`]).trim() : ''
    const finalTitle = overrideTitle || title
    const finalDescription = overrideDescription || description
    const absolute = Boolean(rest.absoluteTitle)
    const socialTitle = absolute ? finalTitle : `${finalTitle} | ${site.name}`
    const ogImage = typeof social.og_image === 'string' ? social.og_image.trim() : ''
    const ogTitle = (typeof social.og_title === 'string' && social.og_title.trim()) || socialTitle
    const ogDescription = (typeof social.og_description === 'string' && social.og_description.trim()) || finalDescription
    const twitterCard =
      social.twitter_card === 'summary' ? 'summary' : ('summary_large_image' as const)

    return {
      ...base,
      title: absolute ? { absolute: finalTitle } : finalTitle,
      description: finalDescription,
      ...(seo.noindex ? { robots: { index: false, follow: false } } : {}),
      openGraph: {
        ...(base.openGraph ?? {}),
        title: ogTitle,
        description: ogDescription,
        ...(ogImage
          ? { images: [{ url: ogImage, alt: typeof social.og_image_alt === 'string' ? social.og_image_alt : ogTitle }] }
          : {}),
      },
      twitter: {
        card: twitterCard,
        title: ogTitle,
        description: ogDescription,
        ...(ogImage ? { images: [ogImage] } : {}),
      },
    }
  } catch {
    return base
  }
}
