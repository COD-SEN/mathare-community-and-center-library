import { z } from 'zod'
import { RELATIONSHIP_KEYS } from './stories'

export const storySubmissionSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name.')
    .max(120, 'Please keep your name under 120 characters.'),
  email: z.email('Please enter a valid email address.').max(254, 'Email address is too long.'),
  relationshipKey: z.enum(RELATIONSHIP_KEYS, {
    message: 'Please choose how you are connected to the library.',
  }),
  relationship: z
    .string()
    .trim()
    .max(140, 'Please keep this under 140 characters.')
    .optional()
    .transform((value) => (value ? value : undefined)),
  title: z
    .string()
    .trim()
    .min(3, 'Please give your story a title (at least 3 characters).')
    .max(160, 'Please keep the title under 160 characters.'),
  excerpt: z
    .string()
    .trim()
    .max(400, 'Please keep the summary under 400 characters.')
    .optional()
    .transform((value) => (value ? value : undefined)),
  body: z
    .string()
    .trim()
    .min(20, 'Please share your story (at least 20 characters).')
    .max(40000, 'Please keep your story under 40,000 characters.'),
  permission: z.literal(true, 'Please confirm that we may publish your story.'),
  /** Honeypot: hidden from people, tempting to bots. Must stay empty. */
  website: z.string().max(200).optional(),
  /** Timestamp (ms) when the form was rendered. */
  startedAt: z.number().int().nonnegative().optional(),
})

export type StorySubmissionInput = z.infer<typeof storySubmissionSchema>
