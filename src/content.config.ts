import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { CAPTION_ALIGNS } from './lib/captionAlign.ts';

const blog = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    // meta description、OGP、RSSに出す要約は英語で統一する
    description: z.string().regex(/^[ -~]+$/, 'description は英語 (ASCII) で書く'),
    pubDate: z.date(),
    category: z.enum(['photo', 'life', 'essay']),
    tags: z.array(z.string()).optional(),
    heroImage: z.string().optional(),
    showHeroImage: z.boolean().default(false),
    // 省略時はCSSの既定値 (中央揃え)。キャプションごとの *...*{right} 指定はこれより優先される
    captionAlign: z.enum(CAPTION_ALIGNS).optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
