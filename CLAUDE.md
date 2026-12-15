# CLAUDE.md

## Language rules

- Respond to the user in Japanese.
- Commit messages: first line in English, all following lines in Japanese.
- Write code comments in Japanese.
- Use English for variable names, function names, file names, and translation keys.
- Articles: write `title` and the body in Japanese and `description` in English. Monthly logs are titled `月報｜YYYY.MM` (e.g. `月報｜2026.09`). The schema rejects a non-ASCII `description`.
- In docs, code comments, and commit messages, use ASCII instead of these symbols. This does not apply to UI text or articles.
  - Arrows: `->` `<-` `=>` `<=>` (not `→` `←` `⇒` `⇔`)
  - Dashes and ellipsis: `-` (not `—` `–`), `...` (not `…`)
  - Math: `x` (not `×`), `~` (not `≒`), `>=` `<=` (not `≥` `≤`)
  - Quotes: `"` `'` (not `“ ”` `‘ ’`)
  - Lists and marks: `1.` `2.` (not `①` `②`), `OK` / `NG` or words (not `✓` `✗` or emoji)

## Project

**necotan log.**: a personal blog about photography and cameras, my car (Toyota 86, ZN6), and monthly logs, served at `necotan-log.com`.
Article format, embeds, link cards, and the Node.js version policy are in `README.md`.

- Astro 7 (static output) with Content Collections, Tailwind CSS v4, `@lucide/astro`, Pagefind.
- Hosting: Cloudflare Workers static assets (`wrangler.jsonc`). Photos: Cloudflare R2 at `images.necotan-log.com`.

## Commands

- `npm run dev` / `npm run preview`
- `npm run build`: `astro build`, then the Pagefind index into `dist/`
- `npm run lint`: ESLint (warnings fail too)
- `npm run typecheck`: `astro check`
- There is no test suite.

## After every change

- Run `npm run lint`, `npm run typecheck`, and `npm run build`. The git `pre-commit` hook runs the first two; only the build runs the article checks in `src/lib/rehypeArticleCheck.ts`.
- For UI changes, check both PC and smartphone layouts, especially the header nav and `MobileMenu`.
- After changing dependencies, run `npx npm@10.9.2 ci --dry-run`. Cloudflare Workers Builds installs with npm 10.9.2 and can reject a lockfile written by npm 11. The `pre-commit` hook runs it when `package-lock.json` is staged.

## Layout

- `src/content.config.ts`: collection schema. Astro 6+ reads only this path, not `src/content/config.ts`.
- `src/content/blog/<year>/<date>.md`: articles. The path is the URL slug, so moving or renaming a published article breaks its URL.
- `src/content/blog/drafts/`: local-only drafts (git-ignored), shown only in `npm run dev`. Fetch articles with `getPosts()` in `src/lib/posts.ts` so drafts stay out of the build.
- `src/components/`: keep `Header`, `MobileMenu`, `Footer`, `ArticleCard`, and `TableOfContents` as separate components. Every article card (top, category, tag, related posts) uses the shared `ArticleCard`.
- `src/layouts/`: `BaseLayout`, `ArticleLayout`. `src/lib/`: shared logic and rehype plugins. `src/styles/global.css`: color tokens and `@layer components`. `src/pages/`: file-based routing.
- `.githooks/`: `pre-commit` (lint, type check, no photos, lockfile check) and `commit-msg` (line 1 format). Enable once per clone: `git config core.hooksPath .githooks`.
- `.claude/`: Claude Code settings (denied git commands) and the Stop hook that runs lint and type check. `settings.local.json` is personal and git-ignored.
- `docs/design.md`: design decisions (tracked). The rest of `docs/` is local-only notes (git-ignored), some outdated; use them only as a reference when stuck.
- File names: components in PascalCase, everything else in camelCase.

## Architecture

