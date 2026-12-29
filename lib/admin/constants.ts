export const DOCUMENTS_BUCKET = 'library-documents'

export const DOCUMENT_ACCEPT =
  '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx'

export const BACKUP_TABLES = [
  'site_content',
  'programmes',
  'history_milestones',
  'media_albums',
  'media_assets',
  'story_categories',
  'events',
  'announcements',
  'testimonials',
  'faqs',
  'documents',
] as const

export const RESTORE_SAFE_TABLES = new Set([
  'programmes',
  'history_milestones',
  'events',
  'announcements',
  'testimonials',
  'faqs',
  'documents',
])
