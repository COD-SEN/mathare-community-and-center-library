import { site, verifiedStats } from '@/lib/site'

export type HomepageHero = {
  eyebrow: string
  title: string
  highlight: string
  description: string
  primary_label: string
  primary_href: string
  secondary_label: string
  secondary_href: string
  stats: { value: string; label: string }[]
  stats_note: string
}

export type HomepageHighlights = {
  who_eyebrow: string
  who_heading: string
  who_body: string
  library_eyebrow: string
  library_heading: string
  library_body: string
  library_offers: string[]
  impact_heading: string
  impact_body: string
}

export type AboutContent = {
  hero_title: string
  hero_lede: string
  intro_heading: string
  intro_paragraphs: string[]
  mission: string
  vision: string
  objectives: string[]
  values_heading: string
  values: { title: string; text: string }[]
  story_photo: string
  story_photo_alt: string
  story_photo_caption: string
  founder_name: string
  founder_bio: string
  founder_photo: string
  founder_message: string
  operator_name: string
  operator_description: string
}

export type GetInvolvedArea = {
  heading: string
  summary: string
  details: string[]
  contact_email: string
  contact_phone: string
  image_url: string
}

export type ThemeContent = {
  default_theme: 'green' | 'red'
  allow_switch: boolean
  brand_primary: string
  brand_mid: string
  brand_deep: string
  accent: string
}

export type BrandingContent = {
  library_name: string
  short_name: string
  logo_mark: string
  motto: string
  footer_about: string
  contact_email: string
  contact_phone: string
  address: string
  hours: string
}

export type NavLink = { label: string; href: string }

export type NavigationContent = {
  primary_nav: NavLink[]
  footer_explore_heading: string
  footer_explore: NavLink[]
  footer_take_heading: string
  footer_take: NavLink[]
  footer_support_heading: string
  footer_support: NavLink[]
}

export type SeoContent = Record<string, string | boolean>

export type SiteSettings = {
  contact_email: string
  contact_phone: string
  opening_hours: string
  address: string
  tracking_enabled: boolean
}

