import type { Element, ElementContent, Root, RootContent } from 'hast';
import type { Plugin } from 'unified';
import { visit } from 'unist-util-visit';
import { CAPTION_ALIGNS, isCaptionAlign } from './captionAlign.ts';
import { formatPhotoExif, photoKeyFromSrc, type GearDefaults, type PhotoExif } from './photoExif.ts';

function isImgElement(node: RootContent): node is Element {
  return node.type === 'element' && node.tagName === 'img';
}

function isEmElement(node: RootContent): node is Element {
  return node.type === 'element' && node.tagName === 'em';
}

// 画像とキャプションの間は通常の改行 (空白テキスト) だが、行末スペース2つで改行した場合は<br>になる
function isSeparator(node: RootContent): boolean {
  return (node.type === 'text' && node.value.trim() === '') || (node.type === 'element' && node.tagName === 'br');
}

// 2枚の画像を縦写真ペアとして扱いたいとき、Markdownのtitle記法で ![alt](url "vertical") のように付与する
const PORTRAIT_MARKER = 'vertical';

function hasPortraitMarker(node: Element): boolean {
  return node.properties.title === PORTRAIT_MARKER;
}

function stripPortraitMarker(node: Element): void {
  if (node.properties.title === PORTRAIT_MARKER) {
    delete node.properties.title;
  }
}

// キャプションの直後に *...*{right} のように書く。Markdownでは{}は特別な意味を持たず、<em>の後ろのテキストとして残る
const ALIGN_MARKER = /^\{(.*)\}$/;

function createElement(tagName: string, className: string[], children: ElementContent[]): Element {
  return { type: 'element', tagName, properties: className.length > 0 ? { className } : {}, children };
}

function createExifLine(items: string[]): Element {
  return createElement(
    'div',
    ['photo-exif'],
    items.map((item) => createElement('span', [], [{ type: 'text', value: item }]))
  );
}

// 画像だけの<p>を変換する
// - PORTRAIT_MARKER付き画像がちょうど2枚なら image-grid にまとめる
// - 画像の直後の行がイタリック (*...*) だけなら、<figure>にしてその内容を<figcaption>にする
//   (イタリック自体は日本語では読みにくいため、<em>の中身だけを移す)
// - キャプションの揃え方は キャプション直後の{...} > frontmatterのcaptionAlign > CSSの既定値(中央) の順で決まる
//   どちらの指定もなければクラスを付けず、既定値はCSSだけに持たせる
// - frontmatterのexifにファイル名がある画像には撮影情報の行を付ける
//   1枚ならキャプションの下 (figcaptionの中)、複数枚なら各画像の直下に置き、どの写真の情報か分かるようにする
// title属性はツールチップ化を防ぐため出力前に除去する
const rehypeArticleImages: Plugin<[], Root> = () => (tree, file) => {
  // 値の検証はcontent.config.tsのスキーマが行うため、ここでは型を当てるだけにする
  const frontmatter = file.data.astro?.frontmatter ?? {};
  const frontmatterAlign: unknown = frontmatter.captionAlign;
  const articleAlign = isCaptionAlign(frontmatterAlign) ? frontmatterAlign : undefined;
  const gearDefaults = (frontmatter.gear ?? {}) as GearDefaults;
  const exifByPhoto = (frontmatter.exif ?? {}) as Record<string, PhotoExif>;
  const usedExifKeys = new Set<string>();

  function exifLineFor(image: Element): Element | undefined {
    const key = photoKeyFromSrc(String(image.properties.src ?? ''));
    const exif = exifByPhoto[key];
    if (!exif) {
      return undefined;
    }
    usedExifKeys.add(key);
    const items = formatPhotoExif(exif, gearDefaults);
    return items.length > 0 ? createExifLine(items) : undefined;
  }

  visit(tree, 'element', (node: Element) => {
    if (node.tagName !== 'p') {
      return;
    }

    let meaningful = node.children.filter((child) => !isSeparator(child));
    let alignMarker: string | undefined;
    const trailing = meaningful.at(-1);
    const beforeTrailing = meaningful.at(-2);
    if (trailing?.type === 'text' && beforeTrailing && isEmElement(beforeTrailing)) {
      alignMarker = ALIGN_MARKER.exec(trailing.value.trim())?.[1];
      if (alignMarker !== undefined) {
        meaningful = meaningful.slice(0, -1);
      }
    }

    const lastChild = meaningful.at(-1);
    const caption = lastChild && isEmElement(lastChild) ? lastChild : undefined;
    const imageCandidates = caption ? meaningful.slice(0, -1) : meaningful;

    if (imageCandidates.length === 0 || !imageCandidates.every(isImgElement)) {
      return;
    }

    const images = imageCandidates as Element[];
    const isPortraitPair = images.length === 2 && images.every(hasPortraitMarker);
    images.forEach(stripPortraitMarker);

    if (caption && alignMarker !== undefined && !isCaptionAlign(alignMarker)) {
      file.fail(`キャプションの揃え方 {${alignMarker}} は ${CAPTION_ALIGNS.map((a) => `{${a}}`).join(' ')} のどれかにしてください`, node);
    }
    const align = (caption ? alignMarker : undefined) ?? articleAlign;
    const alignClass = align ? [`caption-${align}`] : [];
    const exifLines = images.map(exifLineFor);

    if (images.length === 1) {
      const exifLine = exifLines[0];
      if (!caption && !exifLine) {
        return;
      }
      const captionChildren: ElementContent[] = [...(caption?.children ?? []), ...(exifLine ? [exifLine] : [])];
      node.tagName = 'figure';
      node.properties = alignClass.length > 0 ? { className: alignClass } : {};
      node.children = [images[0], createElement('figcaption', [], captionChildren)];
      return;
    }

    const hasExif = exifLines.some((line) => line !== undefined);
    // 撮影情報がある組だけ画像と情報を1つの要素にまとめ、image-gridの1マスとして並べる
    const items: ElementContent[] = hasExif
      ? images.map((image, index) => {
          const exifLine = exifLines[index];
          return createElement('div', ['image-item'], exifLine ? [image, exifLine] : [image]);
        })
      : images;
    const content: ElementContent[] = isPortraitPair ? [createElement('div', ['image-grid'], items)] : items;

    if (caption) {
      node.tagName = 'figure';
      node.properties = alignClass.length > 0 ? { className: alignClass } : {};
      node.children = [...content, createElement('figcaption', [], caption.children)];
      return;
    }

    if (isPortraitPair) {
      node.tagName = 'div';
      node.properties = { className: ['image-grid', ...alignClass] };
      node.children = items;
      return;
    }

    if (hasExif) {
      // <p>の中に<div>は置けないため、外側も<div>にする
      node.tagName = 'div';
      node.properties = alignClass.length > 0 ? { className: alignClass } : {};
      node.children = items;
    }
  });

  const unusedExifKeys = Object.keys(exifByPhoto).filter((key) => !usedExifKeys.has(key));
  if (unusedExifKeys.length > 0) {
    file.fail(`frontmatter の exif に、本文に無い画像のファイル名があります: ${unusedExifKeys.join(', ')}`);
  }
};

export default rehypeArticleImages;
