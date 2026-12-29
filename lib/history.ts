import { site } from './site'

export const historyOverview = [
  { label: 'Founded', value: String(site.foundedYear) },
  { label: 'Founder', value: site.founder },
  { label: 'Operated by', value: site.operator },
  { label: 'Location', value: 'Mathare, Nairobi, Kenya' },
] as const

export const historyChapters = [
  {
    id: 'chapter-1',
    number: '01',
    period: '2018',
    title: 'The Beginning – A Glimmer of Hope',
  },
  {
    id: 'chapter-2',
    number: '02',
    period: '2018 – 2020',
    title: 'Growing the Vision',
  },
  {
    id: 'chapter-3',
    number: '03',
    period: '2021',
    title: 'A Bigger Vision',
  },
  {
    id: 'chapter-4',
    number: '04',
    period: 'Ongoing',
    title: 'Education, Technology and Community Development',
  },
  {
    id: 'chapter-5',
    number: '05',
    period: 'Today',
    title: 'The Journey Continues',
  },
  {
    id: 'chapter-6',
    number: '06',
    period: 'Throughout',
    title: 'The People and Partnerships Behind the Journey',
  },
] as const

export const partnerSourceUrl =
  'https://www.bildung-foerdert-entwicklung.de/seite/590205/mathare-community-center-library.html'
