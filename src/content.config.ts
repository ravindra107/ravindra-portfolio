import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Projects: add a new Markdown file in src/content/projects to add a card.
 * `order` controls position on the page (lowest first).
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      stack: z.string(), // subtitle, e.g. "WooCommerce + Custom Theme"
      image: image(),
      imageAlt: z.string(),
      tags: z.array(z.string()),
      url: z.url().optional(),
      order: z.number().default(100),
      featured: z.boolean().default(true), // shown on the home page preview
    }),
});

export const collections = { projects };
