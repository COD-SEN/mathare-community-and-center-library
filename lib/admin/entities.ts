import type { Capability } from './roles'
import type { FieldDef, FieldOption } from './fields'

export type EntityColumn = {
  name: string
  label: string
  kind?: 'text' | 'badge' | 'date' | 'image' | 'bool' | 'number'
}

export type EntityDef = {
  key: string
  table: string
  label: string
  plural: string
  description?: string
  capability: Capability
  fields: FieldDef[]
  columns: EntityColumn[]
  searchFields: string[]
  titleField: string
  slugFrom?: string
  featuredField?: string
  statusField?: string
  statusOptions?: FieldOption[]
  orderField?: string
  allowCreate?: boolean
  revalidate: string[]
}

const PUBLISHED = [
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
  { value: 'archived', label: 'Archived' },
]

const MEDIA_CATEGORIES: FieldOption[] = [
  { value: 'reading', label: 'Reading' },
  { value: 'digital', label: 'Digital' },
  { value: 'activities', label: 'Activities' },
  { value: 'community', label: 'Community' },
  { value: 'spaces', label: 'Spaces' },
]

const MEDIA_SECTIONS: FieldOption[] = [
  { value: 'gallery', label: 'Gallery' },
  { value: 'homepage', label: 'Homepage slideshow' },
  { value: 'stories', label: 'Our Stories' },
  { value: 'about', label: 'About Us' },
  { value: 'history', label: 'Our History' },
  { value: 'programmes', label: 'Programmes' },
  { value: 'events', label: 'Events' },
  { value: 'general', label: 'General' },
]

const RELATIONSHIP_OPTIONS: FieldOption[] = [
  { value: 'student', label: 'Student or learner' },
  { value: 'alumni', label: 'Former student or alumni' },
  { value: 'volunteer', label: 'Volunteer or mentor' },
  { value: 'educator', label: 'Teacher or educator' },
  { value: 'community', label: 'Community member' },
  { value: 'supporter', label: 'Library supporter or partner' },
  { value: 'other', label: 'Other connection' },
]

export const ENQUIRY_CATEGORIES: FieldOption[] = [
  { value: 'General', label: 'General' },
  { value: 'Volunteering', label: 'Volunteering' },
  { value: 'Donations', label: 'Donations' },
  { value: 'Partnerships', label: 'Partnerships' },
  { value: 'Educational Programmes', label: 'Educational Programmes' },
  { value: 'Visits and Tours', label: 'Visits and Tours' },
  { value: 'Other', label: 'Other' },
]

export const ENQUIRY_STATUSES: FieldOption[] = [
  { value: 'new', label: 'New' },
  { value: 'pending', label: 'Pending' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'archived', label: 'Archived' },
]

