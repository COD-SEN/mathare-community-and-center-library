import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { StoryEditor } from '@/components/admin/story-editor'

export const metadata: Metadata = { title: 'New story' }

export default function NewStoryPage() {
  return (
    <div>
      <Link
        href="/admin/stories"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        Back to stories
      </Link>

      <header className="mt-4">
        <p className="eyebrow">Our Stories</p>
        <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-forest-deep sm:text-4xl">
          Add a story
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
          No content is filled in for you. Enter the storyteller&apos;s own details, write their
          story in their words and upload their photographs. Save it as a draft until it is ready,
          then publish it to Our Stories.
        </p>
      </header>

      <div className="mt-8">
        <StoryEditor story={null} />
      </div>
    </div>
  )
}