export const DEFAULT_CONTENT: Record<string, Record<string, unknown>> = {
  'homepage.hero': {
    eyebrow: 'Mathare, Nairobi · Since 2018',
    title: 'A place to read, learn and rise.',
    highlight: 'rise',
    description:
      'Mathare Community Centre Library is a community library in Mathare, Nairobi, operated by Hope and Dignity Kenya. Since 2018 we have served pupils and students with books, digital skills, chess and mentorship.',
    primary_label: 'Explore our programmes',
    primary_href: '/programmes',
    secondary_label: 'Plan your visit',
    secondary_href: '/contact',
    stats: verifiedStats.map((stat) => ({ value: stat.value, label: stat.label })),
    stats_note: 'Figures supplied by Mathare Community Centre Library.',
  } satisfies HomepageHero,
  'homepage.highlights': {
    who_eyebrow: 'Who we are',
    who_heading: 'A community space where potential finds a path.',
    who_body:
      'Mathare Community Centre Library brings people together through reading, learning, technology, creativity and mentorship. We believe every learner deserves access to knowledge and the encouragement to imagine a brighter future.',
    library_eyebrow: 'Our Library',
    library_heading: 'A reading room at the heart of Mathare.',
    library_body:
      'Open six days a week, the library offers a welcoming space for pupils, students and neighbours to read, learn and grow together.',
    library_offers: [
      'A welcoming reading space and book collection',
      'Literacy support through Read to Rise',
      'Digital skills sessions through Tech for Tomorrow',
      'Chess and strategic thinking through Mind Masters',
      'Leadership and mentorship through The Next Generation',
    ],
    impact_heading: 'Measured in learners and visits.',
    impact_body:
      'Behind every figure is a pupil, a student or a neighbour who found a place to read, learn and belong. These are the numbers the library can verify today.',
  } satisfies HomepageHighlights,
  'about.page': {
    hero_title: 'A library built with and for Mathare.',
    hero_lede:
      'Mathare Community Centre Library has been a constant on the education landscape of Mathare since 2018 — a place to read, learn and belong.',
    intro_heading: 'Knowledge. Opportunity. Transformation.',
    intro_paragraphs: [
      'Mathare Community Centre Library was founded in 2018 by John Wesonga Mang’eni and is operated by Hope and Dignity Kenya.',
      'The library brings people together through reading, learning, technology, creativity and mentorship. It is a place where pupils and students find books, guidance and the encouragement to imagine a brighter future.',
      'Today the library serves 200+ pupils and students and welcomes 790+ library visits every month, with programmes that run from literacy support to digital skills, chess and mentorship.',
    ],
    mission: '',
    vision: '',
    objectives: [],
    values_heading: 'Four values behind every programme.',
    values: [
      { title: 'Education', text: 'Access to knowledge' },
      { title: 'Technology', text: 'Digital empowerment' },
      { title: 'Community', text: 'Collective development' },
      { title: 'Excellence', text: 'Unlocking potential' },
    ],
    story_photo: '/images/library/pupils-in-classroom.jpg',
    story_photo_alt: 'Pupils at work at their desks during a class session.',
    story_photo_caption: 'A class session at the library.',
    founder_name: site.founder,
    founder_bio:
      'John Wesonga Mang’eni founded Mathare Community Centre Library in 2018 to open the doors of learning to young people in Mathare. He is pictured outside the library building.',
    founder_photo: '/images/founder-john-wesonga.jpg',
    founder_message: '',
    operator_name: 'Hope and Dignity Kenya',
    operator_description:
      'Mathare Community Centre Library is operated by Hope and Dignity Kenya, the organisation responsible for running the library and its programmes.',
  } satisfies AboutContent,
  'history.page': {
    hero_lede: '',
  },
  'get_involved.volunteering': {
    heading: '',
    summary: '',
    details: [],
    contact_email: '',
    contact_phone: '',
    image_url: '',
  } satisfies GetInvolvedArea,
  'get_involved.donations': {
    heading: '',
    summary: '',
    details: [],
    contact_email: '',
    contact_phone: '',
    image_url: '',
  } satisfies GetInvolvedArea,
  'get_involved.partnerships': {
    heading: '',
    summary: '',
    details: [],
    contact_email: '',
    contact_phone: '',
    image_url: '',
  } satisfies GetInvolvedArea,
  'get_involved.mentorship': {
    heading: '',
    summary: '',
    details: [],
    contact_email: '',
    contact_phone: '',
    image_url: '',
  } satisfies GetInvolvedArea,
  'get_involved.community': {
    heading: '',
    summary: '',
    details: [],
    contact_email: '',
    contact_phone: '',
    image_url: '',
  } satisfies GetInvolvedArea,
  'appearance.theme': {
    default_theme: 'green',
    allow_switch: true,
    brand_primary: '#145a42',
    brand_mid: '#287a59',
    brand_deep: '#103f30',
    accent: '#e07a5f',
  } satisfies ThemeContent,
  'appearance.branding': {
    library_name: site.name,
    short_name: site.shortName,
    logo_mark: 'MC',
    motto: site.motto,
    footer_about: `A community library in Mathare, Nairobi, operated by ${site.operator}. Founded in ${site.foundedYear}.`,
    contact_email: site.email,
    contact_phone: site.phone,
    address: `${site.address.street}, ${site.address.locality}, ${site.address.region}, ${site.address.country}`,
    hours: `${site.hours.days}, ${site.hours.time} · ${site.hours.closed}: closed`,
  } satisfies BrandingContent,
  'appearance.navigation': {
    primary_nav: [],
    footer_explore_heading: '',
    footer_explore: [],
    footer_take_heading: '',
    footer_take: [],
    footer_support_heading: '',
    footer_support: [],
  } satisfies NavigationContent,
  'seo.metadata': {
    home_title: '',
    home_description: '',
    about_title: '',
    about_description: '',
    history_title: '',
    history_description: '',
    programmes_title: '',
    programmes_description: '',
    stories_title: '',
    stories_description: '',
    gallery_title: '',
    gallery_description: '',
    contact_title: '',
    contact_description: '',
    get_involved_title: '',
    get_involved_description: '',
    news_title: '',
    news_description: '',
    noindex: false,
  } satisfies SeoContent,
  'seo.social': {
    og_title: '',
    og_description: '',
    og_image: '',
    og_image_alt: '',
    twitter_card: 'summary_large_image',
  },
  'site.settings': {
    contact_email: site.email,
    contact_phone: site.phone,
    opening_hours: `${site.hours.days}, ${site.hours.time}`,
    address: `${site.address.street}, ${site.address.locality}, ${site.address.region}, ${site.address.country}`,
    tracking_enabled: true,
  } satisfies SiteSettings,
}

export function withDefaults<T = Record<string, unknown>>(key: string, value: unknown): T {
  const defaults = DEFAULT_CONTENT[key] ?? {}
  const stored = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
  return { ...defaults, ...stored } as T
}