export const ENTITIES: Record<string, EntityDef> = {
  programmes: {
    key: 'programmes',
    table: 'programmes',
    label: 'Programme',
    plural: 'Programmes',
    description: 'Programmes shown on the homepage and the Programmes page.',
    capability: 'content.manage',
    titleField: 'title',
    slugFrom: 'title',
    statusField: 'status',
    statusOptions: PUBLISHED,
    featuredField: 'is_featured',
    orderField: 'sort_order',
    revalidate: ['/', '/programmes', '/about'],
    searchFields: ['title', 'subtitle', 'description'],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, maxLength: 120 },
      { name: 'subtitle', label: 'Subtitle', type: 'text', maxLength: 160, help: 'A short line under the title.' },
      { name: 'slug', label: 'URL slug', type: 'text', maxLength: 120, help: 'Leave blank to generate from the title.' },
      { name: 'icon', label: 'Icon', type: 'select', options: [
        { value: 'BookOpen', label: 'Book / literacy' },
        { value: 'Monitor', label: 'Laptop / digital' },
        { value: 'Trophy', label: 'Trophy / chess' },
        { value: 'Mic2', label: 'Microphone / leadership' },
      ] },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3, maxLength: 600 },
      { name: 'objectives', label: 'Objectives', type: 'textarea', rows: 4, help: 'One objective per line.' },
      { name: 'activities', label: 'Activities', type: 'textarea', rows: 4, help: 'One activity per line.' },
      { name: 'image_url', label: 'Photograph', type: 'image', folder: 'programmes' },
      { name: 'image_alt', label: 'Photograph description', type: 'text', maxLength: 200 },
      { name: 'image_position', label: 'Photograph crop position', type: 'text', placeholder: 'center 40%', maxLength: 40 },
      { name: 'status', label: 'Status', type: 'select', options: PUBLISHED },
      { name: 'is_featured', label: 'Feature this programme', type: 'checkbox' },
      { name: 'sort_order', label: 'Position', type: 'number', help: 'Lower numbers appear first.' },
    ],
    columns: [
      { name: 'image_url', label: 'Photo', kind: 'image' },
      { name: 'title', label: 'Programme' },
      { name: 'status', label: 'Status', kind: 'badge' },
      { name: 'is_featured', label: 'Featured', kind: 'bool' },
      { name: 'sort_order', label: 'Order', kind: 'number' },
    ],
  },

  milestones: {
    key: 'milestones',
    table: 'history_milestones',
    label: 'Milestone',
    plural: 'Our History',
    description: 'Historical milestones displayed on the Our History page.',
    capability: 'content.manage',
    titleField: 'title',
    statusField: 'status',
    statusOptions: [
      { value: 'published', label: 'Published' },
      { value: 'archived', label: 'Archived' },
    ],
    featuredField: 'is_featured',
    orderField: 'sort_order',
    revalidate: ['/history'],
    searchFields: ['period', 'title', 'description'],
    fields: [
      { name: 'period', label: 'Date or period', type: 'text', required: true, placeholder: '2018', maxLength: 60 },
      { name: 'title', label: 'Title', type: 'text', required: true, maxLength: 160 },
      { name: 'description', label: 'Description', type: 'textarea', rows: 4, required: true },
      { name: 'image_url', label: 'Historical photograph', type: 'image', folder: 'history' },
      { name: 'image_alt', label: 'Photograph description', type: 'text', maxLength: 300 },
      { name: 'status', label: 'Status', type: 'select', options: [
        { value: 'published', label: 'Published' },
        { value: 'archived', label: 'Archived' },
      ] },
      { name: 'is_featured', label: 'Feature this milestone', type: 'checkbox' },
      { name: 'sort_order', label: 'Chronological position', type: 'number' },
    ],
    columns: [
      { name: 'period', label: 'Period' },
      { name: 'title', label: 'Milestone' },
      { name: 'status', label: 'Status', kind: 'badge' },
      { name: 'is_featured', label: 'Featured', kind: 'bool' },
      { name: 'sort_order', label: 'Order', kind: 'number' },
    ],
  },

  events: {
    key: 'events',
    table: 'events',
    label: 'Event',
    plural: 'Events',
    description: 'Upcoming and past library events.',
    capability: 'community.manage',
    titleField: 'title',
    statusField: 'status',
    statusOptions: [
      { value: 'draft', label: 'Draft' },
      { value: 'published', label: 'Published (upcoming)' },
      { value: 'completed', label: 'Completed (past)' },
      { value: 'cancelled', label: 'Cancelled' },
      { value: 'archived', label: 'Archived' },
    ],
    featuredField: 'is_featured',
    revalidate: ['/', '/news', '/events'],
    searchFields: ['title', 'description', 'location'],
    fields: [
      { name: 'title', label: 'Event title', type: 'text', required: true, maxLength: 160 },
      { name: 'excerpt', label: 'Short summary', type: 'textarea', rows: 2, maxLength: 300 },
      { name: 'description', label: 'Description', type: 'textarea', rows: 5 },
      { name: 'location', label: 'Venue', type: 'text', maxLength: 200 },
      { name: 'starts_at', label: 'Starts', type: 'datetime', required: true },
      { name: 'ends_at', label: 'Ends', type: 'datetime' },
      { name: 'image_url', label: 'Event poster', type: 'image', folder: 'events' },
      { name: 'status', label: 'Status', type: 'select', options: [
        { value: 'draft', label: 'Draft' },
        { value: 'published', label: 'Published (upcoming)' },
        { value: 'completed', label: 'Completed (past)' },
        { value: 'cancelled', label: 'Cancelled' },
        { value: 'archived', label: 'Archived' },
      ] },
      { name: 'is_featured', label: 'Feature this event', type: 'checkbox' },
    ],
    columns: [
      { name: 'image_url', label: 'Poster', kind: 'image' },
      { name: 'title', label: 'Event' },
      { name: 'starts_at', label: 'Starts', kind: 'date' },
      { name: 'status', label: 'Status', kind: 'badge' },
      { name: 'is_featured', label: 'Featured', kind: 'bool' },
    ],
  },

  announcements: {
    key: 'announcements',
    table: 'announcements',
    label: 'Announcement',
    plural: 'Announcements',
    description: 'Community announcements shown on the website.',
    capability: 'community.manage',
    titleField: 'title',
    statusField: 'status',
    statusOptions: PUBLISHED,
    featuredField: 'is_featured',
    revalidate: ['/', '/news'],
    searchFields: ['title', 'content'],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, maxLength: 160 },
      { name: 'content', label: 'Announcement', type: 'textarea', rows: 5, required: true },
      { name: 'image_url', label: 'Photograph', type: 'image', folder: 'announcements' },
      { name: 'published_at', label: 'Publish date', type: 'datetime' },
      { name: 'status', label: 'Status', type: 'select', options: PUBLISHED },
      { name: 'is_featured', label: 'Feature this announcement', type: 'checkbox' },
    ],
    columns: [
      { name: 'title', label: 'Announcement' },
      { name: 'status', label: 'Status', kind: 'badge' },
      { name: 'published_at', label: 'Published', kind: 'date' },
      { name: 'is_featured', label: 'Featured', kind: 'bool' },
    ],
  },

  testimonials: {
    key: 'testimonials',
    table: 'testimonials',
    label: 'Testimonial',
    plural: 'Testimonials',
    description: 'Quotes from learners, volunteers, partners and the community.',
    capability: 'community.manage',
    titleField: 'name',
    statusField: 'status',
    statusOptions: [
      { value: 'pending', label: 'Pending review' },
      { value: 'published', label: 'Published' },
      { value: 'draft', label: 'Draft' },
      { value: 'archived', label: 'Archived' },
    ],
    featuredField: 'is_featured',
    orderField: 'sort_order',
    revalidate: ['/', '/about'],
    searchFields: ['name', 'role', 'quote'],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, maxLength: 120 },
      { name: 'role', label: 'Role or relationship', type: 'text', maxLength: 120, placeholder: 'Student, Class of 2024' },
      { name: 'quote', label: 'Testimonial', type: 'textarea', rows: 4, required: true, maxLength: 1200 },
      { name: 'photo_url', label: 'Photograph', type: 'image', folder: 'testimonials' },
      { name: 'status', label: 'Status', type: 'select', options: [
        { value: 'pending', label: 'Pending review' },
        { value: 'published', label: 'Published' },
        { value: 'draft', label: 'Draft' },
        { value: 'archived', label: 'Archived' },
      ] },
      { name: 'is_featured', label: 'Feature this testimonial', type: 'checkbox' },
      { name: 'sort_order', label: 'Position', type: 'number' },
    ],
    columns: [
      { name: 'photo_url', label: 'Photo', kind: 'image' },
      { name: 'name', label: 'Name' },
      { name: 'role', label: 'Role' },
      { name: 'status', label: 'Status', kind: 'badge' },
      { name: 'is_featured', label: 'Featured', kind: 'bool' },
    ],
  },

  faqs: {
    key: 'faqs',
    table: 'faqs',
    label: 'FAQ',
    plural: 'FAQs',
    description: 'Questions and answers shown on the website.',
    capability: 'community.manage',
    titleField: 'question',
    orderField: 'sort_order',
    revalidate: ['/contact', '/'],
    searchFields: ['question', 'answer', 'category'],
    fields: [
      { name: 'question', label: 'Question', type: 'text', required: true, maxLength: 220 },
      { name: 'answer', label: 'Answer', type: 'textarea', rows: 4, required: true, maxLength: 3000 },
      { name: 'category', label: 'Category', type: 'text', maxLength: 80, placeholder: 'General' },
      { name: 'sort_order', label: 'Position', type: 'number' },
      { name: 'is_published', label: 'Show on the website', type: 'checkbox' },
    ],
    columns: [
      { name: 'question', label: 'Question' },
      { name: 'category', label: 'Category' },
      { name: 'is_published', label: 'Published', kind: 'bool' },
      { name: 'sort_order', label: 'Order', kind: 'number' },
    ],
  },

  albums: {
    key: 'albums',
    table: 'media_albums',
    label: 'Album',
    plural: 'Albums',
    description: 'Group photographs into albums.',
    capability: 'media.manage',
    titleField: 'name',
    slugFrom: 'name',
    orderField: 'sort_order',
    revalidate: ['/gallery'],
    searchFields: ['name', 'description'],
    fields: [
      { name: 'name', label: 'Album name', type: 'text', required: true, maxLength: 120 },
      { name: 'slug', label: 'Slug', type: 'text', maxLength: 120, help: 'Leave blank to generate from the name.' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3, maxLength: 500 },
      { name: 'cover_url', label: 'Cover photograph', type: 'image', folder: 'media' },
      { name: 'sort_order', label: 'Position', type: 'number' },
    ],
    columns: [
      { name: 'cover_url', label: 'Cover', kind: 'image' },
      { name: 'name', label: 'Album' },
      { name: 'sort_order', label: 'Order', kind: 'number' },
    ],
  },

  media: {
    key: 'media',
    table: 'media_assets',
    label: 'Photograph',
    plural: 'Media Library',
    description: 'Photographs stored in the library storage bucket.',
    capability: 'media.manage',
    titleField: 'title',
    statusField: 'status',
    statusOptions: PUBLISHED,
    featuredField: 'is_featured',
    orderField: 'sort_order',
    revalidate: ['/', '/gallery', '/stories', '/about', '/history', '/programmes', '/news'],
    searchFields: ['title', 'caption', 'alt_text'],
    fields: [
      { name: 'url', label: 'Photograph', type: 'image', required: true, folder: 'media', pathName: 'storage_path' },
      { name: 'title', label: 'Title', type: 'text', required: true, maxLength: 160 },
      { name: 'caption', label: 'Caption', type: 'textarea', rows: 2, maxLength: 400 },
      { name: 'alt_text', label: 'Alt text', type: 'text', maxLength: 300, help: 'Describes the photograph for screen readers.' },
      { name: 'album_id', label: 'Album', type: 'select', optionsFrom: 'albums' },
      { name: 'category', label: 'Category', type: 'select', options: MEDIA_CATEGORIES },
      { name: 'section', label: 'Website section', type: 'select', options: MEDIA_SECTIONS },
      { name: 'story_id', label: 'Linked story', type: 'select', optionsFrom: 'stories' },
      { name: 'status', label: 'Status', type: 'select', options: PUBLISHED },
      { name: 'is_featured', label: 'Feature this photograph', type: 'checkbox' },
      { name: 'show_in_slideshow', label: 'Use in homepage slideshow', type: 'checkbox' },
      { name: 'slide_order', label: 'Slideshow position', type: 'number' },
      { name: 'sort_order', label: 'Gallery position', type: 'number' },
    ],
    columns: [
      { name: 'url', label: 'Photo', kind: 'image' },
      { name: 'title', label: 'Title' },
      { name: 'category', label: 'Category', kind: 'badge' },
      { name: 'section', label: 'Section', kind: 'badge' },
      { name: 'is_featured', label: 'Featured', kind: 'bool' },
      { name: 'show_in_slideshow', label: 'Slideshow', kind: 'bool' },
    ],
  },

  documents: {
    key: 'documents',
    table: 'documents',
    label: 'Document',
    plural: 'Documents',
    description: 'PDF documents and educational resources.',
    capability: 'documents.manage',
    titleField: 'title',
    orderField: 'sort_order',
    revalidate: ['/resources', '/library'],
    searchFields: ['title', 'description', 'category'],
    fields: [
      { name: 'title', label: 'Document title', type: 'text', required: true, maxLength: 160 },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3, maxLength: 600 },
      { name: 'category', label: 'Category', type: 'text', maxLength: 80, placeholder: 'Educational resources' },
      { name: 'file_url', label: 'Document file', type: 'file', required: true, folder: 'documents', pathName: 'storage_path', accept: '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx' },
      { name: 'is_public', label: 'Visible to the public', type: 'checkbox' },
      { name: 'sort_order', label: 'Position', type: 'number' },
    ],
    columns: [
      { name: 'title', label: 'Document' },
      { name: 'category', label: 'Category' },
      { name: 'is_public', label: 'Public', kind: 'bool' },
      { name: 'sort_order', label: 'Order', kind: 'number' },
    ],
  },

  'story-categories': {
    key: 'story-categories',
    table: 'story_categories',
    label: 'Story category',
    plural: 'Story Categories',
    description: 'Categories for Our Stories, mapped to the existing relationship types.',
    capability: 'stories.edit',
    titleField: 'name',
    slugFrom: 'name',
    orderField: 'sort_order',
    revalidate: ['/', '/stories', '/admin/stories'],
    searchFields: ['name', 'description'],
    fields: [
      { name: 'name', label: 'Category name', type: 'text', required: true, maxLength: 100 },
      { name: 'slug', label: 'Slug', type: 'text', maxLength: 100, help: 'Leave blank to generate from the name.' },
      { name: 'relationship_key', label: 'Relationship type', type: 'select', options: RELATIONSHIP_OPTIONS, help: 'How contributors in this category relate to the library.' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 2, maxLength: 300 },
      { name: 'sort_order', label: 'Position', type: 'number' },
      { name: 'is_active', label: 'Active', type: 'checkbox' },
    ],
    columns: [
      { name: 'name', label: 'Category' },
      { name: 'relationship_key', label: 'Relationship', kind: 'badge' },
      { name: 'sort_order', label: 'Order', kind: 'number' },
      { name: 'is_active', label: 'Active', kind: 'bool' },
    ],
  },

  enquiries: {
    key: 'enquiries',
    table: 'enquiries',
    label: 'Enquiry',
    plural: 'Contact Enquiries',
    description: 'Messages sent through the public contact form.',
    capability: 'engagement.manage',
    titleField: 'name',
    allowCreate: false,
    statusField: 'status',
    statusOptions: ENQUIRY_STATUSES,
    revalidate: ['/admin/enquiries', '/admin'],
    searchFields: ['name', 'email', 'message'],
    fields: [
      { name: 'category', label: 'Category', type: 'select', options: ENQUIRY_CATEGORIES },
      { name: 'status', label: 'Status', type: 'select', options: ENQUIRY_STATUSES },
      { name: 'admin_notes', label: 'Internal notes', type: 'textarea', rows: 3, maxLength: 2000 },
      { name: 'follow_up_action', label: 'Follow-up action', type: 'text', maxLength: 300 },
      { name: 'follow_up_at', label: 'Follow-up date', type: 'datetime' },
    ],
    columns: [],
  },
}

export function getEntity(key: string): EntityDef | null {
  return ENTITIES[key] ?? null
}

export const ENTITY_KEYS = Object.keys(ENTITIES)
