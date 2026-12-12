// 記事のfrontmatter (gear / exif) ではキーのIDで指定し、表示にはこの名前を使う
// 機材を買い足したら1行追加する
export const CAMERAS = {
  xt5: 'FUJIFILM X-T5',
} as const;

// zoom: 単焦点はレンズ名に焦点距離が含まれるため、ズームのときだけ撮影情報に焦点距離を出す
export const LENSES = {
  'xf18-55': { name: 'XF18-55mmF2.8-4 R LM OIS', zoom: true },
  xf23: { name: 'XF23mmF1.4 R', zoom: false },
  xf35: { name: 'XF35mmF2 R WR', zoom: false },
} as const;

export type CameraId = keyof typeof CAMERAS;
export type LensId = keyof typeof LENSES;

// z.enumは空でない配列を要求するため、タプル型として渡す
export const CAMERA_IDS = Object.keys(CAMERAS) as [CameraId, ...CameraId[]];
export const LENS_IDS = Object.keys(LENSES) as [LensId, ...LensId[]];
