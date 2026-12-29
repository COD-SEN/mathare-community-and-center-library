'use client'

import { useRef } from 'react'
import { Bold, Heading2, Italic, Link2, List, Quote, type LucideIcon } from 'lucide-react'
import { normaliseLineBreaks } from '@/lib/stories'

type ToolAction = {
  label: string
  icon: LucideIcon
  kind: 'wrap' | 'line'
  before: string
  after?: string
  placeholder?: string
}

const actions: ToolAction[] = [
  { label: 'Bold', icon: Bold, kind: 'wrap', before: '**', after: '**', placeholder: 'bold text' },
  { label: 'Italic', icon: Italic, kind: 'wrap', before: '_', after: '_', placeholder: 'italic text' },
  { label: 'Heading', icon: Heading2, kind: 'line', before: '## ' },
  { label: 'Quotation', icon: Quote, kind: 'line', before: '> ' },
  { label: 'Bulleted list', icon: List, kind: 'line', before: '- ' },
  { label: 'Link', icon: Link2, kind: 'wrap', before: '[', after: '](https://)', placeholder: 'link text' },
]

type MarkdownFieldProps = {
  id: string
  name: string
  value: string
  onChange: (value: string) => void
  invalid?: boolean
  describedBy?: string
}

/**
 * Plain-Markdown writing surface with a formatting toolbar. The story is
 * rendered on the public site with the same Markdown renderer as news posts.
 */
export function MarkdownField({ id, name, value, onChange, invalid, describedBy }: MarkdownFieldProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  function apply(action: ToolAction) {
    const el = textareaRef.current
    const start = el?.selectionStart ?? value.length
    const end = el?.selectionEnd ?? value.length

    let nextValue = value
    let nextStart = start
    let nextEnd = end

    if (action.kind === 'wrap') {
      const selected = value.slice(start, end) || action.placeholder || ''
      nextValue = value.slice(0, start) + action.before + selected + (action.after ?? '') + value.slice(end)
      nextStart = start + action.before.length
      nextEnd = nextStart + selected.length
    } else {
      const lineStart = value.lastIndexOf('\n', start - 1) + 1
      nextValue = value.slice(0, lineStart) + action.before + value.slice(lineStart)
      nextStart = start + action.before.length
      nextEnd = end + action.before.length
    }

    onChange(nextValue)

    requestAnimationFrame(() => {
      const node = textareaRef.current
      if (!node) return
      node.focus()
      node.setSelectionRange(nextStart, nextEnd)
    })
  }

  return (
    <div className="rounded-lg border border-line bg-white focus-within:border-forest-mid focus-within:shadow-[0_0_0_3px_rgb(var(--brand-mid-rgb)/0.16)]">
      <div
        role="toolbar"
        aria-label="Text formatting"
        aria-controls={id}
        className="flex flex-wrap items-center gap-1 border-b border-line bg-cream px-2 py-1.5"
      >
        {actions.map((action) => {
          const Icon = action.icon
          return (
            <button
              key={action.label}
              type="button"
              onClick={() => apply(action)}
              aria-label={action.label}
              title={action.label}
              className="grid size-8 place-items-center rounded-md text-ink-soft transition-colors hover:bg-white hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-forest-mid"
            >
              <Icon size={16} aria-hidden="true" />
            </button>
          )
        })}
        <span className="ml-auto hidden pr-1 text-[11px] font-medium text-ink-soft sm:inline">
          Select text, then choose a format
        </span>
      </div>
      <textarea
        ref={textareaRef}
        id={id}
        name={name}
        value={value}
        onChange={(event) => onChange(normaliseLineBreaks(event.target.value))}
        rows={16}
        maxLength={40000}
        placeholder="Write the story in the storyteller's own words…"
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        className="block min-h-[22rem] w-full resize-y rounded-b-lg bg-white px-3.5 py-3 text-[15px] leading-relaxed text-ink outline-none placeholder:text-[#8b919b]"
      />
    </div>
  )
}
