import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    date: z.coerce.date(),
    cover: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(), name: z.string(), label: z.string(), year: z.number(),
    description: z.string(), plDescription: z.string(), cover: z.string(),
    stack: z.array(z.string()), role: z.string(), status: z.string(),
    post: z.string().optional(), draft: z.boolean().default(false),
  }),
});

export const collections = { blog, projects };