- Islands Architecture: zero JS by default; hydrate only the parts that need it with `client:*`. Current interactivity uses `<script>` in `.astro` files, and no React integration is installed. Add React (function components with Hooks) or shadcn/ui only when a complex dynamic UI cannot be done otherwise.
- Articles are `.md`. Add article features (images, embeds, link cards, checks) as rehype plugins in `src/lib/`, not as components. The MDX integration stays installed for future use, and `.mdx` inherits `markdown.processor`, so the same rehype plugins apply. Write `.mdx` only for what Markdown cannot do: an interactive island in one article, or data imported at build time.
- MUST NOT commit photos to the repository. Serve them from R2 and optimize them through `astro:assets`; the R2 domain is registered in `image.domains` in `astro.config.mjs`. `src/assets/` holds only favicons and PWA icons.
- NEVER hard-code Cloudflare API tokens or secrets. Use environment variables.

## Design

Read `docs/design.md` before changing UI, colors, navigation, or article layout. Ask before adding a logo, an accent color, or a comment section.

## Coding

- CSS: Tailwind utilities first. Shared custom CSS goes in `@layer components` in `global.css`; use a component `<style>` block only for what utilities cannot express (pseudo-elements, `:global()`, `@apply` of a shared `@utility`).
- Accessibility: in `.astro` files, do not skip heading levels across components (h1 -> h2 -> h3), and keep `focus-visible` styles.
- Article photos: leave `alt` empty (`![](url)`), or describe the photo when the text needs it. Never use the file name.
- Performance: aim for Lighthouse 90+ in Performance, Accessibility, Best Practices, and SEO.

## Comments

- Write only why: the reason for a choice, workarounds for browser or library quirks (iOS Safari, Astro, Tailwind, etc.), and constraints the code alone does not show.
- Do not write what the code, names, or markup already say (e.g. "ハンバーガーメニュー", "目次", "〜の処理"). If there is no why to explain, write no comment.
- No decorative characters such as `---`, `===`, `***`.
- Use `/** */` above an exported function, type, or a component's `Props` field when callers must know something to use it correctly: rules they must follow, what the return value means, or side effects. VS Code shows it on hover at call sites. Put implementation reasons in `//` inside the function, next to the code they explain. Use `//` for all other comments.

## Git workflow

- MUST NOT run `git commit`, `push`, `checkout -b`, PR creation, `merge`, or `pull`. The user runs them.
- At the start of work, propose a branch name (`feature/xxx` or `fix/xxx`). Say no branch is needed only when the change touches nothing that ships: docs, README, CLAUDE.md, or code comments. Articles in `src/content/blog/` are the exception: they may go directly to main or ride along in the current branch, so do not ask the user to split them out. Changes to UI text, CSS, config, or dependencies need a branch.
- After code changes, run `git status` and `git diff` (plus `git diff --staged` if anything is staged), then propose a commit message based on the actual diff.

## Commit messages

| Prefix | Use |
|---|---|
| fix | Bug fix |
| add | New file or feature |
| update | Feature change (not a bug) |
| change | Spec change |
| clean | Cleanup, refactoring |
| disable | Disable, comment out |
| remove | Remove a file or feature |
| upgrade | Version upgrade |
| revert | Revert a change |

- Line 1: `<prefix>: <summary in English>`.
- The body is optional. For a small change that line 1 fully describes, write line 1 only. Otherwise add a blank line and 1 to about 4 Japanese bullets; do not pad to reach 4.
- Bullets name the concrete files, components, classes, CSS properties, or storage targets changed and how.
- End each bullet with a noun for the change, such as 追加, 変更, 更新, 削除, 移動 (e.g. `〜を追加`, `〜に変更`, `〜の場所を更新`). Do not end with a verb form (`〜した`, `〜する`, `〜を描く`) or a bare verb stem (`〜で振り分け`, `〜を切り替え`).
- Only when the user explicitly asks for causes or background, write prose with the root cause and the fix approach.

```
update: document Cloudflare build npm version check in README
```

```
add: collapsible table of contents

- TableOfContents.astro のデスクトップ版に開閉ボタンを追加
- 開閉状態は html の .toc-collapsed クラスで持ち、@custom-variant で参照
- grid-template-rows/columns の fr 補間で折り畳みと本文幅の変化をアニメーション
- localStorage に保存し、BaseLayout の head インラインスクリプトで描画前に復元
```
