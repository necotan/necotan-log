import type { Element, ElementContent, Root, RootContent } from 'hast';
import type { Plugin } from 'unified';
import { visit } from 'unist-util-visit';
import { CAPTION_ALIGNS, isCaptionAlign } from './captionAlign.ts';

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

function createImageGrid(images: Element[]): Element {
  return { type: 'element', tagName: 'div', properties: { className: ['image-grid'] }, children: images };
}

// 画像だけの<p>を変換する
// - PORTRAIT_MARKER付き画像がちょうど2枚なら image-grid にまとめる
// - 画像の直後の行がイタリック (*...*) だけなら、<figure>にしてその内容を<figcaption>にする
//   (イタリック自体は日本語では読みにくいため、<em>の中身だけを移す)
// - キャプションの揃え方は キャプション直後の{...} > frontmatterのcaptionAlign > CSSの既定値(中央) の順で決まる
//   どちらの指定もなければクラスを付けず、既定値はCSSだけに持たせる
// title属性はツールチップ化を防ぐため出力前に除去する
const rehypeArticleImages: Plugin<[], Root> = () => (tree, file) => {
  const frontmatterAlign: unknown = file.data.astro?.frontmatter?.captionAlign;
  const articleAlign = isCaptionAlign(frontmatterAlign) ? frontmatterAlign : undefined;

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

    if (caption) {
      if (alignMarker !== undefined && !isCaptionAlign(alignMarker)) {
        file.fail(`キャプションの揃え方 {${alignMarker}} は ${CAPTION_ALIGNS.map((a) => `{${a}}`).join(' ')} のどれかにしてください`, node);
      }
      const align = alignMarker ?? articleAlign;
      const figcaption: Element = {
        type: 'element',
        tagName: 'figcaption',
        properties: {},
        children: caption.children,
      };
      const content: ElementContent[] = isPortraitPair ? [createImageGrid(images)] : images;
      node.tagName = 'figure';
      node.properties = align ? { className: [`caption-${align}`] } : {};
      node.children = [...content, figcaption];
      return;
    }

    if (isPortraitPair) {
      node.tagName = 'div';
      node.properties = {
        ...node.properties,
        className: ['image-grid'],
      };
      node.children = images;
    }
  });
};

export default rehypeArticleImages;
