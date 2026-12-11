import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { CAPTION_ALIGNS } from './lib/captionAlign.ts';
import { CAMERA_IDS, LENS_IDS } from './lib/gear.ts';

// lensのnullはレンズ一体型カメラなど、レンズ名を出さない指定
const gearFields = {
  camera: z.enum(CAMERA_IDS).optional(),
  lens: z.enum(LENS_IDS).nullable().optional(),
};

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
    // 機材のIDは src/lib/gear.ts に登録したもの。gear は記事全体の既定値で、exif の各項目で上書きできる
    gear: z.object(gearFields).strict().optional(),
    // キーは本文の画像のファイル名 (拡張子なし)。本文に無いファイル名はビルド時にエラーにする
    exif: z
      .record(
        z.string(),
        z
          .object({
            ...gearFields,
            focal: z.number().positive().optional(),
            f: z.number().positive().optional(),
            // YAMLでは 1/250 が文字列、2 や 0.5 が数値になる
            ss: z.union([z.string().regex(/^1\/\d+$/, 'ss は 1/250 のように書く'), z.number().positive()]).optional(),
            iso: z.number().int().positive().optional(),
          })
          .strict()
      )
      .optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
