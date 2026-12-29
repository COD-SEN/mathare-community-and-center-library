export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://mathari-community-center-library.vercel.app'
).replace(/\/+$/, '')

export const site = {
  name: 'Mathare Community Centre Library',
  shortName: 'Mathare Library',
  operator: 'Hope and Dignity Kenya',
  founder: "John Wesonga Mang'eni",
  foundedYear: 2018,
  motto: 'Knowledge. Opportunity. Transformation.',
  tagline: 'A place to learn, grow and belong.',
  description:
    'Mathare Community Centre Library is a community library in Mathare, Nairobi, operated by Hope and Dignity Kenya. Founded in 2018, it serves 200+ pupils and students through reading, digital skills, chess and mentorship.',
  url: SITE_URL,
  email: 'hopeanddignitykenya@gmail.com',
  phone: '+254 799 695 496',
  phoneHref: 'tel:+254799695496',
  address: {
    street: 'Near Huruma Nursing Hospital',
    locality: 'Mathare',
    region: 'Nairobi',
    postalCode: '00100',
    country: 'Kenya',
    countryCode: 'KE',
    plusCode: 'PVRG+Q93',
  },
  hours: {
    days: 'Monday – Saturday',
    time: '7:00 AM – 5:00 PM',
    closed: 'Sunday',
  },
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Mathare+Community+Centre+Library+PVRG%2BQ93+Nairobi',
  mapsEmbedUrl: 'https://www.google.com/maps?q=PVRG%2BQ93%2C+Nairobi%2C+Kenya&z=16&output=embed',
} as const

export const primaryNav = [
  { href: '/about', label: 'About' },
  { href: '/history', label: 'Our History' },
  { href: '/library', label: 'Our Library' },
  { href: '/stories', label: 'Our Stories' },
  { href: '/programmes', label: 'Programmes' },
  { href: '/impact', label: 'Impact' },
  { href: '/partners', label: 'Partners' },
  { href: '/get-involved', label: 'Get Involved' },
  { href: '/news', label: 'News' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/contact', label: 'Contact' },
] as const

export const footerNav = [
  {
    heading: 'Explore',
    links: [
      { href: '/about', label: 'About Us' },
      { href: '/history', label: 'Our History' },
      { href: '/library', label: 'Our Library' },
      { href: '/stories', label: 'Our Stories' },
      { href: '/programmes', label: 'Programmes' },
      { href: '/impact', label: 'Our Impact' },
      { href: '/partners', label: 'Our Partners' },
    ],
  },
  {
    heading: 'Take part',
    links: [
      { href: '/get-involved', label: 'Get Involved' },
      { href: '/stories/share', label: 'Share your story' },
      { href: '/news', label: 'News & Updates' },
      { href: '/gallery', label: 'Gallery' },
      { href: '/contact', label: 'Contact & Visit Us' },
      { href: '/student', label: 'Student Hub' },
    ],
  },
  {
    heading: 'Support the library',
    links: [
      { href: '/get-involved#donate', label: 'Donate' },
      { href: '/get-involved#volunteer', label: 'Volunteer' },
      { href: '/get-involved#partner', label: 'Partner with us' },
      { href: '/get-involved#books', label: 'Donate books' },
    ],
  },
] as const

export const verifiedStats = [
  { value: '200+', label: 'pupils and students served' },
  { value: '790+', label: 'library visits every month' },
  { value: '2018', label: 'year the library was founded' },
  { value: '5', label: 'partner organisations' },
] as const

export const partners = [
  { name: 'Bildung fördert Entwicklung e.V.', monogram: 'BfE' },
  { name: 'Brooklyn Book Bodega', monogram: 'BBB' },
  { name: 'Leapfrog', monogram: 'L' },
  { name: 'Shine A Light CBO', monogram: 'SAL' },
  { name: 'Dehabroad', monogram: 'D' },
] as const

export const values = [
  { title: 'Education', text: 'Access to knowledge', icon: 'BookOpen' },
  { title: 'Technology', text: 'Digital empowerment', icon: 'Laptop' },
  { title: 'Community', text: 'Collective development', icon: 'Users' },
  { title: 'Excellence', text: 'Unlocking potential', icon: 'Trophy' },
] as const

export const fullAddress = `${site.address.street}, ${site.address.locality}, ${site.address.region}, ${site.address.country}`
