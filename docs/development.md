# Pobre Lingo — Development guide

English learning PWA with a pt-BR interface (grammar rules, exercises, games, dictionary, dashboard). Local-first: all progress lives in the browser's localStorage and works offline (installable PWA). Optionally it syncs to a small API (`server/`, Postgres in the k8s cluster) with no accounts: a secret sync code identifies the data.

- **AI tutor**: runs in the browser. Uses Chrome's built-in Prompt API when available, otherwise the open model via WebLLM (WebGPU). See `src/lib/ai/selectProvider.ts`.
- **Conversa com a Mika** (`/buddy`): personagem VRM 3D (three + `@pixiv/three-vrm`, chunk `three` carregado sob demanda) que puxa assunto, conversa ~4 turnos e se despede com "Bye! Tchau!". A IA roda **no navegador** (Prompt API do Chrome ou WebLLM/WebGPU), como o tutor; a correção ao vivo usa as regras locais de interferência do português. Modelo VRM: `VITE_VRM_URL` em build (padrão: amostra do pixiv/three-vrm) ou upload na página; falha de WebGL/VRM cai no mascote pixel art.
- **Fonts**: Inter (text), Bricolage Grotesque (headings) and Silkscreen (pixel numbers and badges) are self-hosted (`@fontsource*`, latin subsets, `src/styles/fonts.css`); no request to Google Fonts.
- **Navigation**: four tabs (`src/components/shell/navTabs.ts`): Hoje `/`, Aprender `/learn`, Jogar `/arcade`, Eu `/me`. A bottom bar on phones, a slim rail from `md` up; Ctrl/⌘+K searches every screen. `src/components/shell/coverage.test.ts` fails if a route has no way in.
- **Analytics**: LogRocket, started only with user consent (`src/lib/analyticsConsent.ts`).
- **Deploy**: GitHub Pages (`.github/workflows/pages.yml`, see "GitHub Pages" below). The API image is built by `.github/workflows/api-image.yml`; its manifests live in `juninmd/app-charts` (`pobre-lingo-api/`).

## Desktop (Tauri 2, Windows)

App desktop em `src-tauri/` (Rust), mesmo front do site. Pré-requisitos: Rust estável e o WebView2 (já vem no Windows 11).

| Command | What it does |
|---------|--------------|
| `pnpm tauri dev` | Abre o app com o Vite em `--mode desktop` (porta 5173) |
| `pnpm build:desktop` | `vite build --mode desktop` para `dist/` |
| `pnpm tauri build` | Instalador NSIS (por usuário, sem admin) |

- **Modo desktop** (`src/lib/platform.ts`, `config/target.ts`): base sempre `/` (ignora `VITE_BASE`), sem service worker/manifest/404.html, roteador por hash (`createHashRouter`) porque o Tauri não reescreve rotas, e sem convite de instalação do PWA. Para navegar a uma rota fora do React Router use `routeHref()`, nunca `withBase()` direto.
- **Casca nativa** (`src-tauri/src/shell.rs`): fechar a janela só a esconde (o app segue na bandeja, e o motor de lembretes em JS continua rodando com a janela escondida); instância única; bandeja com Abrir, Revisar agora (N cards), Capturar palavra e Sair; atalho global `Ctrl+Alt+D` abre o diálogo de captura com o texto da área de transferência; início com o Windows (`--minimized`). Eventos Rust→JS: `desktop://navigate` e `desktop://capture` (`DesktopBridge`).
- **Notificações no desktop**: `showBrowserNotification` usa toast nativo (`tauri-plugin-notification`) quando a janela não está em foco. Limitação conhecida: no Windows o plugin não entrega evento de clique no toast; o caminho para abrir o app é a bandeja.
- **Auto-update e release**: `tauri-plugin-updater` lê `latest.json` do último release do GitHub e confere a assinatura (chave pública em `tauri.conf.json`; a privada nunca entra no repo). Para publicar: alinhe a versão em `package.json`, `src-tauri/Cargo.toml` e `tauri.conf.json`, e empurre a tag `vX.Y.Z`; `release-desktop.yml` gera o instalador e o `latest.json`. Requer o segredo `TAURI_SIGNING_PRIVATE_KEY`. A UI fica em Ajustes (`DesktopUpdateCard`) e só instala com confirmação.
- **CSP**: fica em `src-tauri/tauri.conf.json` (`app.security.csp`). Toda API nova chamada pelo front precisa entrar no `connect-src`.
- **Dados**: o localStorage do WebView2 é de outra origem que o do site. Para trazer o progresso, exporte o backup no site e importe no app (Ajustes > Dados).
- Código nativo e imports de `@tauri-apps/*` ficam isolados e carregados com `import()` dinâmico atrás de `IS_DESKTOP`, para o bundle web não carregar nada do Tauri.

