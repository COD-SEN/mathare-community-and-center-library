import { z } from 'zod'
import { defineCollection, defineConfig, fields } from 'v0-cms/config'

export default defineConfig({
  collections: {
    programmes: defineCollection({
      label: 'Programmes',
      body: false,
      schema: z.object({
        title: z.string().min(1),
        subtitle: z.string().min(1),
        image: fields.image(),
        icon: z.enum(['BookOpen', 'Monitor', 'Trophy', 'Mic2']),
        order: z.number().int().nonnegative(),
        status: z.enum(['draft', 'published']).default('published'),
      }),
    }),
    libraryGallery: defineCollection({
      label: 'Library Gallery',
      body: false,
      schema: z.object({
        title: z.string().min(1),
        image: fields.image(),
        altText: fields.textarea(),
        caption: fields.textarea(),
        order: z.number().int().nonnegative(),
        status: z.enum(['draft', 'published']).default('published'),
      }),
    }),
    communityHighlights: defineCollection({
      label: 'Community Highlights',
      body: false,
      schema: z.object({
        title: z.string().min(1),
        eyebrow: z.string().min(1),
        summary: fields.textarea(),
        impactNumber: z.string().min(1),
        impactLabel: fields.textarea(),
        context: fields.textarea(),
        supporter: z.string().min(1),
        supporterNote: fields.textarea(),
        contactEmail: fields.email(),
        sourceImage: fields.image(),
        sourceAlt: fields.textarea(),
        sourceCaption: z.string().min(1),
        order: z.number().int().nonnegative(),
        status: z.enum(['draft', 'published']).default('published'),
      }),
    }),
  },
})
