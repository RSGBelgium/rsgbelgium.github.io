# RSG-Belgium Website

[![Deploy](https://github.com/RSGBelgium/rsgbelgium.github.io/actions/workflows/nextjs.yml/badge.svg)](https://github.com/RSGBelgium/rsgbelgium.github.io/actions/workflows/nextjs.yml)

The website of RSG-Belgium, the community of bioinformatics and computational biology students and young researchers in Belgium: **<https://rsg-belgium.org>**.

It is a static site built with [Next.js](https://nextjs.org) 15 (App Router, static export), React 19, TypeScript and Tailwind CSS 3. News posts and team profiles are Markdown files, and GitHub Actions publishes the site to GitHub Pages.

**Adding a news post or a team member?** Read the [content editing guides](guides/README.md). You don't need to know React or Next.js.

## Features

- Fully static site (`output: 'export'`), served by GitHub Pages: no server to maintain
- Content in Markdown with GitHub Flavored Markdown: tables, task lists, footnotes, automatic links
- Light and dark theme with WCAG AA colour tokens, and a theme switcher
- Accessible by design: one `<h1>` per page, a skip link, labelled navigation, descriptive links
- SEO: per-page titles and descriptions, canonical URLs, Open Graph images, `sitemap.xml`, `robots.txt` and an RSS feed (`/feed.xml`)
- Quality gate on every pull request: ESLint, Prettier, TypeScript, Jest, a content check and a check of the built site

## Color Palette

Colours are semantic **tokens** that switch between a light and a dark theme. The palette is one family: a warm white page, RSG blue as the one accent, the deep blue hero card with its two beam blues, and pink only in the hero's pulse; the dark theme keeps the card and turns the page near-navy. The tokens are CSS variables in `src/app/globals.css` (`:root` is the light theme, `.dark` the dark theme), turned into Tailwind colours in `tailwind.config.ts`. Every text/background pairing in the table passes WCAG AA, and `src/app/__tests__/tokens.test.ts` checks it on every `npm test`.

| Token                | Light     | Dark      | Use                                                                     |
| -------------------- | --------- | --------- | ----------------------------------------------------------------------- |
| `background`         | `#F7F7F4` | `#0A1328` | Page background                                                         |
| `surface`            | `#FFFFFF` | `#111C36` | Cards, the footer, menus                                                |
| `surface-muted`      | `#EEEEE8` | `#17233F` | Code blocks, table headers, quote panels                                |
| `border`             | `#E2E2DA` | `#24324F` | Dividers, card borders (also the default colour of `border` and `<hr>`) |
| `foreground`         | `#0D1830` | `#ECF0F8` | Body text                                                               |
| `foreground-muted`   | `#4B5468` | `#9DA9C4` | Dates, captions, roles                                                  |
| `primary`            | `#004AAD` | `#BBD3FF` | Filled buttons (RSG blue; light blue in the dark theme)                 |
| `primary-hover`      | `#00347D` | `#DCE8FF` | Hover colour of primary buttons                                         |
| `primary-foreground` | `#FFFFFF` | `#0D1830` | Text on primary                                                         |
| `link`               | `#004AAD` | `#9CC0FF` | Links                                                                   |
| `accent`             | `#004AAD` | `#4F86E0` | Decorative accent: borders, rings                                       |
| `accent-strong`      | `#004AAD` | `#9CC0FF` | Accent text, the keyboard focus outline                                 |
| `highlight`          | `#E1EAFB` | `#16305C` | Secondary buttons, info panels                                          |
| `sponsor`            | `#DCEFE0` | `#24453A` | The header's "Sponsor us" link (pastel green)                           |
| `sponsor-hover`      | `#C2E3CA` | `#2D5646` | Its hover colour, and its colour on the Sponsor page                    |
| `sponsor-foreground` | `#1E5631` | `#C5E8CF` | Its text (7.2:1 and 8.0:1; 6.2:1 on the hover colour)                   |
| `poster-start`       | `#FCE0E3` | `#FCE0E3` | Our event posters' gradient, behind the logo on news cards without one  |
| `poster-end`         | `#FEEEAD` | `#FEEEAD` | The gradient's other end (the logo's lettering on it: 13:1)             |
| `card`               | `#00347D` | `#00347D` | The home page's hero card                                               |
| `card-foreground`    | `#FFFFFF` | `#FFFFFF` | Text on the card                                                        |
| `beam`               | `#4F86E0` | `#4F86E0` | The card's light                                                        |
| `beam-light`         | `#BBD3FF` | `#BBD3FF` | The light's peaks; accent text on the card                              |
| `pulse`              | `#E385EC` | `#E385EC` | Pink, only on the hero shader's beat                                    |
| `data-1`             | `#1A1A1A` | `#1A1A1A` | Data figures only (Belgium's black)                                     |
| `data-2`             | `#F2C200` | `#F2C200` | Data figures only (yellow)                                              |
| `data-3`             | `#E0312B` | `#E0312B` | Data figures only (red)                                                 |

- **Use the tokens, not fixed colours.** Write `bg-surface text-foreground`, not `bg-white text-gray-900 dark:bg-slate-800 dark:text-white`. The tokens change with the theme, so components don't need `dark:` classes. Opacity modifiers work, e.g. `bg-highlight/50`.
- The class names follow the token names: `bg-background`, `bg-surface`, `bg-surface-muted`, `border-border`, `text-foreground`, `text-foreground-muted`, `bg-primary`, `hover:bg-primary-hover`, `text-primary-foreground`, `text-link`, `border-accent`, `text-accent-strong`, `bg-highlight`, `bg-sponsor`, `text-sponsor-foreground`, `from-poster-start to-poster-end`, `bg-card`, `text-card-foreground`, `bg-beam`, `text-beam-light`, `bg-pulse`, `bg-data-1` to `bg-data-3`.
- **Pink and the data colours have one place each.** `pulse` is for the hero shader's heartbeat, `data-1` to `data-3` for data figures such as the alignment on the hero's paper. Nothing else uses them.
- **Glass:** `glass` and `glass-border` (dark tinted glass, the nav pill over the hero card) and `frost` and `frost-border` (light frosted glass, the hero's button) are complete colours with their alpha built in, the same in both themes: use them without an opacity modifier. The recipes are the `.glass` and `.frost` classes in `globals.css`: blur and saturation only, with a solid fallback where `backdrop-filter` is unsupported. `.grain` lays fine film grain over a positioned element (the hero card).
- **For scripts:** `--card`, `--beam`, `--beam-light`, `--pulse` and `--data-1` to `--data-3` hold the same colours as hex (`#00347d`), for code that reads them with `getComputedStyle`, such as the hero shader.
- Buttons: use `src/components/Button.tsx` with `variant="primary"`, `"secondary"`, `"outline"`, `"inverse"` (frosted glass with white text, for the hero card) or `"paper"` (white with deep blue text, for the other deep blue cards). Buttons are pills in IBM Plex Sans; the variant colours are the `.button-*` classes in `globals.css`.
- Pages are built from cards on the page background, never from lines between rows of text: `.page-card` (a white card, dark navy in the dark theme), `.ground-card` (the deep blue card with white text and grain, for the one card on a page that should stand out) and `.poster-mat` (the muted ground a poster stands on, `src/components/CardPicture.tsx`). Blocks with `data-reveal=""` fade into place the first time they scroll into view, except under reduced motion. The classes are at the end of `globals.css`.
- Type: Source Serif 4 for headings (`font-serif`, the default for `h1` to `h3`), IBM Plex Sans for text and buttons (`font-sans`, the body font), IBM Plex Mono for labels, captions and data (`font-mono`). All three are loaded with `next/font` in `src/app/layout.tsx`.
- The theme is set by [next-themes](https://github.com/pacocoursey/next-themes), which puts `class="dark"` on `<html>`; visitors choose Light, System or Dark from the theme menu in the nav. Only use `dark:` for what a token can't do, such as swapping an image.
- To change a colour, edit its value under both `:root` and `.dark` in `globals.css` (as RGB channels, e.g. `0 74 173`, and the hex copy if it has one) and run `npm test`: the token test checks at least 4.5:1 for text and 3:1 for the focus outline and filled buttons.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) **26**, the current Active LTS release. The version is in [`.nvmrc`](.nvmrc): with [nvm](https://github.com/nvm-sh/nvm) or [fnm](https://github.com/Schniz/fnm), run `nvm use` or `fnm use` in the repository. npm comes with Node.js.
- [Git](https://git-scm.com).

### Installation

```bash
git clone https://github.com/RSGBelgium/rsgbelgium.github.io.git
cd rsgbelgium.github.io
npm ci          # install the exact versions from package-lock.json
npm run dev     # start the development server
```

Open <http://localhost:3000>. Pages reload when you save a file.

No environment variables or `.env` files are needed.

## Scripts

| Command                   | What it does                                                                                                                 |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`             | Development server at <http://localhost:3000>, with hot reload.                                                              |
| `npm run build`           | Builds the static site into `out/` (`next build`).                                                                           |
| `npm run lint`            | ESLint with the Next.js core-web-vitals and TypeScript rules. Fails on any warning. `npm run lint:fix` fixes what it can.    |
| `npm run format`          | Formats the code with Prettier. `npm run format:check` only checks (CI runs this).                                           |
| `npm run typecheck`       | Type-checks the app and the tests (`tsc --noEmit`).                                                                          |
| `npm test`                | Runs the Jest tests. `npm run test:watch` re-runs them on save; `npm run test:ci` adds a coverage report in `coverage/`.     |
| `npm run check:content`   | Checks the posts and team profiles in `content/` (see below).                                                                |
| `npm run optimize:images` | Shrinks the images in `public/images/` and converts them to WebP, updating their links (see below).                          |
| `npm run check:assets`    | Checks the files in `public/`: no unused files, size budget, file names (see below).                                         |
| `npm run check:site`      | Checks the built site in `out/` with html-validate and linkinator (run `npm run build` first; see below).                    |
| `npm run ci`              | Everything CI runs, in the same order: lint, format check, type check, tests, content check, asset check, build, site check. |

To preview the exported site as GitHub Pages will serve it, run `npm run build` and then `npx serve@latest out`. (`next start` does not work with a static export.)

## Quality checks

Every check runs in CI on each pull request; run `npm run ci` to run them all locally before you push.

### Linting and formatting

- **ESLint** ([`eslint.config.mjs`](eslint.config.mjs)) uses `eslint-config-next`'s `next/core-web-vitals` and `next/typescript` presets. Warnings fail the check, so fix them or, if a rule really doesn't apply, disable it for that line with a comment that says why.
- **Prettier** ([`.prettierrc.json`](.prettierrc.json)): double quotes, semicolons, 100 characters per line. `content/` and `guides/templates/` are never reformatted ([`.prettierignore`](.prettierignore)), because reformatting Markdown can change how a post renders. Set your editor to format on save with Prettier, or run `npm run format` before committing.
- [`.editorconfig`](.editorconfig) sets UTF-8, LF line endings and two-space indentation in most editors.
- The commit that first applied Prettier to the whole repository is listed in [`.git-blame-ignore-revs`](.git-blame-ignore-revs). GitHub's blame view skips it; locally, run `git config blame.ignoreRevsFile .git-blame-ignore-revs` once.

### Tests

[Jest](https://jestjs.io) with [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/), set up with `next/jest` ([`jest.config.mjs`](jest.config.mjs)). Tests live next to the code in `__tests__/` folders.

- Components and pages render in jsdom. Async server components (the homepage, `/news`, `/organization`, news posts) are awaited and their result is rendered, with `@/lib/api` mocked.
- Server-side code (`src/lib/`, the RSS feed, the sitemap) runs in Node.js: those files start with a `@jest-environment node` comment. The content loader is tested against small fixture folders, never against the real `content/`.
- Prefer queries by role and accessible name (`getByRole("link", { name: "..." })`): they test what visitors and screen readers get.

### Content check

`npm run check:content` ([`scripts/check-content.mjs`](scripts/check-content.mjs)) reports problems in `content/` as `file:line` with a fix:

- **News posts:** valid front matter; `title` and `date` set; the date in quotes, as `"YYYY-MM-DD"` or `"YYYY-MM-DD HH:mm"`; `coverImage`, `cardImage` and every `/images/...` or `/assets/...` link or image exists in `public/`; `/news/...` links point to existing posts and other internal links to existing pages or files; no relative or mistyped links; no Liquid (`{{ }}`, `{% %}`) or kramdown (`{: }`, `{#id}`) syntax; no "fancy" Unicode letters; no raw `<h1>`; a `title` on every `<iframe>`; no link texts like "here" or "read more".
- **Team profiles:** `name` set; `linkedin`/`orcid`/`researchgate` empty or `https://` URLs; `image` empty or an existing file; `order` set, and the profiles numbered 1 to n (each number once, no gaps).
- **Privacy:** no e-mail addresses or phone numbers in team profiles, and no spreadsheets or data exports (`.csv`, `.xlsx`, `.ods`, ...) tracked by git: board registries and registration exports contain personal data and must never be committed.

### Images and the asset check

The site is a static export with `images.unoptimized` ([`next.config.js`](next.config.js)): nothing resizes or converts images at build time, and visitors download the files in `public/` exactly as they are. Images are therefore optimised **at the source**, before they are committed:

- `npm run optimize:images` ([`scripts/optimize-images.mjs`](scripts/optimize-images.mjs), with [sharp](https://sharp.pixelplumbing.com)) turns the JPEG, PNG and WebP files in `public/images/` upright (EXIF), scales them down to at most 1600 px on the long side (team photos 600 px), strips their metadata (camera, GPS location) and saves them as WebP at quality 80. A post's `coverImage` is also its link preview, so cover images are saved as JPEG instead. SVGs that embed photos are rendered to WebP; plain drawings such as logos stay SVG. Converted originals are deleted and every link to them (in `content/`, `src/`, `guides/`, this README and `public/`) is updated. It also generates all favicons in `public/favicon/` from `public/favicon/favicon.svg`, including a 16/32/48 px `favicon.ico`. Optimised files are left alone: running it twice changes nothing the second time. `src/app/opengraph-image.png` (the default link preview) stays a PNG.
- `npm run check:assets` ([`scripts/check-assets.mjs`](scripts/check-assets.mjs)) fails on any file in `public/` that nothing links to (matched by URL path, with the exact upper/lower case; links in tests don't count), on raster images over **300 KB** and SVGs over **100 KB** (PDFs and calendar files are exempt), and on `/images/`, `/assets/` or `/favicon/` paths in the code that are not files. Before that, [ls-lint](https://ls-lint.org) ([`.ls-lint.yml`](.ls-lint.yml)) checks the file names: lower-case extensions of the allowed file types, and only letters, digits, `-` and `_` (no spaces). `npm run check:assets -- --list` prints every file with its size and where it is used. After optimisation the largest image is about 180 KB.
- In posts, every image gets `loading="lazy"` and `decoding="async"`, and local images also get their `width` and `height`, read from the file at build time ([`src/lib/image-size.ts`](src/lib/image-size.ts)), so pages don't jump while images load.

### Site check

`npm run check:site` checks every page in `out/` after a build, with two libraries:

- [html-validate](https://html-validate.org) ([`.htmlvalidate.json`](.htmlvalidate.json)): exactly one `<h1>` and no skipped heading levels, one `<main>`, `alt` on every image, a `title` on every iframe, no duplicate ids.
- [linkinator](https://github.com/JustinBeckwith/linkinator) ([`linkinator.config.json`](linkinator.config.json)): every internal link, image and `#anchor` resolves. It serves `out/` itself; extensionless URLs such as `/news` are checked as `/news.html`, as GitHub Pages serves them. External links are not fetched.

The skip link coming first is a unit test (`src/app/__tests__/layout.test.tsx`); leftover template syntax and generic link texts are caught earlier, in the markdown, by the content check.

## CI/CD

GitHub Actions workflows live in [`.github/workflows/`](.github/workflows/).

**On every pull request**, [CI](.github/workflows/ci.yml) runs on Node.js from `.nvmrc`: `npm ci`, lint, format check, type check, tests with coverage, content check, asset check, build (with the Next.js build cache) and site check. The built site is attached to the run as the `site` artifact, so reviewers can download and look at it. A new push to the pull request cancels the outdated run. CI can also be started by hand from the Actions tab.

**On every push to `main`** (a merged pull request), [Deploy to GitHub Pages](.github/workflows/nextjs.yml) runs the same CI first. Only when it passes does it take the `site` artifact that CI built and checked, and publish exactly those files to GitHub Pages. One deployment runs at a time.

**Dependabot** ([`.github/dependabot.yml`](.github/dependabot.yml)) opens weekly pull requests for npm packages and GitHub Actions: minor and patch updates grouped into one pull request, major updates separately. Majors that need a planned migration (Next.js, eslint-config-next, ESLint, TypeScript, Tailwind CSS) are skipped.

Maintainers: in the repository settings, protect `main` with a rule that requires the "Lint, test, build and check" status check (from CI), so that nothing that fails it can be merged.

## Deployment

The site is deployed to GitHub Pages **only** by the [Deploy to GitHub Pages](.github/workflows/nextjs.yml) workflow, on every push to `main`. There is no manual deploy step and no deploy script.

- Repository settings → Pages → Source must be **GitHub Actions**. The custom domain `rsg-belgium.org` is set there too; the site needs no `basePath`.
- `next build` writes the static site to `out/` (`output: 'export'` in [`next.config.js`](next.config.js)). Everything is rendered at build time: there are no API routes or server-side features at runtime, and images are served as they are (`images.unoptimized`).
- A failed deployment can be re-run from the Actions tab, or started by hand with "Run workflow" on `main`.
- The old `gh-pages` branch (from the former `npm run deploy` with the `gh-pages` package) is no longer used. A maintainer can delete it.

## Project structure

```text
content/
  news/              News posts and event announcements (Markdown); the file name is the URL
  organization/      Team member profiles (Markdown), one file per person
guides/              Guides and templates for content editors: start here to add content
public/              Static files served as they are: images/, assets/ (PDFs, calendar files), favicon/
scripts/             check-content.mjs, check-assets.mjs, optimize-images.mjs and their shared helpers (lib/)
src/
  app/               Next.js App Router: pages, the root layout, feed.xml, sitemap and robots
    _components/     Components of the site's layout and posts (header, footer, post body, ...)
  components/        Reusable components (Button, HeroSection, TeamMemberCard, ...)
  interfaces/        TypeScript types for posts, members and authors
  lib/               Content loader (api.ts), Markdown to HTML, excerpts, contact channels, constants
.github/             CI and deploy workflows, Dependabot
```

Configuration lives in the root: `next.config.js`, `tailwind.config.ts`, `postcss.config.js`, `tsconfig.json`, `eslint.config.mjs`, `.prettierrc.json`, `jest.config.mjs` and `jest.setup.ts`. `out/`, `.next/`, `coverage/` and `node_modules/` are generated and git-ignored.

## Accessibility

Pages are written to work with a keyboard and a screen reader: semantic HTML, one `<h1>` per page, a "Skip to main content" link, a mobile menu that is a proper disclosure button, visible focus rings, decorative images hidden from screen readers and links that say where they go. The site check enforces the basics on every build; for bigger changes, also test with a keyboard and run an audit such as Lighthouse.

## Contributing

1. Create a branch from an up-to-date `main`. Nobody commits to `main` directly.
2. Make your change. Content editors: follow the [content editing guides](guides/README.md).
3. Run `npm run ci` (or at least `npm run check:content` for content-only changes). If you added images, run `npm run optimize:images` first.
4. Add files by name (`git add path/to/file`), not with `git add .`, so that you never commit unrelated or private files, and never commit personal data such as member lists or registration exports.
5. Push the branch and open a pull request. CI checks it, and another board member reviews it. Once it is merged, the site is deployed automatically.
