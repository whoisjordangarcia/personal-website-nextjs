# AGENTS.md

Rules and traps for any coding agent in this repo, one line each. Anything readable from the source stays there.
There is deliberately no `CLAUDE.md` (it would hide this file).

## What it is

jordangarcia.me: a terminal-themed personal site and blog. Next.js App Router hosted on **Vercel** (the
owner's choice; it stays there). No API and no database: it is all static pages.

## Commands

- Bun `1.5.0` (`packageManager`), never npm/yarn/pnpm (npm writes no `bun.lock`, so changes never land). Node from
  `.nvmrc` (26).
- `bun run dev` (`next dev`) · `bun run build` (`next build`) · `bun run start` (serve the build locally)
- `bun run typecheck` (TypeScript 7 `tsc --noEmit`) · `bun run lint` (oxlint `--deny-warnings`) ·
  `bun run format` / `format:check` (oxfmt) · `bun run knip`
- `bun run test:unit` (vitest + happy-dom) · `bun run test:coverage` (counts every `src` file) · no e2e suite yet
- `bun run prepr`

## Before committing / before a PR

- `bun install` sets `core.hooksPath=.githooks`; the pre-commit hook checks oxfmt + oxlint on **staged files only**,
  then runs the unit tests. Don't bypass it with `--no-verify`.
- Run `bun run prepr` before opening a PR (precommit, knip, typecheck, build).
- CI runs only the `check` job (typecheck, unit, build). Vercel builds every PR as a preview and deploys `main`
  from git; nothing in CI deploys.
- Conventional commits (`feat:`, `fix:`, `chore:`, `content:`, ...). Lint passing does not mean formatting passes.

## Config and secrets

- Server vars are set in the Vercel project; `src/env.js` validates them with zod
  at startup (in-house `src/lib/create-env.js`). Skip validation with `SKIP_ENV_VALIDATION=1`.
- `VERCEL_GIT_*` (status line) are set by Vercel on every deployment; `NEXT_PUBLIC_*` are inlined at build time.
- Locally, `.env*` and the shell. Never commit secrets or `.env*` files.

## Layout

- `src/app/` routes; `src/app/_components/` UI (agent and opencode skins, theme/font menu); the homepage text lives
  in `src/app/_components/agent/` and `opencode/`, not in markdown.
- `src/content/articles/*.mdx` articles (`src/lib/articles.ts`: frontmatter from the file, body as a compiled module).
- `src/lib/` helpers (security headers, env, git info, frontmatter).
- Tests sit next to the code as `*.test.ts(x)`; shell scripts in `scripts/`.

## Traps

- Articles are compiled to components at build time by `@next/mdx` (`next.config.js`; code highlighting
  included, plugins named as strings for Turbopack). Don't go back to evaluating MDX per request. Frontmatter is
  the flat `key: value` subset `src/lib/frontmatter.ts` parses; `remark-frontmatter` keeps it out of the body.
- Share cards and icons are static files made by `bun run og` (`scripts/og/`: `public/opengraph-image.png`,
  `public/og/**`, `public/icon-*.png`, `src/app/apple-icon.png`, `src/app/favicon.ico`). Re-run it after adding or
  retitling an article (`share-cards.test.ts` fails until you do); don't add a `next/og` route (it ships its WASM).
- SEO facts live in `src/lib/site.ts`; pages get canonical + Open Graph/Twitter cards from `pageMetadata()`
  (`src/lib/seo.ts`) and JSON-LD from `src/lib/json-ld.ts`. `/llms.txt` is built from the same data.
- Security headers live in `src/lib/security-headers.mjs` (wired in `next.config.js`). If a CSP `script-src` is
  ever added, allow `https://tally.sahgood.com` and the inline theme/font boot scripts.
- JSX text apostrophes: use `&rsquo;`/`&apos;`. Colors: Catppuccin CSS variables (`text-(--ctp-*)`).
- `bun install` in any worktree rewrites the **shared** `core.hooksPath`, which also changes the other worktrees.

## Owner-only actions

Stop and ask before: deploys, DNS, Vercel/GitHub account, project or token changes, setting secrets or Vercel env
vars (`DISCORD_WEBHOOK_URL`, `BILLING_TOKEN`), moving off Vercel, and merging to `main` (Vercel deploys `main`).