## Stack

Versions as declared in `package.json`:

- React `^19.3.0`, react-dom `^19.3.0`
- react-router-dom `^7.18.4`
- Vite `^8.3.4`, vite-plugin-pwa `^2.0.0`
- TypeScript `^7.0.2` (native compiler: `tsc` has no programmatic JS API until 7.1)
- Tailwind CSS `^4.3.3`, Radix UI and shadcn-style components in `src/components/ui/`
- `@mlc-ai/web-llm` `0.2.85` (pinned), `ts-fsrs` `5.4.2` (pinned)
- Biome `2.5.15`, Vitest `^5.0.3`, jsdom `^30.1.2`, Playwright `^1.64.0`
- Node 22.22.2 or newer (jsdom 30); CI builds with Node 22
- Package manager: pnpm (`packageManager`: `pnpm@8.14.3`). Do not use npm or yarn.

## Scripts

| Command | What it does |
|---------|--------------|
| `pnpm install` | Install dependencies (CI uses `--frozen-lockfile`) |
| `pnpm dev` | Vite dev server (default port, no custom `server` config) |
| `pnpm build` | `vite build` to `dist/` (no separate `tsc` step) |
| `pnpm preview` | Serve `dist/` |
| `pnpm lint` | `biome check src/ config/` |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm check` | typecheck, lint and tests in one go |
| `pnpm test` | Vitest in watch mode |
| `pnpm test:run` | Vitest, single run (used by CI) |

E2E: `pnpm exec playwright test`. `playwright.config.ts` sets `webServer` to run `vite build` and then `vite preview --port 5187 --strictPort`, so specs always run against the production bundle. Projects: `chromium` (Desktop Chrome) and `Mobile Chrome` (Pixel 5). Specs live in `tests-e2e/`.

PWA icons: `node scripts/generate-pwa-icons.mjs` regenerates the PNGs in `public/` from `public/pwa-512x512.svg` (needs the Playwright Chromium install).

CI (`.github/workflows/verify.yml`, triggers on `master`, but its job is switched off with `if: false`): `pnpm install --frozen-lockfile`, `pnpm exec tsc --noEmit`, `pnpm exec biome lint src/`, `pnpm run build`, `pnpm run test:run`. It does not run e2e.

## Liga semanal

- `src/lib/league/`: `week.ts` (segunda a domingo, fuso local), `divisions.ts` (10 divisões e faixas), `ghosts.ts` (rivais determinísticos por semana+divisão), `standings.ts`, `state.ts` (fecha semanas pendentes) e `xpLedger.ts`.
- Chaves: `pobrelingo_league_state` (divisão, semana atual, até 12 resultados) e `pobrelingo_league_xp` (XP por semana, últimas 26).
- `GamificationContext.addXp` grava no livro-caixa semanal; a liga só lê. Os rivais são simulados: o ranking é reproduzível e funciona offline.
- Sem XP na semana a divisão não muda (sem rebaixamento por inatividade). O botão `Ver liga` fica na Hoje e em `/league`.

## Content API

Conteúdo curto versionado no Postgres. O app nunca depende da API para abrir a prateleira: o pacote inicial está em `content/starter-pack.json` e entra no bundle.

- Tabela `content_items` (id, kind, level, title, body jsonb, version, updated_at) criada por `createContentStore().init()`.
- `GET /v1/content?since=N` devolve `{ version, items }` com só o que mudou; `since` inválido dá 400. Público, sem login, com limite por IP.
- Publicar: `DATABASE_URL=... node server/seedContent.mjs` (lê o JSON, valida e grava uma versão nova).
- Cliente: `src/lib/contentPacks/` (cliente HTTP, cache em `pobrelingo_content_cache`, merge bundle → cache → servidor) e `useContentShelf`. Tela em `/content`.
- `server/content.mjs` concentra o contrato (`CONTENT_KINDS`, `CONTENT_LEVELS`, validação e `parseSince`).

## IA (somente navegador)

- `src/lib/ai/selectProvider.ts` prefere o Chrome embutido (Prompt API/Gemini Nano) e cai no WebLLM/Qwen2.5 via WebGPU. `useBrowserAi` centraliza detecção, carregamento (com progresso) e resposta.
- Tutor (`/tutor`), Mika (`/buddy`) e aula de conversa (`/coach`) usam esse caminho. Sem IA local, o tutor e a Mika mostram indisponível e a aula cai no modo roteiro.
- A correção ao vivo da Mika usa `findIssues` (regras locais), sem rede.
- O servidor não tem rotas de chat nem chave de modelo: só progresso e conteúdo.

## Artigos de leitura

- `src/lib/articles/`: 8 artigos de não ficção (A2–C1), cada um com resumo, dica de estudo, glossário e quiz.
- Tela `/articles` (lista por nível) e `/articles/:articleId` (leitor): tradução opt-in, palavras clicáveis (`LibraryParagraph`), glossário com SRS, TTS e quiz.
- Progresso em `pobrelingo_articles` guarda o melhor resultado por artigo; XP: 20 na primeira conclusão, 5 ao repetir.
- Conteúdo com fatos conferidos em fontes públicas e linguagem graduada; ver `docs/research/articles.md`.

## Integração das features novas

- XP: aula de conversa (+25), teste de vocabulário (+25) e histórias (+30/+15) chamam `GamificationContext.addXp`, que grava no livro-caixa da liga (`pobrelingo_league_xp`). Nada de XP paralelo.
- Relatório da aula: o radar de quatro eixos usa o `RadarChart` do `@juninmd/sonido` (>= 2.44), com tabela acessível do design system.
- Plano do dia (`DailyPlanCard`, na Hoje): lê o último resultado de cada feature do armazenamento local e aponta para `/coach`, `/stories`, `/content` e `/word-test`, com o resumo da liga no rodapé.

## Progress sync API

Opt-in, from Settings > Sincronização na nuvem. The browser keeps working offline; sync only moves the same snapshot that the file backup uses (`collectBackupData`).

- `VITE_API_URL` (build time) sets the API base URL; defaults to `https://pobre-lingo-api.antonio-code.duckdns.org`. Set it to an empty string to hide the feature.
- Client: `src/lib/cloudSync/` (`client.ts` HTTP, `engine.ts` reconcile, `merge/` rules per key, `ancestor.ts` common base, `receipts.ts` send receipts, `meta.ts` sync code and last-synced version). `useBackgroundSync` (mounted in `Layout`) syncs on open and on focus; on `online`, on leaving the app and every 5 min it runs in quiet mode, which never merges, because merging reloads the page. `plsync_*` keys are outside the backup prefixes on purpose.
- Two devices: a version number gives optimistic concurrency. When both sides changed, sync does a three-way merge against the last snapshot they shared (`plsync_base`): counters add what each side gained, card lists join by id (latest review wins, a deletion holds unless the other side reviewed the card since), sets join. Without a known base nothing is deleted and counters keep the larger value, so study time is never counted twice.
- Every key the app stores needs a rule in `merge/rules.ts` (`rules.test.ts` fails otherwise). A key without one, changed on both sides, falls back to the manual cloud-vs-device choice.
- Lost responses: each PUT carries a receipt (`pobrelingo_sync_receipts`, device to send id) inside the snapshot, and the device remembers what it sent (`plsync_pending`). If the answer never came, the receipt in the cloud says whether that send counted. An empty local state is never pushed.
- Server: `server/` (Node 22, `pg`). Run with `DATABASE_URL=postgres://... node server/index.mjs` (`PORT`, `ALLOWED_ORIGIN` optional — defaults to `*`, set it to the deployed front-end origin in production; `TRUSTED_PROXY_HOPS`, default 1, is how many reverse proxies append to `X-Forwarded-For` and is used for the per-IP rate limit of `/v1/content`). The client-written leftmost `X-Forwarded-For` entries are never trusted as the rate-limit key. Table `progress` is created on start; only the SHA-256 of the sync code is stored.

