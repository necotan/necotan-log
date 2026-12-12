import { CAMERAS, LENSES, type CameraId, type LensId } from './gear.ts';

/** frontmatterのgear。記事内の全写真の既定値で、exifの各項目で上書きできる */
export type GearDefaults = {
  camera?: CameraId;
  /** nullはレンズ一体型カメラなど、レンズ名を表示しない場合 */
  lens?: LensId | null;
};

/** frontmatterのexifの1枚分。キーは画像のファイル名 (拡張子なし) */
export type PhotoExif = GearDefaults & {
  focal?: number;
  f?: number;
  /** 1/250 のような分数の文字列、または秒数 */
  ss?: string | number;
  iso?: number;
};

/**
 * 表示する行を [機材, 撮影設定] の順で返す。値のない行は含めない
 * 例: "FUJIFILM X-T5 and XF18-55mmF2.8-4 R LM OIS" / "25mm, 1/1250 sec at F8, ISO 400"
 * focalはズームレンズのときだけ表示する
 */
export function formatPhotoExif(exif: PhotoExif, defaults: GearDefaults = {}): string[] {
  const camera = exif.camera ?? defaults.camera;
  // lensはnullで既定値を打ち消せるよう、undefinedのときだけ既定値を使う
  const lensId = exif.lens === undefined ? defaults.lens : exif.lens;
  const lens = lensId ? LENSES[lensId] : undefined;

  const gear = [camera ? CAMERAS[camera] : undefined, lens?.name]
    .filter((value) => value !== undefined)
    .join(' and ');

  const exposure = [exif.ss !== undefined ? `${exif.ss} sec` : undefined, exif.f !== undefined ? `F${exif.f}` : undefined]
    .filter((value) => value !== undefined)
    .join(' at ');
  const focal = lens?.zoom && exif.focal !== undefined ? `${exif.focal}mm` : undefined;
  const settings = [focal, exposure || undefined, exif.iso !== undefined ? `ISO ${exif.iso}` : undefined]
    .filter((value) => value !== undefined)
    .join(', ');

  return [gear, settings].filter((value) => value !== '');
}

/** 画像URLから、frontmatterのexifのキーに使うファイル名 (拡張子なし) を取り出す */
export function photoKeyFromSrc(src: string): string {
  const fileName = src.split(/[?#]/)[0].split('/').at(-1) ?? '';
  return decodeURIComponent(fileName).replace(/\.[^.]+$/, '');
}
