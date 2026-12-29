import { Analytics } from '@vercel/analytics/next'
import { Inter, Merriweather } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import { SITE_URL, site } from '@/lib/site'
import { themeInitScript } from '@/lib/theme'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const merriweather = Merriweather({
  subsets: ['latin'],
  weight: ['400', '700', '900'],
  style: ['normal', 'italic'],
  variable: '--font-merriweather',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Mathare Community Centre Library | Mathare, Nairobi',
    template: '%s | Mathare Community Centre Library',
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    'Mathare Community Centre Library',
    'community library Nairobi',
    'Mathare library',
    'Hope and Dignity Kenya',
    'literacy programmes Nairobi',
    'digital skills youth Kenya',
    'chess club Mathare',
    'mentorship Nairobi',
  ],
  authors: [{ name: site.name }],
  creator: site.operator,
  publisher: site.operator,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_KE',
    url: SITE_URL,
    siteName: site.name,
    title: `${site.name} | ${site.tagline}`,
    description: site.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${site.name} | ${site.tagline}`,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#103f30',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" data-theme="green" suppressHydrationWarning className="bg-background">
      <body className={`${inter.variable} ${merriweather.variable} bg-background font-sans antialiased`}>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
