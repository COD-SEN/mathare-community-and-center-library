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
        icon: z.enum(['BookOpen', 'Monitor', 'Trophy', 'Mic2']),
        status: z.enum(['draft', 'published']).default('published'),
      }),
    }),
    stories: defineCollection({
      label: 'News & Stories',
      titleField: 'title',
      schema: defaultSchema.extend({
        author: z.string().max(120).optional(),
      }),
    }),
    gallery: defineCollection({
      label: 'Gallery',
      body: false,
      titleField: 'title',
      schema: z.object({
        title: z.string().min(1),
        image: fields.image(),
        caption: z.string().max(300).optional(),
        date: fields.date().optional(),
        status: z.enum(['draft', 'published']).default('published'),
      }),
    }),
  },
})
