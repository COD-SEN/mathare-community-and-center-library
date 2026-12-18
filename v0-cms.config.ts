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
        status: z.enum(['draft', 'published']).default('published'),
      }),
    }),
  },
})
