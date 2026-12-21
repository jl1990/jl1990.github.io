# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager is **pnpm** (lockfile is `pnpm-lock.yaml`).

- `pnpm dev` — start the Astro dev server
- `pnpm build` — runs `astro check` (type-check) then `astro build` to `dist/`
- `pnpm preview` — preview the production build
- `pnpm astro -- <cmd>` — pass-through to the Astro CLI

There is no test runner and no separate lint step; type errors surface through `astro check` during build.

## Deployment

Pushes to `main` deploy to GitHub Pages via `.github/workflows/deploy.yml` using `withastro/action@v5` (Node 24, pnpm). The deployed `site` URL is set in `astro.config.mjs` and is used by `astro-robots-txt` — update it there if the canonical host changes.

## Architecture

Astro 7 static site with one page in two languages: English at `/` (`src/pages/index.astro`) and Spanish at `/es/` (`src/pages/es/index.astro`). Both render `src/components/HomePage.astro`. Everything renders at build time; there is no SSR adapter and no client framework — only `.astro` files plus one small `<script>` in `Header.astro`.

- **TypeScript:** pinned to v6 because `astro check` does not support TypeScript 7 yet. Do not bump the major until it does.
- **pnpm build scripts:** `pnpm-workspace.yaml` allows the install script of `sharp`; recent pnpm fails the install without it.
- **Styling:** Tailwind v4 through the Vite plugin (`@tailwindcss/vite` in `astro.config.mjs`). There is no `tailwind.config.*`; everything is in `src/styles/global.css`: the colour tokens (`--bg`, `--surface`, `--ink`, `--muted`, `--line`, `--accent`), their Tailwind names (`bg-bg`, `text-ink`, `text-muted`, `border-line`, `text-accent`…) and the `link` and `label-mono` utilities. Use the tokens instead of raw palette classes so both themes keep working.
- **Themes:** tokens are declared with `light-dark()`, so they follow `color-scheme`. The default is the system preference. The header toggle overrides it by rewriting `<meta name="color-scheme">` and storing the override in `localStorage["color-scheme"]`; an inline script in `Layout.astro` reapplies it before first paint. Do not add a `.dark` class or `dark:` variants.
- **i18n:** `src/i18n.ts` holds the locale list, the `Localized` type (`{ en, es }`), `homePath()` and `formatPeriod()`. Components read the locale with `toLocale(Astro.currentLocale)`. The locale list is duplicated in `astro.config.mjs` (`i18n` and the sitemap options). `404.astro` is a single bilingual page because GitHub Pages serves one `404.html`.
- **Path alias:** `@/*` resolves to `src/*`. Prefer `@/components/...` over relative paths.
- **Layout:** `src/layouts/Layout.astro` wraps every page with `Header`, `Footer`, the SEO tags and JSON-LD. Pass `translated` for pages that exist in every locale so hreflang alternates are emitted.
- **Content as data:** Page content lives inline as `const` arrays inside the relevant component (e.g. `EXPERIENCE` in `Experience.astro`, `navItems` in `Header.astro`), with every user-facing string as a `Localized` pair. Longer prose (`Hero.astro`, `AboutMe.astro`) branches on the locale in the template. There is no CMS or content collection — edit in place, and always fill in both languages.
- **Shared constants:** `src/constants.ts` exports `EMAIL`, `LINKEDIN`, `GITHUB`. Reuse these instead of re-hardcoding contact details.
- **Navigation:** there is no client router. Page-to-page transitions use native cross-document view transitions (`@view-transition` in `global.css`), so scripts run once per page load and need no teardown.
