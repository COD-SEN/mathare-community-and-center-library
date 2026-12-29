export const RELATIONSHIP_KEYS = [
  'student',
  'alumni',
  'volunteer',
  'educator',
  'community',
  'supporter',
  'other',
] as const

export type RelationshipKey = (typeof RELATIONSHIP_KEYS)[number]

export const relationshipOptions: {
  value: RelationshipKey
  label: string
  prompt: string
}[] = [
  {
    value: 'student',
    label: 'Student or learner',
    prompt: 'A pupil, student or lifelong learner at the library',
  },
  {
    value: 'alumni',
    label: 'Former student or alumni',
    prompt: 'You studied or grew up with the library and have moved on',
  },
  {
    value: 'volunteer',
    label: 'Volunteer or mentor',
    prompt: 'You give your time as a volunteer, mentor or coach',
  },
  {
    value: 'educator',
    label: 'Teacher or educator',
    prompt: 'You teach, tutor or lead learning with the library',
  },
  {
    value: 'community',
    label: 'Community member',
    prompt: 'You live or work in Mathare and call the library your own',
  },
  {
    value: 'supporter',
    label: 'Library supporter or partner',
    prompt: 'You support the library through donations, partnerships or advocacy',
  },
  {
    value: 'other',
    label: 'Other connection',
    prompt: 'Another connection to the library — tell us about it',
  },
]

export function relationshipLabel(key: string): string {
  return relationshipOptions.find((option) => option.value === key)?.label ?? 'Library community'
}

/** Keeps pasted or submitted text consistent (LF line breaks) in the database. */
export function normaliseLineBreaks(value: string): string {
  return value.replace(/\r\n?/g, '\n')
}

export function isRelationshipKey(value: unknown): value is RelationshipKey {
  return typeof value === 'string' && (RELATIONSHIP_KEYS as readonly string[]).includes(value)
}

export type StoryPhoto = {
  id: string
  imageUrl: string
  caption: string | null
  altText: string | null
  sortOrder: number
}

export type StoryStatus = 'draft' | 'published'

export type StorySummary = {
  id: string
  slug: string
  title: string
  fullName: string
  relationshipKey: RelationshipKey
  relationship: string
  excerpt: string
  coverImageUrl: string | null
  coverImageAlt: string | null
  publicationDate: string
  isFeatured: boolean
  showOnHomepage: boolean
  status: StoryStatus
  createdAt: string
  updatedAt: string
}

export type Story = StorySummary & {
  body: string
  photos: StoryPhoto[]
}

export const STORY_IMAGES_BUCKET = 'story-images'
export const STORY_SUBMISSIONS_BUCKET = 'story-submissions'

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024
export const MAX_GALLERY_PHOTOS = 12
export const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
] as const

export const IMAGE_ACCEPT_ATTRIBUTE = ACCEPTED_IMAGE_TYPES.join(',')

/** File extension used for each accepted photograph type. */
export const IMAGE_MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
}

export const MAX_IMAGE_MB = Math.round(MAX_IMAGE_BYTES / (1024 * 1024))
