import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BookOpen } from 'lucide-react'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'

export const metadata: Metadata = {
  title: 'Page not found',
}

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="on-dark relative isolate overflow-hidden bg-forest-deep text-cream">
        <div className="shelf-lines pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="container flex min-h-[62vh] max-w-4xl flex-col justify-center py-20">
          <p className="eyebrow eyebrow-on-dark">Page not found</p>
          <h1 className="mt-4 max-w-2xl font-serif text-4xl font-bold leading-[1.1] text-cream sm:text-5xl">
            This page has wandered off the shelf.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-cream/75 sm:text-lg">
            The page you are looking for may have moved or no longer exists. Try the homepage, or
            get in touch with the library team.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className="btn btn-primary">
              <BookOpen size={17} aria-hidden="true" />
              Back to the homepage
            </Link>
            <Link href="/contact" className="btn btn-outline-cream">
              Contact the library
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
