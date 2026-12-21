<div align="center">

<img src="public/pwa-192x192.png" width="96" alt="Pobre Lingo mascot" />

# Pobre Lingo

**Aprenda inglês de graça, no bolso. Um arcade de bolso em pt-BR.**

[![Live](https://img.shields.io/badge/demo-GitHub%20Pages-5b3cc4?style=for-the-badge)](https://juninmd.github.io/pobre-lingo/)
![React](https://img.shields.io/badge/React-19-149eca?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?style=for-the-badge&logo=vite&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-offline-ffc233?style=for-the-badge)

<img src="docs/readme/tour.gif" width="640" alt="Tour pelas quatro abas do app" />

</div>

PWA de inglês com interface em português: regras de gramática, exercícios, jogos, dicionário, revisão espaçada e painel de progresso. **Local-first**: todo o progresso fica no `localStorage` e funciona offline. Sincronização na nuvem é opcional e sem conta (um código secreto identifica seus dados).

## ✨ Destaques

| | |
|---|---|
| 🧭 **Quatro abas** | Hoje, Aprender, Jogar e Eu. Barra inferior no celular, trilho lateral no desktop, busca com <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>K</kbd>. |
| 🎡 **Roda de Palavras** | Arraste pelas letras e ache todas as palavras do tema. |
| 🐦 **Mika** | Personagem VRM 3D com IA local que puxa assunto e corrige seu texto ao vivo. |
| 🧠 **Revisão espaçada** | Cartões agendados com FSRS. |
| 🤖 **Tutor de IA no navegador** | Prompt API do Chrome ou WebLLM (WebGPU). Nada de chave no cliente. |
| 🎧 **Aula de conversa** | Situações reais com tutor IA e relatório de erros, vocabulário e próximos passos. Funciona sem IA e sem conta. |
| 🏆 **Liga semanal** | Dez participantes, dez divisões e rivais simulados: seu XP real decide quem sobe ou desce. |
| 📚 **Prateleira** | Dicas curtas de falsos amigos, combinações e pronúncia, atualizadas pelo servidor sem novo deploy. |
| 📏 **Teste de vocabulário** | 50 palavras por faixas de frequência estimam quantas você reconhece, com intervalo de confiança. |
| 📖 **Histórias interativas** | Escolhas mudam o final e mostram o efeito de cada frase no tom da conversa. |
| 📰 **Artigos** | Não ficção em inglês (A2–C1) com glossário, tradução opt-in e quiz de compreensão. |
| 🗓️ **Plano do dia** | Quatro passos curtos na Hoje — conversa, história, prateleira e vocabulário — com a liga da semana no rodapé. |
| 📴 **Offline e instalável** | PWA com service worker. |

## 📸 Telas

<table>
<tr>
<td align="center"><b>Hoje</b><br/><img src="docs/readme/d-home.png" width="420" /></td>
<td align="center"><b>Aprender</b><br/><img src="docs/readme/d-learn.png" width="420" /></td>
</tr>
<tr>
<td align="center"><b>Jogar</b><br/><img src="docs/readme/d-arcade.png" width="420" /></td>
<td align="center"><b>Roda de Palavras</b><br/><img src="docs/readme/d-word-wheel.png" width="420" /></td>
</tr>
<tr>
<td align="center"><b>Conversa com a Mika</b><br/><img src="docs/readme/d-buddy.png" width="420" /></td>
<td align="center"><b>Revisão</b><br/><img src="docs/readme/d-review.png" width="420" /></td>
</tr>
</table>

### 📱 No celular

<p align="center">
<img src="docs/readme/m-home.png" width="170" />
<img src="docs/readme/m-learn.png" width="170" />
<img src="docs/readme/m-arcade.png" width="170" />
<img src="docs/readme/m-word-wheel.png" width="170" />
<img src="docs/readme/m-me.png" width="170" />
</p>

## 🚀 Início rápido

Requisitos: Node 22.22+ e pnpm (`pnpm@8.14.3`).

```bash
pnpm install
pnpm dev
```

```bash
pnpm check        # typecheck + lint + testes
pnpm build        # dist/
pnpm exec playwright test   # e2e
```

## 🧱 Stack

React 19 · React Router 7 · Vite 8 · TypeScript 7 · Tailwind 4 · Radix UI · ts-fsrs · WebLLM · three + `@pixiv/three-vrm` · Biome · Vitest · Playwright.

## 🛡️ CI e guardrails

Workflows em `.github/workflows/`: actions de terceiros fixadas por SHA de 40 caracteres (comentário da tag) e guardrails internos sempre em `juninmd/base-actions@main`.

| Workflow | Gatilho | O que roda |
|---|---|---|
| `validate.yml` | `pull_request` e push em `master` | `reusable-validate.yml@main`: typecheck, lint, testes e audit de dependências |
| `security.yml` | push em `master`, `schedule` semanal (domingo) e `workflow_dispatch` | `reusable-security-scan.yml@main`: Gitleaks + TruffleHog no histórico git |
| `sast.yml` | push em `main`/`master` e `workflow_dispatch` | `reusable-sast.yml@main`: TruffleHog, Trivy, Semgrep e zizmor (`fail-semgrep: false` em modo relatório) |
| `comments-scan.yml` | `issue_comment`, `issues`, `pull_request_review`, `pull_request_review_comment` e `workflow_dispatch` | `reusable-comments-scan.yml@main`: segredos fora do git em issues, PRs, reviews e comentários; orientado a eventos, sem cron |
| `verify.yml` | push/PR em `master` | typecheck, lint, build e testes (job desativado com `if: false`) |
| `pages.yml` | push em `master` e `workflow_dispatch` | deploy do PWA no GitHub Pages |
| `api-image.yml` | push em `master` (`server/**`) e `workflow_dispatch` | imagem da API em `ghcr.io` |
| `desktop.yml` / `release-desktop.yml` | PR em `master` / tags `v*` e `workflow_dispatch` | build Tauri (Windows) e instalador com auto-update |

Higiene aplicada em todos os workflows: `permissions` explícito de menor privilégio, `timeout-minutes` nos jobs com runner, `concurrency` com `cancel-in-progress` nos workflows de PR e nenhum cron novo — o único `schedule` semanal é o do `security.yml`.

## 📚 Documentação

- [Guia de desenvolvimento](docs/development.md): scripts, layout, convenções, regras de performance, API de sync e GitHub Pages.
- [AGENTS.md](AGENTS.md): regras para agentes e contribuidores.
- [ROADMAP.md](ROADMAP.md)

## 🤝 Contribuindo

Arquivos com no máximo 150 linhas, `pnpm check` verde antes de abrir PR.