| Method | Path | Notes |
|--------|------|-------|
| GET | `/health` | Pings the database |
| GET | `/v1/progress` | `Authorization: Bearer <code>`; 404 if none |
| PUT | `/v1/progress` | `{ data, baseVersion }`; 409 with `current` on version mismatch |
| DELETE | `/v1/progress` | Removes the snapshot |
| GET | `/v1/content` | `{ version, items }` com só o que mudou; ver "Content API" |

A IA do app (tutor, Mika e aula de conversa) roda **somente no navegador** (`src/lib/ai/`); o servidor não guarda prompts nem chaves de modelo.

Server tests run with the rest (`pnpm test:run`, `server/*.test.mjs`).

## Layout

```
index.html          static app shell (painted before JS) + boot.js
public/boot.js      saved theme and home-route preload, before first paint (external: CSP forbids inline scripts)
config/             build config split out of vite.config.ts: chunks.ts, pwa.ts, preloadHomeRoute.ts
src/
  main.tsx          entry; AppProviders + Router
  app/              app shell: AppProviders, Router, routes.ts (route table), Layout, ShellExtras (lazy search, mascot, install prompt)
  pages/            route components, one lazy chunk each; every file is `<Name>Page.tsx`
  components/       feature folders (dashboard, charts, exercises, layout, ...); ui/ is vendored shadcn
  contexts/         ThemeContext, GamificationContext, NotificationContext
  hooks/            custom hooks (`useX.ts`)
  lib/              domain data, storage helpers, SRS, AI providers (lib/ai/), cloud sync (lib/cloudSync/)
  styles/           globals.css imports these: tokens, base, surfaces, motion, mascot, skeleton, ...
  test-utils/       shared test helpers
server/             progress sync API (Node + Postgres), own package.json and Dockerfile
scripts/            audit-page.mjs, capture-screens.mjs (before/after screenshots), capture-readme.mjs (README images), generate-pwa-icons.mjs
tests-e2e/          Playwright specs
tests/              Vitest component tests (tests/components/)
```

