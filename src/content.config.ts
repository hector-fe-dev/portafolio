import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    kind: z.string(),
    summary: z.string(),
    shows: z.array(z.string()),
    plan: z.enum(['product', 'store', 'restaurant', 'night']),
    status: z.enum(['planned', 'building', 'live']),
    demo: z.string().optional(),
    order: z.number(),
  }),
});

export const collections = { projects };
