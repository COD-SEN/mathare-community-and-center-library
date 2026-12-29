import { BookOpen, Newspaper, Sparkles } from 'lucide-react'
import type { Story } from '@/lib/content'
import { StoryCard } from './story-card'

const placeholderSlots = [
  { icon: Newspaper, title: 'Library updates' },
  { icon: BookOpen, title: 'Learner stories' },
  { icon: Sparkles, title: 'Programme news' },
]

export function StoriesPreview({ stories }: { stories: Story[] }) {
  if (stories.length > 0) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stories.map((story) => (
          <StoryCard key={story.slug} story={story} />
        ))}
      </div>
    )
  }

  return (
    <div>
      <div className="grid gap-5 md:grid-cols-3">
        {placeholderSlots.map(({ icon: Icon, title }) => (
          <div key={title} className="placeholder-frame aspect-[16/11] p-6">
            <Icon
              size={24}
              aria-hidden="true"
              className="absolute left-6 top-6 text-terracotta"
            />
            <span className="relative mb-3 inline-flex w-fit items-center rounded-full bg-terracotta px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-accent-foreground">
              Coming soon
            </span>
            <h3 className="relative font-serif text-xl font-bold text-cream">{title}</h3>
            <p className="relative mt-1 text-sm text-cream/80">
              Stories will be published here.
            </p>
          </div>
        ))}
      </div>
      <p className="mt-5 text-sm text-ink-soft">
        No stories have been published yet — check back soon.
      </p>
    </div>
  )
}
