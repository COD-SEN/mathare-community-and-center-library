export const STAFF_ROLES = [
  'super_admin',
  'admin',
  'editor',
  'contributor',
  'reviewer',
  'gallery_manager',
] as const

export type StaffRole = (typeof STAFF_ROLES)[number]

export const ROLE_LABELS: Record<StaffRole, string> = {
  super_admin: 'Super Administrator',
  admin: 'Administrator',
  editor: 'Editor',
  contributor: 'Contributor',
  reviewer: 'Reviewer',
  gallery_manager: 'Gallery Manager',
}

export function isStaffRole(value: unknown): value is StaffRole {
  return typeof value === 'string' && (STAFF_ROLES as readonly string[]).includes(value)
}

export const CAPABILITIES = [
  { key: 'dashboard.view', label: 'Access the dashboard', group: 'Dashboard' },
  { key: 'stories.view', label: 'View stories', group: 'Stories' },
  { key: 'stories.edit', label: 'Create and edit stories', group: 'Stories' },
  { key: 'stories.publish', label: 'Publish, archive and feature stories', group: 'Stories' },
  { key: 'stories.delete', label: 'Delete stories', group: 'Stories' },
  { key: 'submissions.view', label: 'View story submissions', group: 'Submissions' },
  { key: 'submissions.review', label: 'Approve, reject and request information', group: 'Submissions' },
  { key: 'media.view', label: 'View the media library', group: 'Media' },
  { key: 'media.manage', label: 'Upload and edit photographs and albums', group: 'Media' },
  { key: 'media.delete', label: 'Delete photographs', group: 'Media' },
  { key: 'documents.manage', label: 'Manage documents and resources', group: 'Media' },
  { key: 'homepage.manage', label: 'Manage homepage content', group: 'Website' },
  { key: 'content.manage', label: 'Manage About, History and Programmes', group: 'Website' },
  { key: 'community.manage', label: 'Manage events, announcements, testimonials and FAQs', group: 'Website' },
  { key: 'engagement.view', label: 'Read contact enquiries', group: 'Engagement' },
  { key: 'engagement.manage', label: 'Manage enquiries and Get Involved content', group: 'Engagement' },
  { key: 'appearance.manage', label: 'Manage appearance and navigation', group: 'Website' },
  { key: 'seo.manage', label: 'Manage SEO metadata', group: 'Website' },
  { key: 'analytics.view', label: 'View website analytics', group: 'Insights' },
  { key: 'notifications.view', label: 'View notifications', group: 'Administration' },
  { key: 'logs.view', label: 'View activity and login logs', group: 'Administration' },
  { key: 'accounts.manage', label: 'Create and manage administrator accounts', group: 'Administration' },
  { key: 'roles.manage', label: 'Change role permissions', group: 'Administration' },
  { key: 'backups.manage', label: 'Create, export and restore backups', group: 'Administration' },
  { key: 'settings.manage', label: 'Manage library settings', group: 'Administration' },
] as const

export type Capability = (typeof CAPABILITIES)[number]['key']

const ALL_CAPABILITIES = CAPABILITIES.map((capability) => capability.key)

export const DEFAULT_ROLE_CAPABILITIES: Record<StaffRole, Capability[]> = {
  super_admin: ALL_CAPABILITIES,
  admin: ALL_CAPABILITIES.filter((key) => key !== 'roles.manage' && key !== 'backups.manage'),
  editor: [
    'dashboard.view',
    'stories.view',
    'stories.edit',
    'stories.publish',
    'submissions.view',
    'submissions.review',
    'media.view',
    'media.manage',
    'documents.manage',
    'homepage.manage',
    'content.manage',
    'community.manage',
    'engagement.view',
    'seo.manage',
    'analytics.view',
    'notifications.view',
  ],
  contributor: [
    'dashboard.view',
    'stories.view',
    'stories.edit',
    'media.view',
    'media.manage',
    'notifications.view',
  ],
  reviewer: [
    'dashboard.view',
    'stories.view',
    'submissions.view',
    'submissions.review',
    'media.view',
    'community.manage',
    'engagement.view',
    'notifications.view',
  ],
  gallery_manager: [
    'dashboard.view',
    'media.view',
    'media.manage',
    'media.delete',
    'documents.manage',
    'homepage.manage',
    'notifications.view',
  ],
}

export type RoleOverrides = Partial<Record<StaffRole, string[]>>

/** Applies saved permission overrides on top of the role defaults. */
export function resolveCapabilities(role: StaffRole, overrides?: RoleOverrides | null): Capability[] {
  const override = overrides?.[role]
  const source = Array.isArray(override) ? override : DEFAULT_ROLE_CAPABILITIES[role]
  return ALL_CAPABILITIES.filter((capability) => source.includes(capability))
}

export function capabilityLabel(key: string) {
  return CAPABILITIES.find((capability) => capability.key === key)?.label ?? key
}
