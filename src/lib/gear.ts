// 記事のfrontmatter (gear / exif) ではキーのIDで指定し、表示にはこの名前を使う
// 機材を買い足したら1行追加する
export const CAMERAS = {
  xt5: 'FUJIFILM X-T5',
} as const;

export const LENSES = {
  'xf18-55': 'XF18-55mmF2.8-4 R LM OIS',
  xf23: 'XF23mmF1.4 R',
  xf35: 'XF35mmF2 R WR',
} as const;

export type CameraId = keyof typeof CAMERAS;
export type LensId = keyof typeof LENSES;

// z.enumは空でない配列を要求するため、タプル型として渡す
export const CAMERA_IDS = Object.keys(CAMERAS) as [CameraId, ...CameraId[]];
export const LENS_IDS = Object.keys(LENSES) as [LensId, ...LensId[]];
