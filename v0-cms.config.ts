import { z } from 'zod'
import { defaultSchema, defineCollection, defineConfig, fields } from 'v0-cms/config'

export default defineConfig({
  collections: {
    programmes: defineCollection({
      label: 'Programmes',
      body: false,
      titleField: 'title',
      schema: z.object({
        title: z.string().min(1),
        subtitle: z.string().min(1),
        description: z.string().max(600).optional(),
        image: fields.image(),
        imageAlt: z
          .string()
          .max(200)
          .optional()
          .describe('Describes what the photograph shows for screen readers'),
        imagePosition: z
          .string()
          .max(40)
          .optional()
          .describe("CSS object-position when the photograph needs cropping, e.g. 'center 30%'"),
        icon: z.enum(['BookOpen', 'Monitor', 'Trophy', 'Mic2']),
        status: z.enum(['draft', 'published']).default('published'),
      }),
    }),
    stories: defineCollection({
      label: 'News & Updates',
      titleField: 'title',
      schema: defaultSchema.extend({
        author: z.string().max(120).optional(),
      }),
    }),
    gallery: defineCollection({
      label: 'Gallery',
      body: false,
      titleField: 'title',
      sortBy: 'order',
      sortOrder: 'asc',
      schema: z.object({
        title: z.string().min(1),
        image: fields.image(),
        caption: z.string().max(300).optional(),
        category: z.enum(['reading', 'digital', 'activities', 'community', 'spaces']).default('spaces'),
        featured: z.boolean().default(false).describe('Show this photograph in the homepage slideshow'),
        order: z.number().min(0).default(100).describe('Position in the gallery (lowest first)'),
        date: fields.date().optional(),
        status: z.enum(['draft', 'published']).default('published'),
      }),
    }),
  },
})
