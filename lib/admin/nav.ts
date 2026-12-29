import type { Capability } from './roles'

export type NavItem = {
  href: string
  label: string
  capability?: Capability
  exact?: boolean
}

export type NavGroup = {
  label: string
  items: NavItem[]
}

export const ADMIN_NAV: NavGroup[] = [
  {
    label: 'Dashboard',
    items: [
      { href: '/admin', label: 'Overview', capability: 'dashboard.view', exact: true },
      { href: '/admin/activity', label: 'Activity', capability: 'logs.view' },
    ],
  },
  {
    label: 'Stories',
    items: [
      { href: '/admin/stories', label: 'All Stories', capability: 'stories.view', exact: true },
      { href: '/admin/stories/new', label: 'Add Story', capability: 'stories.edit' },
      { href: '/admin/submissions', label: 'Submissions', capability: 'submissions.view' },
      { href: '/admin/stories/categories', label: 'Categories', capability: 'stories.edit' },
    ],
  },
  {
    label: 'Media Library',
    items: [
      { href: '/admin/media', label: 'All Photos', capability: 'media.view', exact: true },
      { href: '/admin/media/albums', label: 'Albums', capability: 'media.view' },
      { href: '/admin/media/upload', label: 'Upload Photos', capability: 'media.manage' },
      { href: '/admin/media/documents', label: 'Documents', capability: 'documents.manage' },
    ],
  },
  {
    label: 'Homepage',
    items: [
      { href: '/admin/homepage/hero-slideshow', label: 'Hero Slideshow', capability: 'homepage.manage' },
      { href: '/admin/homepage/highlights', label: 'Highlights', capability: 'homepage.manage' },
      { href: '/admin/homepage/featured', label: 'Featured Content', capability: 'homepage.manage' },
    ],
  },
  {
    label: 'Website Content',
    items: [
      { href: '/admin/content/about', label: 'About Us', capability: 'content.manage' },
      { href: '/admin/content/history', label: 'Our History', capability: 'content.manage' },
      { href: '/admin/content/programmes', label: 'Programmes', capability: 'content.manage' },
    ],
  },
  {
    label: 'Community',
    items: [
      { href: '/admin/community/events', label: 'Events', capability: 'community.manage' },
      { href: '/admin/community/announcements', label: 'Announcements', capability: 'community.manage' },
      { href: '/admin/community/testimonials', label: 'Testimonials', capability: 'community.manage' },
      { href: '/admin/community/faqs', label: 'FAQs', capability: 'community.manage' },
    ],
  },
  {
    label: 'Engagement',
    items: [
      { href: '/admin/engagement/enquiries', label: 'Contact Enquiries', capability: 'engagement.view' },
      { href: '/admin/engagement/volunteering', label: 'Volunteering', capability: 'engagement.manage' },
      { href: '/admin/engagement/donations', label: 'Donations', capability: 'engagement.manage' },
      { href: '/admin/engagement/partnerships', label: 'Partnerships', capability: 'engagement.manage' },
    ],
  },
  {
    label: 'Appearance',
    items: [
      { href: '/admin/appearance/themes', label: 'Themes', capability: 'appearance.manage' },
      { href: '/admin/appearance/branding', label: 'Branding', capability: 'appearance.manage' },
      { href: '/admin/appearance/navigation', label: 'Navigation', capability: 'appearance.manage' },
    ],
  },
  {
    label: 'SEO',
    items: [
      { href: '/admin/seo/metadata', label: 'Page Metadata', capability: 'seo.manage' },
      { href: '/admin/seo/social', label: 'Social Sharing', capability: 'seo.manage' },
    ],
  },
  {
    label: 'Analytics',
    items: [
      { href: '/admin/analytics/visitors', label: 'Website Visitors', capability: 'analytics.view' },
      { href: '/admin/analytics/popular', label: 'Popular Pages', capability: 'analytics.view' },
      { href: '/admin/analytics/reports', label: 'Reports', capability: 'analytics.view' },
    ],
  },
  {
    label: 'Administration',
    items: [
      { href: '/admin/administration/accounts', label: 'Admin Accounts', capability: 'accounts.manage' },
      { href: '/admin/administration/roles', label: 'Roles and Permissions', capability: 'roles.manage' },
      { href: '/admin/administration/notifications', label: 'Notifications', capability: 'notifications.view' },
      { href: '/admin/administration/activity-logs', label: 'Activity Logs', capability: 'logs.view' },
      { href: '/admin/administration/backups', label: 'Backups', capability: 'backups.manage' },
      { href: '/admin/administration/settings', label: 'Settings', capability: 'settings.manage' },
      { href: '/admin/change-password', label: 'Change Password' },
    ],
  },
]

export function visibleNav(capabilities: Capability[]): NavGroup[] {
  return ADMIN_NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.capability || capabilities.includes(item.capability)),
  })).filter((group) => group.items.length > 0)
}

export function firstAllowedPath(capabilities: Capability[]): string {
  for (const group of visibleNav(capabilities)) {
    for (const item of group.items) return item.href
  }
  return '/admin/change-password'
}