Unit tests are colocated as `*.test.ts(x)` under `src/` or in `tests/`. Vitest runs with jsdom (`pool: "vmThreads"`, one jsdom per worker) and `src/test-utils/setup.ts`. `tests/e2e/*.py` are standalone Python scripts; neither runner executes them.

## Conventions

- Lint and format: Biome (`biome.json`: tabs, double quotes). `pnpm lint` must pass for changed files.
- Code size: target is 150 lines per file for new and touched files. Static data modules (`src/lib/vocab/`, `src/lib/stories/`, `src/lib/articles/`, `curriculumData.ts`, `grammarRules.ts`, `exerciseData.ts`, `dictionaryData.ts`, `quizData.ts`, `achievementsData.ts`, `src/lib/coach/*Scenarios.ts` e `src/lib/coach/patterns*.ts`) and vendored `src/components/ui/` are exempt.
- Content is bilingual: Portuguese and English fields (`*_pt`, `*_en`).
- Use the `src/lib/localStorage.ts` helpers, not raw `localStorage`. Keys are prefixed `pobrelingo_`.
- Agent and contributor rules: see `AGENTS.md` and `.github/copilot-instructions.md`.

## Known lint noise on Windows

With `core.autocrlf=true`, `pnpm lint` reports many CRLF formatter errors on Windows. Judge a change by comparing the lint output against a clean `master`, not against zero errors.

