import type { Capability } from './roles'
import type { FieldDef } from './fields'

export type ContentDef = {
  key: string
  label: string
  description?: string
  capability: Capability
  fields: FieldDef[]
  revalidate: string[]
}

export const CONTENT_DEFS: Record<string, ContentDef> = {
  'homepage.hero': {
    key: 'homepage.hero',
    label: 'Hero and statistics',
    description: 'The main heading, introduction, buttons, slideshow and approved statistics on the homepage.',
    capability: 'homepage.manage',
    revalidate: ['/', '/admin/homepage/hero-slideshow'],
    fields: [
      { name: 'eyebrow', label: 'Eyebrow label', type: 'text', maxLength: 120 },
      { name: 'title', label: 'Hero heading', type: 'text', required: true, maxLength: 140 },
      { name: 'highlight', label: 'Highlighted word or phrase', type: 'text', maxLength: 60, help: 'A word or phrase from the heading to accent in the brand colour.' },
      { name: 'description', label: 'Hero description', type: 'textarea', rows: 3, maxLength: 600 },
      { name: 'primary_label', label: 'Primary button label', type: 'text', maxLength: 60, width: 'half' },
      { name: 'primary_href', label: 'Primary button link', type: 'text', maxLength: 200, width: 'half' },
      { name: 'secondary_label', label: 'Secondary button label', type: 'text', maxLength: 60, width: 'half' },
      { name: 'secondary_href', label: 'Secondary button link', type: 'text', maxLength: 200, width: 'half' },
      { name: 'stats', label: 'Approved statistics', type: 'pairs', pairKeys: ['value', 'label'], help: 'One per line: value | label. Only list figures the library can verify.' },
      { name: 'stats_note', label: 'Statistics note', type: 'text', maxLength: 200 },
    ],
  },

  'homepage.highlights': {
    key: 'homepage.highlights',
    label: 'Highlights',
    description: 'The "Who we are", "Our Library" and impact sections of the homepage.',
    capability: 'homepage.manage',
    revalidate: ['/'],
    fields: [
      { name: 'who_eyebrow', label: '"Who we are" eyebrow', type: 'text', maxLength: 80 },
      { name: 'who_heading', label: '"Who we are" heading', type: 'text', maxLength: 160 },
      { name: 'who_body', label: '"Who we are" text', type: 'textarea', rows: 3, maxLength: 600 },
      { name: 'library_eyebrow', label: '"Our Library" eyebrow', type: 'text', maxLength: 80 },
      { name: 'library_heading', label: '"Our Library" heading', type: 'text', maxLength: 160 },
      { name: 'library_body', label: '"Our Library" text', type: 'textarea', rows: 3, maxLength: 600 },
      { name: 'library_offers', label: 'What the library offers', type: 'lines', help: 'One item per line.' },
      { name: 'impact_heading', label: 'Impact heading', type: 'text', maxLength: 160 },
      { name: 'impact_body', label: 'Impact text', type: 'textarea', rows: 3, maxLength: 600 },
    ],
  },

  'about.page': {
    key: 'about.page',
    label: 'About Us',
    description: 'Introduction, mission, vision, objectives, values, founder and Hope and Dignity Kenya information.',
    capability: 'content.manage',
    revalidate: ['/about', '/'],
    fields: [
      { name: 'hero_title', label: 'Page heading', type: 'text', maxLength: 160 },
      { name: 'hero_lede', label: 'Page introduction', type: 'textarea', rows: 2, maxLength: 400 },
      { name: 'intro_heading', label: 'Introduction heading', type: 'text', maxLength: 160 },
      { name: 'intro_paragraphs', label: 'Introduction paragraphs', type: 'lines', help: 'One paragraph per line.' },
      { name: 'mission', label: 'Mission', type: 'textarea', rows: 2 },
      { name: 'vision', label: 'Vision', type: 'textarea', rows: 2 },
      { name: 'objectives', label: 'Objectives', type: 'lines', help: 'One objective per line.' },
      { name: 'values_heading', label: 'Values heading', type: 'text', maxLength: 160 },
      { name: 'values', label: 'Core values', type: 'pairs', pairKeys: ['title', 'text'], help: 'One per line: title | description.' },
      { name: 'story_photo', label: 'Introduction photograph', type: 'image', folder: 'pages' },
      { name: 'story_photo_alt', label: 'Photograph description', type: 'text', maxLength: 300 },
      { name: 'story_photo_caption', label: 'Photograph caption', type: 'text', maxLength: 300 },
      { name: 'founder_name', label: 'Founder name', type: 'text', maxLength: 120 },
      { name: 'founder_bio', label: 'Founder biography', type: 'textarea', rows: 3 },
      { name: 'founder_photo', label: 'Founder photograph', type: 'image', folder: 'pages' },
      { name: 'founder_message', label: "Founder's message", type: 'textarea', rows: 3, help: 'Leave blank to keep the placeholder message.' },
      { name: 'operator_name', label: 'Operating organisation', type: 'text', maxLength: 120 },
      { name: 'operator_description', label: 'Hope and Dignity Kenya information', type: 'textarea', rows: 3 },
    ],
  },

  'history.page': {
    key: 'history.page',
    label: 'History page introduction',
    description: 'Heading and introduction for the Our History page.',
    capability: 'content.manage',
    revalidate: ['/history'],
    fields: [
      { name: 'hero_lede', label: 'Page introduction', type: 'textarea', rows: 2, maxLength: 400, help: 'Leave blank to keep the existing introduction.' },
    ],
  },

  'get_involved.volunteering': {
    key: 'get_involved.volunteering',
    label: 'Volunteering',
    capability: 'engagement.manage',
    revalidate: ['/get-involved'],
    fields: [
      { name: 'heading', label: 'Heading', type: 'text', maxLength: 160 },
      { name: 'summary', label: 'Summary', type: 'textarea', rows: 3 },
      { name: 'details', label: 'How to get involved', type: 'lines', help: 'One instruction per line.' },
      { name: 'contact_email', label: 'Contact email', type: 'email' },
      { name: 'contact_phone', label: 'Contact phone', type: 'tel' },
      { name: 'image_url', label: 'Photograph', type: 'image', folder: 'pages' },
    ],
  },

  'get_involved.donations': {
    key: 'get_involved.donations',
    label: 'Donations',
    capability: 'engagement.manage',
    revalidate: ['/get-involved'],
    fields: [
      { name: 'heading', label: 'Heading', type: 'text', maxLength: 160 },
      { name: 'summary', label: 'Summary', type: 'textarea', rows: 3 },
      { name: 'details', label: 'What is needed', type: 'lines', help: 'One item per line.' },
      { name: 'contact_email', label: 'Contact email', type: 'email' },
      { name: 'contact_phone', label: 'Contact phone', type: 'tel' },
      { name: 'image_url', label: 'Photograph', type: 'image', folder: 'pages' },
    ],
  },

  'get_involved.partnerships': {
    key: 'get_involved.partnerships',
    label: 'Partnerships',
    capability: 'engagement.manage',
    revalidate: ['/get-involved'],
    fields: [
      { name: 'heading', label: 'Heading', type: 'text', maxLength: 160 },
      { name: 'summary', label: 'Summary', type: 'textarea', rows: 3 },
      { name: 'details', label: 'Ways to partner', type: 'lines', help: 'One item per line.' },
      { name: 'contact_email', label: 'Contact email', type: 'email' },
      { name: 'contact_phone', label: 'Contact phone', type: 'tel' },
      { name: 'image_url', label: 'Photograph', type: 'image', folder: 'pages' },
    ],
  },

  'get_involved.mentorship': {
    key: 'get_involved.mentorship',
    label: 'Mentorship',
    capability: 'engagement.manage',
    revalidate: ['/get-involved'],
    fields: [
      { name: 'heading', label: 'Heading', type: 'text', maxLength: 160 },
      { name: 'summary', label: 'Summary', type: 'textarea', rows: 3 },
      { name: 'details', label: 'How mentoring helps', type: 'lines', help: 'One item per line.' },
      { name: 'contact_email', label: 'Contact email', type: 'email' },
      { name: 'contact_phone', label: 'Contact phone', type: 'tel' },
      { name: 'image_url', label: 'Photograph', type: 'image', folder: 'pages' },
    ],
  },

  'get_involved.community': {
    key: 'get_involved.community',
    label: 'Community support',
    capability: 'engagement.manage',
    revalidate: ['/get-involved'],
    fields: [
      { name: 'heading', label: 'Heading', type: 'text', maxLength: 160 },
      { name: 'summary', label: 'Summary', type: 'textarea', rows: 3 },
      { name: 'details', label: 'Ways to support the community', type: 'lines', help: 'One item per line.' },
      { name: 'contact_email', label: 'Contact email', type: 'email' },
      { name: 'contact_phone', label: 'Contact phone', type: 'tel' },
      { name: 'image_url', label: 'Photograph', type: 'image', folder: 'pages' },
    ],
  },

  'appearance.theme': {
    key: 'appearance.theme',
    label: 'Themes',
    description: 'Choose the default green or red palette and the approved brand colours.',
    capability: 'appearance.manage',
    revalidate: ['/'],
    fields: [
      { name: 'default_theme', label: 'Default theme', type: 'select', options: [
        { value: 'green', label: 'Green' },
        { value: 'red', label: 'Red' },
      ] },
      { name: 'allow_switch', label: 'Let visitors switch between green and red', type: 'checkbox' },
      { name: 'brand_primary', label: 'Green brand colour', type: 'text', maxLength: 20, placeholder: '#145a42' },
      { name: 'brand_mid', label: 'Green mid-tone', type: 'text', maxLength: 20, placeholder: '#287a59' },
      { name: 'brand_deep', label: 'Green deep tone', type: 'text', maxLength: 20, placeholder: '#103f30' },
      { name: 'accent', label: 'Accent colour', type: 'text', maxLength: 20, placeholder: '#e07a5f' },
    ],
  },

  'appearance.branding': {
    key: 'appearance.branding',
    label: 'Branding',
    description: 'Organisation details, footer information and branding text.',
    capability: 'appearance.manage',
    revalidate: ['/'],
    fields: [
      { name: 'library_name', label: 'Library name', type: 'text', maxLength: 120 },
      { name: 'short_name', label: 'Short name', type: 'text', maxLength: 60 },
      { name: 'logo_mark', label: 'Logo monogram', type: 'text', maxLength: 4, width: 'half' },
      { name: 'motto', label: 'Motto', type: 'text', maxLength: 120, width: 'half' },
      { name: 'footer_about', label: 'Footer introduction', type: 'textarea', rows: 2, maxLength: 300 },
      { name: 'contact_email', label: 'Contact email', type: 'email' },
      { name: 'contact_phone', label: 'Contact phone', type: 'tel' },
      { name: 'address', label: 'Address', type: 'textarea', rows: 2 },
      { name: 'hours', label: 'Opening hours', type: 'text', maxLength: 120 },
    ],
  },

  'appearance.navigation': {
    key: 'appearance.navigation',
    label: 'Navigation',
    description: 'Primary navigation labels and footer link groups. Leave a field blank to use the default links.',
    capability: 'appearance.manage',
    revalidate: ['/'],
    fields: [
      { name: 'primary_nav', label: 'Primary navigation', type: 'pairs', pairKeys: ['label', 'href'], help: 'One per line: Label | /path' },
      { name: 'footer_explore_heading', label: 'Footer group 1 heading', type: 'text', maxLength: 40, width: 'half' },
      { name: 'footer_explore', label: 'Footer group 1 links', type: 'pairs', pairKeys: ['label', 'href'], help: 'One per line: Label | /path' },
      { name: 'footer_take_heading', label: 'Footer group 2 heading', type: 'text', maxLength: 40, width: 'half' },
      { name: 'footer_take', label: 'Footer group 2 links', type: 'pairs', pairKeys: ['label', 'href'] },
      { name: 'footer_support_heading', label: 'Footer group 3 heading', type: 'text', maxLength: 40, width: 'half' },
      { name: 'footer_support', label: 'Footer group 3 links', type: 'pairs', pairKeys: ['label', 'href'] },
    ],
  },

  'seo.metadata': {
    key: 'seo.metadata',
    label: 'Page metadata',
    description: 'Titles and meta descriptions for the main website pages. Leave blank to keep the defaults.',
    capability: 'seo.manage',
    revalidate: ['/', '/about', '/history', '/programmes', '/stories', '/gallery', '/contact', '/get-involved', '/news'],
    fields: [
      { name: 'home_title', label: 'Home title', type: 'text', maxLength: 70 },
      { name: 'home_description', label: 'Home meta description', type: 'textarea', rows: 2, maxLength: 200 },
      { name: 'about_title', label: 'About Us title', type: 'text', maxLength: 70 },
      { name: 'about_description', label: 'About Us description', type: 'textarea', rows: 2, maxLength: 200 },
      { name: 'history_title', label: 'Our History title', type: 'text', maxLength: 70 },
      { name: 'history_description', label: 'Our History description', type: 'textarea', rows: 2, maxLength: 200 },
      { name: 'programmes_title', label: 'Programmes title', type: 'text', maxLength: 70 },
      { name: 'programmes_description', label: 'Programmes description', type: 'textarea', rows: 2, maxLength: 200 },
      { name: 'stories_title', label: 'Our Stories title', type: 'text', maxLength: 70 },
      { name: 'stories_description', label: 'Our Stories description', type: 'textarea', rows: 2, maxLength: 200 },
      { name: 'gallery_title', label: 'Gallery title', type: 'text', maxLength: 70 },
      { name: 'gallery_description', label: 'Gallery description', type: 'textarea', rows: 2, maxLength: 200 },
      { name: 'contact_title', label: 'Contact title', type: 'text', maxLength: 70 },
      { name: 'contact_description', label: 'Contact description', type: 'textarea', rows: 2, maxLength: 200 },
      { name: 'get_involved_title', label: 'Get Involved title', type: 'text', maxLength: 70 },
      { name: 'get_involved_description', label: 'Get Involved description', type: 'textarea', rows: 2, maxLength: 200 },
      { name: 'news_title', label: 'News title', type: 'text', maxLength: 70 },
      { name: 'news_description', label: 'News description', type: 'textarea', rows: 2, maxLength: 200 },
      { name: 'noindex', label: 'Ask search engines not to index the site', type: 'checkbox' },
    ],
  },

  'seo.social': {
    key: 'seo.social',
    label: 'Social sharing',
    description: 'Open Graph title, description and sharing image.',
    capability: 'seo.manage',
    revalidate: ['/'],
    fields: [
      { name: 'og_title', label: 'Social title', type: 'text', maxLength: 70 },
      { name: 'og_description', label: 'Social description', type: 'textarea', rows: 2, maxLength: 200 },
      { name: 'og_image', label: 'Sharing image', type: 'image', folder: 'seo', help: 'Recommended 1200 × 630 pixels.' },
      { name: 'og_image_alt', label: 'Sharing image description', type: 'text', maxLength: 200 },
      { name: 'twitter_card', label: 'Card style', type: 'select', options: [
        { value: 'summary_large_image', label: 'Large image' },
        { value: 'summary', label: 'Summary' },
      ] },
    ],
  },

  'site.settings': {
    key: 'site.settings',
    label: 'Library settings',
    description: 'Contact details used by the contact form and enquiry notifications.',
    capability: 'settings.manage',
    revalidate: ['/contact'],
    fields: [
      { name: 'contact_email', label: 'Public contact email', type: 'email' },
      { name: 'contact_phone', label: 'Public contact phone', type: 'tel' },
      { name: 'opening_hours', label: 'Opening hours', type: 'text', maxLength: 160 },
      { name: 'address', label: 'Address', type: 'textarea', rows: 2 },
      { name: 'tracking_enabled', label: 'Collect privacy-friendly page view counts', type: 'checkbox' },
    ],
  },
}

export function getContentDef(key: string): ContentDef | null {
  return CONTENT_DEFS[key] ?? null
}
