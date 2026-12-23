import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/articles' }),
  schema: z.strictObject({
    title: z.string().min(1),
    description: z.string().min(1),
    type: z.enum(['cours', 'demonstration', 'exercice']),
    tags: z.array(z.string()).default([]),
    date: z.coerce.date(),
    draft: z.boolean().default(false),
    prerequis: z.array(z.string()).default([]),
  }),
});

export const collections = { articles };
