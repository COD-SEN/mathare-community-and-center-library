import { z } from 'zod'
import { site } from './site'

export const enquiryTopics = [
  { value: 'general', label: 'General enquiry', subject: 'General enquiry' },
  { value: 'visit', label: 'Visiting the library', subject: 'Visit enquiry' },
  { value: 'programmes', label: 'Programmes', subject: 'Programme enquiry' },
  { value: 'volunteer', label: 'Volunteering', subject: 'Volunteering enquiry' },
  { value: 'partnership', label: 'Partnership', subject: 'Partnership enquiry' },
  { value: 'donation', label: 'Donating', subject: 'Donation enquiry' },
  { value: 'books', label: 'Book or resource donations', subject: 'Book donation enquiry' },
  { value: 'student-hub', label: 'Student Hub support', subject: 'Student Hub support' },
] as const

export type EnquiryTopic = (typeof enquiryTopics)[number]['value']

export const DEFAULT_TOPIC: EnquiryTopic = 'general'

export function parseEnquiryTopic(value: unknown): EnquiryTopic {
  return enquiryTopics.some((topic) => topic.value === value) ? (value as EnquiryTopic) : DEFAULT_TOPIC
}

export function topicDetails(value: EnquiryTopic) {
  return enquiryTopics.find((topic) => topic.value === value) ?? enquiryTopics[0]
}

export const enquirySchema = z.object({
  topic: z.enum(enquiryTopics.map((topic) => topic.value) as [EnquiryTopic, ...EnquiryTopic[]]),
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name.')
    .max(100, 'Please keep your name under 100 characters.'),
  email: z.email('Please enter a valid email address.').max(254, 'Email address is too long.'),
  phone: z
    .string()
    .trim()
    .max(30, 'Please keep your phone number under 30 characters.')
    .optional()
    .transform((value) => (value ? value : undefined)),
  message: z
    .string()
    .trim()
    .min(10, 'Please tell us a little more (at least 10 characters).')
    .max(3000, 'Please keep your message under 3,000 characters.'),
  consent: z.literal(true, 'Please confirm we may use your details to reply.'),
  /** Honeypot: hidden from people, tempting to bots. Must stay empty. */
  website: z.string().max(200).optional(),
  /** Timestamp (ms) when the form was rendered. */
  startedAt: z.number().int().nonnegative().optional(),
})

export type EnquiryInput = z.infer<typeof enquirySchema>

export function buildEnquiryMailto(input: {
  topic?: EnquiryTopic
  name?: string
  email?: string
  phone?: string
  message?: string
}) {
  const details = topicDetails(input.topic ?? DEFAULT_TOPIC)
  const bodyLines = [
    input.message?.trim() ?? '',
    '',
    '—',
    input.name ? `Name: ${input.name}` : '',
    input.email ? `Email: ${input.email}` : '',
    input.phone ? `Phone: ${input.phone}` : '',
  ].filter(Boolean)
  const params = new URLSearchParams({
    subject: `${details.subject} — website`,
    body: bodyLines.join('\n'),
  })
  return `mailto:${site.email}?${params.toString()}`
}
