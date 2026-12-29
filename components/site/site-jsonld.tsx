import { SITE_URL, site } from '@/lib/site'

export function SiteJsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Library',
        '@id': `${SITE_URL}/#library`,
        name: site.name,
        alternateName: 'Mathare Community Centre Library',
        url: SITE_URL,
        description: site.description,
        slogan: site.motto,
        foundingDate: String(site.foundedYear),
        founder: { '@type': 'Person', name: site.founder },
        parentOrganization: { '@type': 'Organization', name: site.operator },
        telephone: '+254799695496',
        email: site.email,
        hasMap: site.mapsUrl,
        address: {
          '@type': 'PostalAddress',
          streetAddress: site.address.street,
          addressLocality: site.address.locality,
          addressRegion: site.address.region,
          postalCode: site.address.postalCode,
          addressCountry: site.address.countryCode,
        },
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: [
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
            ],
            opens: '07:00',
            closes: '17:00',
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: site.name,
        inLanguage: 'en',
        publisher: { '@id': `${SITE_URL}/#library` },
      },
    ],
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
