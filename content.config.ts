import { defineCollection, defineContentConfig, z } from '@nuxt/content'

const common = {
  title: z.string(),
  summary: z.string(),
  tags: z.array(z.string()).default([]),
  ageGroups: z.array(z.string()).default([]),
  level: z.enum(['basic', 'intermediate', 'advanced']).default('basic'),
  cover: z.string().optional(),
  updatedAt: z.string(),
  related: z.array(z.string()).default([]),
}

const collection = (source: string, extra: z.ZodRawShape = {}) =>
  defineCollection({
    type: 'page',
    source: { include: `${source}/**/*.md`, prefix: `/${source}` },
    schema: z.object({ ...common, ...extra }),
  })

const point = z.tuple([z.number().min(0).max(100), z.number().min(0).max(100)])

const diagram = z.object({
  field: z.enum(['full', 'half', 'box', 'none']).default('half'),
  items: z
    .array(
      z.object({
        type: z.enum(['player', 'opponent', 'neutral', 'gk', 'cone', 'goal', 'ball']),
        x: z.number().min(0).max(100),
        y: z.number().min(0).max(100),
        label: z.string().optional(),
      }),
    )
    .default([]),
  arrows: z
    .array(
      z.object({
        type: z.enum(['pass', 'run', 'dribble', 'shot']),
        from: point,
        to: point,
      }),
    )
    .default([]),
})

export default defineContentConfig({
  collections: {
    exercises: collection('exercises', {
      category: z.enum([
        'warmup',
        'technical',
        'tactical',
        'physical',
        'game',
        'goalkeeper',
        'setpiece',
      ]),
      objective: z.string(),
      video: z.string().optional(),
      players: z.object({ min: z.number().int().min(1), max: z.number().int().min(1) }),
      durationMin: z.number().int().min(1),
      intensity: z.enum(['low', 'medium', 'high']),
      space: z.string(),
      material: z.array(z.string()).default([]),
      diagram: diagram.optional(),
    }),
    methodologies: collection('methodologies'),
    tactics: collection('tactics', {
      category: z.enum(['system', 'phase', 'principle']).default('principle'),
    }),
    teaching: collection('teaching'),
    matchSituations: collection('match-situations'),
    glossary: collection('glossary'),
  },
})
