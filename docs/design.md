# Design

Design decisions for necotan log. Read this before changing UI, colors, navigation, or article layout.

## Tone

- Minimal and monochrome. Grayscale only; categories are not color-coded. Ask before adding an accent color.
- No logo image. The site name is the text wordmark `necotan log.`.

## Color

- Use only the tokens below, never raw Tailwind colors (`neutral-*`) or hex values in components. Their values live in `src/styles/global.css` for both themes (Tailwind `neutral`; `gray` is avoided because it is bluish).

| Token | Use |
|---|---|
| `bg` | Page background |
| `fg` | Body text and headings |
| `fg-muted` | Secondary text: dates, meta, captions, footer |
| `border` | Dividers and outlines |
| `surface` | Areas separated from `bg` by fill alone: the header panel, older/newer post cards, link cards, the mobile TOC, code blocks, table headers, image placeholders |
| `chip-bg` / `chip-bg-hover` | Fill of unselected pills (`.pill-default`) |

- The only colored values are the window dots on the 404 terminal (`--terminal-dot-*`). Do not treat them as a precedent for accent colors.
- The theme switches by the `.dark` class on `<html>`, not by `prefers-color-scheme`. Style both themes through the tokens.
- The theme toggle fades the tokens themselves on `:root`, not each element, and stops element transitions while `.theme-transition` is set. Fading per element left icons lagging on iOS and nav links switching instantly. A new token that differs between themes must be registered with `@property` as `<color>` and added to the `:root.theme-transition` list in `global.css`; otherwise it switches instantly while everything else fades.
- Give every link its own color class (`text-fg-muted` or `text-fg`) instead of inheriting from the parent. Until the CSS loads, an inheriting link shows the browser's default blue or purple.
- Draw 1px lines with a border (`w-0 border-l`, `border-t`), not a 1px-wide filled box (`w-px bg-*`). At fractional display scaling such as Windows 125%, Chrome rounds both edges of a filled box to device pixels, so the line renders 1 or 2 device pixels wide depending on its position. The former nav separators looked different on each page because the bold active item shifted them. Border widths are rounded to whole device pixels and stay constant. Headless Chrome with emulated device scale factor does not reproduce this; check in a real browser.

## Buttons and pills

- Clickable pills (category filter, article tags, tag index, share button, pagination) use `.pill` plus one of the variants in `global.css`. Outlined pills with muted text were hard to recognize as clickable, so pills are filled and have no border.
  - `.pill-default`: `chip-bg` fill with `fg` text.
  - `.pill-active`: inverted (`fg` fill, `bg` text). Use it only for the selected state, with `aria-current`. Actions such as Share on X use `.pill-default`; an inverted action button stood out too much in the monochrome layout.
- Keyboard focus uses one rule for every element: `:focus-visible` in the base layer of `global.css` draws a 2px `fg` outline. Do not add `focus-visible:outline-*` classes per element. An element that shows focus another way, such as the fill on search results, opts out with `focus-visible:outline-none`.
- Non-clickable labels inside a larger link get no fill. The category in `ArticleCard` is plain `fg-muted` text, because a filled badge looked like a separate button.

## Typography

- Inter for Latin text, falling back to Noto Sans JP for Japanese (`--font-sans`).

## Navigation

- PC: the header shows every item in `navItems` (`src/lib/navigation.ts`).
- Categories are not in the header. They duplicated the category pills on the home page, and the pills on the home page and category pages and the article breadcrumb already link to every category.
- A nav item is selected when the URL starts with its `href` or one of its `activePrefixes`. Tag pages (`/tag/...`) select Tags.
- Footer: only a Privacy Policy link sits in small text just above the copyright line. Do not repeat the header items there. All footer rows share one `gap` so the spacing stays even; do not add per-row margins.
- Archive: on PC, the list and a 240px right column use the same grid as articles and About, so the list does not end with empty space on the right. The column lists categories and years with post counts; categories without posts are left out because their pages would be empty. On mobile the column is hidden.
- Mobile: an icon-only hamburger opens the full-screen `MobileMenu`. The button has no visible label; its accessible name comes from `aria-label`. Do not use a dropdown or horizontal-scroll tabs.

## Articles

- Header order: breadcrumb, title, date and reading time, then tag pills. The category appears only in the breadcrumb; a category pill next to it repeated the same link, and pills above the title pushed it down.
- The TOC is generated from h2/h3. When an article has no headings, render no TOC block.
- Photo captions are small `fg-muted` text, centered by default. An article can change the default with `captionAlign`, and a single caption with `{left}` / `{center}` / `{right}` (see README).
- Photo settings (camera, lens, exposure) are written by hand in the frontmatter, not read from EXIF, and shown in smaller `fg-muted` text below the caption with the same alignment. In a vertical pair each photo gets its own line, so it is clear which photo it describes.
- No comment section. Share buttons replace it (currently X only).
