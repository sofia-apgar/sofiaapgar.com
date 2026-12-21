// Project pages (Between Us, 21, …) are written as Markdown files in
// src/content/projects/. This file describes what each one must contain.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    year: z.string(),
    medium: z.string(),
    dimensions: z.string().optional(),
    order: z.number(), // position on the Work page
    color: z.string(), // panel color behind the main picture
    summary: z.string(), // one line under the title on the Work page
    image: z.string(), // main picture: its original file name, without .jpg
    gallery: z
      .array(z.object({ file: z.string(), caption: z.string() }))
      .default([]),
  }),
});

export const collections = { projects };
