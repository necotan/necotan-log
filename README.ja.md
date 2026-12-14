<h1 align="center">necotan log.</h1>

<p align="center">
  <a href="README.md">English</a> | 日本語
</p>

<p align="center">
  <img src="public/necotan-log.png" width="120" alt="necotan log.">
</p>

<p align="center">
  写真・カメラ、愛車、月報など、日々のことを記録する個人ブログです。
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white">
  <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?logo=tailwindcss&logoColor=white">
  <img src="https://img.shields.io/badge/Cloudflare-Workers%20%2F%20R2-F38020?logo=cloudflare&logoColor=white">
  <br>
  <a href="https://necotan-log.com"><img src="https://img.shields.io/badge/Domain-necotan--log.com-000000?logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8+PHBhdGggZD0iTTEyIDJhMTQuNSAxNC41IDAgMCAwIDAgMjAgMTQuNSAxNC41IDAgMCAwIDAtMjAiLz48cGF0aCBkPSJNMiAxMmgyMCIvPjwvc3ZnPg=="></a>
</p>

## 技術スタック

- **Framework**: [Astro](https://astro.build/) (静的サイト) / [TypeScript](https://www.typescriptlang.org/)
- **Content**: Markdown (Content Collections、zod スキーマで検証)
- **Markdown Processing**: [Shiki](https://shiki.style/) / 自前の rehype プラグイン (YouTube 埋め込み、リンクカード、縦写真のペア表示、キャプション、撮影情報、記事の検査)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) (v4)
- **Fonts**: [Inter](https://fontsource.org/fonts/inter) / [Noto Sans JP](https://fontsource.org/fonts/noto-sans-jp) (Fontsource)
- **Icons**: [Lucide](https://lucide.dev/) (@lucide/astro)
- **Search**: [Pagefind](https://pagefind.app/)
- **Feeds & SEO**: [@astrojs/rss](https://docs.astro.build/en/recipes/rss/) / [@astrojs/sitemap](https://docs.astro.build/en/guides/integrations-guide/sitemap/)
- **Images**: Cloudflare R2 (写真の配信、astro:assets で最適化)
- **PWA**: Web App Manifest
- **Analytics**: Cloudflare Web Analytics
- **Hosting**: Cloudflare Workers (静的アセット)

## プロジェクト構成

```text
/
├── src/
│   ├── assets/           # ファビコン・PWAアイコン
│   ├── components/       # ArticleCard, Header, MobileMenu, SearchPanel, ImageViewer, TableOfContents など
│   ├── content/
│   │   └── blog/         # 記事本体
│   │       └── 2026/     # 例: 2026-08-01.md
│   ├── content.config.ts # 記事のフロントマタースキーマ(zod)
│   ├── layouts/          # BaseLayout, ArticleLayout
│   ├── lib/              # categories.ts, navigation.ts, rehypeEmbed.ts, rehypeArticleImages.ts, linkCard.ts など
│   ├── pages/            # ルーティング([...page](トップ・ページネーション), blog/[...slug], category/[category], tag/[tag], tags, archive, search, about, privacy, rss.xml, robots.txt, site.webmanifest, 404)
│   └── styles/           # global.css
├── public/
│   ├── _headers          # セキュリティヘッダ
│   ├── favicon.ico
│   ├── og-default.png    # heroImageのないページで使う既定のOGP画像
│   └── necotan-log.png   # このREADMEに表示するロゴ
├── .cache/
│   └── link-cards.json   # リンクカードのOGPキャッシュ
├── .github/
│   └── dependabot.yml    # npm依存パッケージの更新を出すDependabotの設定
├── .node-version         # ビルドに使うNode.jsのバージョン
├── astro.config.mjs
├── wrangler.jsonc        # Cloudflare Workersのデプロイ設定
└── package.json
```

## 記事の書き方

`src/content/blog/年/日付.md`(例: `src/content/blog/2026/2026-08-01.md`)の形でMarkdownファイルを追加する。年フォルダを跨いでも `content.config.ts` のglobパターンが再帰的に読み込むため、設定変更は不要。

URLはファイルパス(年フォルダ以下)がそのままスラッグになるため、公開後にファイルを移動・リネームするとURLが変わり既存リンクが404になる点に注意。

フロントマターは以下の通り。

```yaml
---
title: "記事タイトル"
description: "meta description・OGP・RSSで使う概要文"
pubDate: 2026-08-01
category: essay # (photo、life、essay)
tags: ["タグ1", "タグ2"] # /tag/[tag]/ ページ生成に使用する
heroImage: "https://images.necotan-log.com/..." # 一覧カード、OGP、検索結果のサムネイル(未設定の場合、カードはプレースホルダー、OGPは og-default.png になる)
showHeroImage: false # trueにすると記事ページの本文上部にもheroImageを表示する(デフォルトはfalse)
captionAlign: left # 任意。この記事の写真キャプションの既定の揃え方(left、center、right。未指定ならサイト全体の既定値の中央揃え)
gear: { camera: xt5, lens: xf18-55 } # 任意。撮影情報の既定の機材(「撮影情報」の節を参照)
exif: { DSCF9209: { focal: 55, f: 4, ss: 1/250, iso: 160 } } # 任意。ファイル名ごとの撮影情報
draft: false # trueにすると記事ページ自体を生成せず、一覧・RSSからも除外される
---
```

- カテゴリの定義・ラベルは [src/lib/categories.ts](src/lib/categories.ts)
- ナビゲーション項目は [src/lib/navigation.ts](src/lib/navigation.ts)

### 下書き

書きかけの記事は `src/content/blog/drafts/` に置く。このフォルダはgitignoreされているためコミットされず、`npm run dev` のときだけ一覧や `/blog/drafts/ファイル名/` に表示される。`npm run build` の出力には含まれない。

公開するときは、ファイルを `src/content/blog/年/` に移動してコミットする。

- 下書きはgitで管理されないため、ローカルにしか残らない
- `drafts/` フォルダ自体もgitに含まれないため、別の環境では自分で作成する
- 下書きもフロントマターのスキーマ検証の対象になる。必須項目が欠けていると `npm run build` と `npm run typecheck` が失敗する

### 記事の検査

- `description` は英語(ASCIIのみ)で書く。`content.config.ts` のスキーマがそれ以外を拒否し、`npm run typecheck` と `npm run build` が失敗する
- 写真の `alt` は空にする(`![](url)`)。写真がないと内容が伝わらない場合だけ説明を書く。`DSCF9935` のようなカメラのファイル名はスクリーンリーダーがそのまま読み上げるため、[src/lib/rehypeArticleCheck.ts](src/lib/rehypeArticleCheck.ts) がビルドを失敗させる
- 見出しは `##` から始め、レベルを飛ばさない。記事タイトルが `h1` のため、レベルが飛ぶと(`##` -> `####` や、本文が `###` から始まる場合)同じプラグインがビルドを失敗させる。本文の `#` は検出しないので、書かないよう注意する

### 縦写真のペア表示(image-grid)

Markdown画像のtitle記法でマーカー `vertical` を指定すると、rehypeプラグイン [src/lib/rehypeArticleImages.ts](src/lib/rehypeArticleImages.ts) が該当段落を `<div class="image-grid">` に変換する。

```md
![](https://images.necotan-log.com/... "vertical")
![](https://images.necotan-log.com/... "vertical")
```

- 変換条件：子要素が `<img>`(と空白テキスト)のみの `<p>` で、`<img>` がちょうど2つ、かつ両方の `title` が `vertical` であること。条件を満たさない段落は `<p>` のまま出力する。
- レイアウト：`global.css` の `.article-body .image-grid` で2カラムのCSS Gridにする(639px以下は1カラム)。
- 画像のみの `<p>` では、ツールチップとして表示されないよう `title="vertical"` を出力前に削除する。

### 画像のキャプション

画像の次の行にイタリック(`*...*`)の行を書くと、同じプラグインが該当段落を `<figure>` に変換し、その文字列を `<figcaption>` にする。

```md
![](https://images.necotan-log.com/...)
*キャプション*
```

- 画像とキャプションの間に空行を入れない。空行を入れると、別のイタリックの段落になる。
- `<figcaption>` には `<em>` の中身だけを移すため、キャプションは斜体にならない。中のリンクはそのまま残る。
- 縦写真のペアの後に書くと、2枚に対するキャプションになる(`image-grid` と `<figcaption>` 1つを `<figure>` で囲む)。
- スタイル：`global.css` の `.article-body figcaption`(`fg-muted`、小さめの文字)。

#### キャプションの揃え方

既定は中央揃え。次の指定で変更でき、より個別の指定が優先される。

1. キャプションごと：イタリックの直後に `{left}`、`{center}`、`{right}` を書く(例：`*キャプション*{right}`)。この指定は出力から削除される。
2. 記事ごと：frontmatter に `captionAlign: left`(または `center` / `right`)を書く。1 の指定がない、記事内のすべてのキャプションに効く。
3. サイト全体：`global.css` の `.article-body figcaption` の `text-align: center`。

- プラグインは 1 か 2 の指定があるときだけ `<figure>` に `caption-left` / `caption-center` / `caption-right` を付ける。サイト全体の既定値は CSS にだけ持たせる。
- それ以外の値(例：`{centre}`)はビルドエラーになる。frontmatter の値は `content.config.ts` のスキーマで検証する。

### 撮影情報(EXIF)

EXIFはファイルから読み取らない。カメラ、レンズ、撮影設定をfrontmatterに手で書くと、同じプラグインが写真の下に小さく表示する。

```yaml
gear: { camera: xt5, lens: xf18-55 } # 記事内の全写真の既定値(任意)
exif:
  DSCF9209: { focal: 55, f: 4, ss: 1/250, iso: 160 }      # キーは拡張子なしのファイル名
  DSCF0249: { lens: xf35, f: 2, ss: 1/1000, iso: 125 }    # レンズだけ上書き
  R0001234: { camera: gr3x, lens: null, iso: 200 }        # nullでレンズ名を出さない(レンズ一体型カメラ。gr3xは例で未登録)
```

- 機材のIDと表示名：[src/lib/gear.ts](src/lib/gear.ts)。機材を買い足したらここに1行足す。登録されていないIDはビルドエラーになる。
- 項目：`focal`(mm)、`f`、`ss`(`1/250` または `2` のような秒数)、`iso`。すべて任意で、書いていない項目は表示しない。`focal` は `gear.ts` で `zoom: true` のレンズのときだけ表示する(単焦点はレンズ名に焦点距離が入っているため)。
- 出力：`FUJIFILM X-T5 and XF18-55mmF2.8-4 R LM OIS` と `25mm, 1/1250 sec at F8, ISO 400` の2行からなる `<div class="photo-exif">`。
  - 1枚の写真：`<figcaption>` の中、キャプションの下。
  - 縦写真のペアや複数枚：どの写真の情報か分かるよう、各写真の直下(`<div class="image-item">`)。
- キャプションの揃え方(`captionAlign` や `{left}` など)に従う。
- `exif` に本文に無いファイル名があると、打ち間違いに気づけるようビルドエラーにする。
- `exif` に書いていない写真はこれまでどおり。

### 埋め込み・リンクカード

`embed` コードブロックにURLを1つ書くと、YouTubeは埋め込みプレーヤー、それ以外はOGPを取得したリンクカードに変換される。

````md
```embed
https://example.com/
```
````

リンクカードのOGPはビルド時に取得し、`.cache/link-cards.json` に保存する。本番ビルドは毎回クリーンな環境で走るため、このファイルもコミットしてローカルで取得した結果を使用する。

リンクカードを追加するときは、次の順に作業する。OGPの取得では、ビルドを実行したマシンのNode.jsが外部サイトのレスポンスを処理するため。

1. 追加するURLの取得先を検証し、運営元が明確で信頼できるドメインに限定する。
2. ローカルのNode.jsが `.node-version` のバージョン以上か確認してから、`npm run dev` か `npm run build` を実行する。
3. ビルドログに `[linkCard]` の警告が出ていないことを確認し、`.cache/link-cards.json` を記事と一緒にコミットする。

- 保存済みのURLは再取得しない。リンク先のOGPを取り直したいときは、該当エントリを削除してから再度ビルドする。
- 取得に失敗したURLは保存されず、ビルドログに `[linkCard]` の警告が出る。本番でも再取得を試み、失敗すればホスト名だけのカードになる。

次の3つは検討したうえで採用していない。

- favicon は表示しない。サイトごとに色の違うアイコンが並ぶのはモノトーンの方針に合わず、Google の favicon サービスを使うと閲覧のたびにリンク先のドメインが Google に送られる。
- カードは `rehypeEmbed.ts` で hast ノードとして組み立て、HTML 文字列では組み立てない。リンク先から取得した文字列のエスケープを、手書きではなくシリアライザに任せるため。
- og:image の `alt` は空にする。タイトルがカード内に表示されているので、同じ文言をスクリーンリーダーが2回読まないようにするため。

## Node.jsのバージョン

- ビルドに使うNode.jsのバージョンは `.node-version` で指定する。Cloudflare Workers Buildsはこのファイルを読んでNode.jsをインストールする。
- `package.json` の `engines` には、許可するバージョンの範囲(各系統のセキュリティ修正版以上)を書く。
- Node.jsのセキュリティリリースが出たら、`.node-version` と `engines`、ローカルのNode.jsを更新する。
- Cloudflare Workers Buildsの依存関係のインストールは、Node.jsと一緒に入るnpmではなく、ビルド環境のnpm(10.9.2、ビルドログで確認できる)で `npm clean-install` を実行する。ローカルのnpm(11系)で作ったlockfileが、このnpmでは不整合と判定されてビルドが失敗することがあるため、依存関係を更新したらpush前に `npx npm@10.9.2 ci --dry-run` を実行して確認する(`pre-commit` フックが実行する)。

## コマンド

| コマンド                   | 内容                                              |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | 依存関係のインストール                              |
| `npm run dev`             | ローカル開発サーバーを `localhost:4321` で起動        |
| `npm run build`           | `./dist/` に本番用サイトをビルドし、Pagefindで検索インデックスを生成 |
| `npm run preview`         | ビルド済みサイトをローカルでプレビュー                  |
| `npm run lint`            | ESLintを実行(warningも失敗扱い)                     |
| `npm run typecheck`       | 型・Astroファイルのチェック(`astro check`)           |

## Gitフック(変更をコミットする場合)

`.githooks/` のフックを、クローンごとに一度だけ有効にする。

```sh
git config core.hooksPath .githooks
```

- `pre-commit` は `npm run lint` と `npm run typecheck` を実行し、`src/assets/` と `public/` 以外の画像ファイルを拒否する。`package-lock.json` がステージされているときは `npx npm@10.9.2 ci --dry-run` も実行する
- `commit-msg` はコミットメッセージ1行目の書式を確認する

## 参考

- [Astro Docs](https://docs.astro.build)