## Performance rules

These keep the first load small; `pnpm build` prints chunk sizes to check them.

- Heavy data stays out of the shell. `lib/cefr.ts` and `lib/coreVocabularyMeta.ts` hold the small constants; import `lib/curriculumData.ts`, `lib/coreVocabulary.ts` or `lib/grammarRules.ts` only from the page that renders that data, or load them with `import()` (see `hooks/useWordOfTheDay.ts`).
- `lib/srsCards.ts` is the read side of the SRS (no `ts-fsrs`); the shell uses it to count due reviews. Scheduling lives in `lib/srs.ts`.
- Small shared modules are grouped by `common` with `entriesAware` (split by which entries import them). Without it, Rolldown pulls dependencies recursively and lazy-page data (vocabulary, curriculum, FSRS) lands in the chunk preloaded by the shell, inflating first load. Keep the flag when tuning `config/chunks.ts`.
- Vendor chunks are grouped by exact package name in `config/chunks.ts`. Only what the shell uses on every screen is grouped; the rest is left to the bundler.
- Animate only `transform` and `opacity`, with the classes in `src/styles/motion.css` (`reveal`, `reveal-stagger`, `grow-x`, `grow-y`, `draw-stroke`, `pop-in`). The reduced-motion rule turns them all off.
- No `backdrop-filter` or large `blur()` on repeated elements (cards, list rows).
- Charts are plain SVG in `src/components/charts/`, drawn at the real pixel width. Series colours are the `--series-N` tokens, in fixed order, validated for colour-blind separation in both themes.

## GitHub Pages

`.github/workflows/pages.yml` builds and publishes `dist/` on every push to `master` (and on demand) to `https://juninmd.github.io/pobre-lingo/`. One-time setup: **Settings > Pages > Build and deployment > Source: GitHub Actions**.

- **Sub-path.** A project site lives under `/pobre-lingo/`, so the build takes `VITE_BASE` (default `/`, used by local dev). The workflow gets it from `actions/configure-pages`, which returns an empty base when a custom domain is set. To try it locally: `VITE_BASE=/pobre-lingo/ pnpm build`.
- **Everything that reaches the browser directly goes through the base**: the router gets `basename` (`src/lib/baseUrl.ts`), `hardNavigate` and the notification click add it, the service worker reads it from its own scope, and `config/pwa.ts` and `config/preloadHomeRoute.ts` take it as a parameter. New code must not write `window.location.href = "/x"` or `src="/x.png"`; use `withBase("/x")`.
- **Deep links.** Pages has no rewrite rules, so `config/spaFallback.ts` copies `index.html` to `404.html`. A direct visit to `/pobre-lingo/review` gets that file (with HTTP status 404) and the router takes over.
- **Not available on Pages**: response headers, so the site runs without CSP, frame and referrer policies.
- **Cloud sync**: the API sends `Access-Control-Allow-Origin` from `ALLOWED_ORIGIN` (default `*`). If the cluster pins it to a previous origin, add `https://juninmd.github.io`.
- `localStorage` is per origin, and every project site of the account shares `juninmd.github.io`. Keys are prefixed `pobrelingo_`, so there is no clash, but the data is shared with any other app on that origin.

## Route table

Add a page to `src/app/routes.ts` (path and lazy component), then add its nav entry in `src/components/layout/navigationData.ts`. Dynamic segments use `:param` (e.g. `rules/:categoryId`).
