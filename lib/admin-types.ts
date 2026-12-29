import type { RelationshipKey } from './stories'

export type StoryFormField =
  | 'title'
  | 'fullName'
  | 'relationshipKey'
  | 'relationship'
  | 'excerpt'
  | 'body'
  | 'publicationDate'
  | 'cover'
  | 'gallery'
  | 'coverAlt'
  | 'isFeatured'
  | 'form'

export type StoryFormState = {
  status: 'idle' | 'error'
  message?: string
  fieldErrors?: Partial<Record<StoryFormField, string>>
}

export const initialStoryFormState: StoryFormState = { status: 'idle' }

export type SetupState = { status: 'idle' | 'error'; message?: string }

export const initialSetupState: SetupState = { status: 'idle' }

export type EditorPhoto = {
  id: string
  imageUrl: string
  caption: string | null
  altText: string | null
}

export type EditorStory = {
  id: string
  title: string
  fullName: string
  relationshipKey: RelationshipKey
  relationship: string
  excerpt: string
  body: string
  coverImageUrl: string | null
  coverImageAlt: string | null
  publicationDate: string
  isFeatured: boolean
  showOnHomepage: boolean
  status: 'draft' | 'published'
  updatedAt: string
  photos: EditorPhoto[]
}
