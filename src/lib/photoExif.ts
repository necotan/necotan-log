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

/** 表示する項目を [カメラ, レンズ, 撮影設定] の順で返す。値のない項目は含めない */
export function formatPhotoExif(exif: PhotoExif, defaults: GearDefaults = {}): string[] {
  const camera = exif.camera ?? defaults.camera;
  // lensはnullで既定値を打ち消せるよう、undefinedのときだけ既定値を使う
  const lens = exif.lens === undefined ? defaults.lens : exif.lens;

  const settings = [
    exif.focal !== undefined ? `${exif.focal}mm` : undefined,
    exif.f !== undefined ? `F${exif.f}` : undefined,
    exif.ss !== undefined ? `${exif.ss}s` : undefined,
    exif.iso !== undefined ? `ISO${exif.iso}` : undefined,
  ].filter((value) => value !== undefined);

  return [
    camera ? CAMERAS[camera] : undefined,
    lens ? LENSES[lens] : undefined,
    settings.length > 0 ? settings.join(' ') : undefined,
  ].filter((value) => value !== undefined);
}

/** 画像URLから、frontmatterのexifのキーに使うファイル名 (拡張子なし) を取り出す */
export function photoKeyFromSrc(src: string): string {
  const fileName = src.split(/[?#]/)[0].split('/').at(-1) ?? '';
  return decodeURIComponent(fileName).replace(/\.[^.]+$/, '');
}
