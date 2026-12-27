# AGENTS.md

Pobre Lingo: English-learning PWA with a pt-BR interface (React, Vite, Tailwind 4, `@juninmd/sonido`). Local-first: progress lives in `localStorage`. `server/` is an optional Node + Postgres API (progress sync and versioned content, **no AI**). Depth lives in `docs/development.md`.

## Commands

pnpm 8.14.3 only (`packageManager`), Node 22.22+.

```bash
pnpm install --frozen-lockfile
pnpm dev                          # Vite dev server
pnpm check                        # typecheck + lint + vitest: run before every PR
pnpm exec vitest run <path>       # one file or folder; vitest also covers server/
pnpm build                        # dist/ (web, PWA)
pnpm exec playwright test <name>  # e2e: builds and serves on port 5187
```

- `pnpm lint` prints about 75 warnings that already exist; only errors fail it.
- No browser from Playwright here? Point `launchOptions.executablePath` to an installed Chromium in a temporary config, and do not commit it.
- Desktop (Tauri, Windows): `pnpm tauri dev`, `pnpm build:desktop`, `pnpm tauri build`.
- README images: `pnpm build && pnpm preview --port 5187`, then `node scripts/capture-readme.mjs http://localhost:5187`. Before/after of a visual change: `scripts/capture-screens.mjs`.

## Map

| Path | What lives there |
|---|---|
| `src/app/` | `routes.ts` (route table), `Router`, `Layout`, `AppProviders`, `ShellExtras` (lazy search, mascot, install prompt) |
| `src/pages/` | one lazy chunk per route, `<Name>Page.tsx` |
| `src/components/` | UI by feature; `ui/` wraps Sonido and Radix; `shell/navTabs.ts` holds the four tabs |
| `src/lib/` | content data, storage helpers, `srs*.ts` (FSRS), `cloudSync/`, `ai/`, `league/`, `wordWheel/` |
| `src/styles/` | tokens, motion, shell, arcade; imported by `src/globals.css` |
| `config/`, `public/boot.js` | Vite config split; theme and preload before React |
| `server/` | sync and content API, own `package.json` |

## Rules

1. Check first whether the feature exists: there are 45+ routes, all in `src/app/routes.ts`.
2. New code files stay under 150 lines. Data modules are exempt.
3. Read and write progress through `src/lib/localStorage.ts`, keys prefixed `pobrelingo_`. New key: add it to `backupSchema.ts` when it is progress.
4. Interface text in pt-BR, study content in English (`*_pt` / `*_en` fields).
5. Never put user data or secrets in logs, tests or commits.

## Gotchas

- **Routes**: a static route must be in the ⌘K catalog (`src/components/common/searchData.ts`) and light a tab. `src/components/shell/coverage.test.ts` enforces it.
- **Base path**: GitHub Pages serves the app under `/pobre-lingo/` (`VITE_BASE`). Never hardcode `/`-rooted URLs; use `withBase()` from `src/lib/baseUrl.ts`, or `routeHref()` outside React Router. Pages sends no headers, so no CSP there.
- **Desktop**: `--mode desktop` (`IS_DESKTOP`) uses base `/`, a hash router and no PWA. Its CSP is in `src-tauri/tauri.conf.json`.
- **CSP**: `script-src 'self'`. No inline `<script>` in `index.html`; extend `public/boot.js`.
- **Sonido CSS** is imported per component in `src/styles/sonido.css`. Using a new component? Add its line there; `sonidoCss.test.ts` fails otherwise.
- **Sonido `Button`** has side padding and `overflow: hidden`. A round button with an icon needs `p-0`; a badge on its corner needs `overflow-visible`.
- **Tailwind v4**: `[data-theme=pobre-lingo]:` compiles to an empty `:is()` and does nothing.
- **Mobile**: fixed floating UI uses `.above-tabbar`, or it covers the bottom bar.
- **Sidebar**: `SidebarMenuButton` stays a plain element, never a wrapped `Button`.
- **Mascot**: render at multiples of 24 px. Never set `shape-rendering` in CSS on `svg`: it overrides the attribute. Animations use `steps()` and stop under reduced motion.
- **Tests**: `window.location` cannot be stubbed under `vmThreads`; go through `src/lib/pageReload.ts` and mock that module. Matchers come from `@testing-library/jest-dom/vitest`.
- **First load**: keep `curriculumData`, `coreVocabulary`, `grammarRules` and `three` out of the shell. See "Performance rules" in `docs/development.md`.
- **Cloud sync**: `plsync_*` keys stay outside `APP_STORAGE_PREFIXES`, or sync data leaks into backups. Never push an empty snapshot. A new storage key needs a merge rule in `src/lib/cloudSync/merge/rules.ts`.
- **AI**: runs in the browser only (Chrome Prompt API or WebLLM on WebGPU, via `useBrowserAi`). Without a provider the tutor and Mika say so, and the lesson coach falls back to script mode.
- **Word wheel**: keep the selected path in a ref (`useSyncedPath`); `pointerup` can arrive before the last `pointermove` re-render.
- **Server secret** (name only): `pobre_lingo_api_database_password` in `sops-master-secret`, needed before the first API deploy.
- **Not wired yet**: `src/lib/practice/*Extra.ts` have no importers; kept as content.

<!-- base-actions-main-policy -->
## GitHub Actions — padrão obrigatório (@main)

- Referencie as actions internas sempre pelo branch, nunca por SHA:
  - `uses: juninmd/base-actions/<action>@main`
  - `uses: juninmd/base-actions/.github/workflows/<arquivo>.yml@main`
- Não fixe `@<sha>` em `juninmd/base-actions`: a atualização é centralizada no
  `main` e passa a valer no próximo run.
- PRs cujos checks não iniciam por billing/spending limit são mesclados pelo bot central
  `juninmd/base-actions/.github/workflows/auto-merge-billing-blocked.yml`.
  Para impedir o merge automático de um PR, aplique a label `do-not-merge`.
