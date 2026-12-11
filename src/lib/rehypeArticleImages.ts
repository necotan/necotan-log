import type { Element, ElementContent, Root, RootContent } from 'hast';
import type { Plugin } from 'unified';
import { visit } from 'unist-util-visit';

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

function createImageGrid(images: Element[]): Element {
  return { type: 'element', tagName: 'div', properties: { className: ['image-grid'] }, children: images };
}

// 画像だけの<p>を変換する
// - PORTRAIT_MARKER付き画像がちょうど2枚なら image-grid にまとめる
// - 画像の直後の行がイタリック (*...*) だけなら、<figure>にしてその内容を<figcaption>にする
//   (イタリック自体は日本語では読みにくいため、<em>の中身だけを移す)
// title属性はツールチップ化を防ぐため出力前に除去する
const rehypeArticleImages: Plugin<[], Root> = () => (tree) => {
  visit(tree, 'element', (node: Element) => {
    if (node.tagName !== 'p') {
      return;
    }

    const meaningful = node.children.filter((child) => !isSeparator(child));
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
      const figcaption: Element = {
        type: 'element',
        tagName: 'figcaption',
        properties: {},
        children: caption.children,
      };
      const content: ElementContent[] = isPortraitPair ? [createImageGrid(images)] : images;
      node.tagName = 'figure';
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
