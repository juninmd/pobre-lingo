<div align="center">

<img src="public/pwa-192x192.png" width="96" alt="Pobre Lingo mascot" />

# Pobre Lingo

**Aprenda inglês de graça, no bolso. Um arcade de bolso em pt-BR.**

### [▶ Abrir o app](https://juninmd.github.io/pobre-lingo/)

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
| 👂 **Laboratório de escuta** | Frases de nativos por nível, e a sua mídia com legenda e loop A-B para repetir um trecho. |
| 📓 **Caderninho** | Palavras salvas viram ditado e saem em CSV pronto para o Anki. |
| 🔎 **Dicionário tolerante** | Acha a palavra mesmo com erro de digitação e gera link para compartilhar. |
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
<td align="center"><b>Hoje</b><br/><img src="docs/readme/d-home.png" width="420" alt="Tela Hoje" /></td>
<td align="center"><b>Aprender</b><br/><img src="docs/readme/d-learn.png" width="420" alt="Tela Aprender" /></td>
</tr>
<tr>
<td align="center"><b>Jogar</b><br/><img src="docs/readme/d-arcade.png" width="420" alt="Tela Jogar" /></td>
<td align="center"><b>Roda de Palavras</b><br/><img src="docs/readme/d-word-wheel.png" width="420" alt="Tela Roda de Palavras" /></td>
</tr>
<tr>
<td align="center"><b>Aula de conversa</b><br/><img src="docs/readme/d-coach.png" width="420" alt="Tela Aula de conversa" /></td>
<td align="center"><b>História interativa</b><br/><img src="docs/readme/d-story.png" width="420" alt="Tela História interativa" /></td>
</tr>
<tr>
<td align="center"><b>Revisão</b><br/><img src="docs/readme/d-review.png" width="420" alt="Tela Revisão" /></td>
<td align="center"><b>Eu</b><br/><img src="docs/readme/d-me.png" width="420" alt="Tela Eu" /></td>
</tr>
</table>

### 📱 No celular

<p align="center">
<img src="docs/readme/m-home.png" width="200" alt="Hoje no celular" />
<img src="docs/readme/m-learn.png" width="200" alt="Aprender no celular" />
<img src="docs/readme/m-arcade.png" width="200" alt="Jogar no celular" />
<img src="docs/readme/m-word-wheel.png" width="200" alt="Roda de Palavras no celular" />
<img src="docs/readme/m-coach.png" width="200" alt="Aula de conversa no celular" />
<img src="docs/readme/m-story.png" width="200" alt="História interativa no celular" />
<img src="docs/readme/m-review.png" width="200" alt="Revisão no celular" />
<img src="docs/readme/m-me.png" width="200" alt="Eu no celular" />
</p>

Dados de exemplo. Para refazer as imagens: `node scripts/capture-readme.mjs` (instruções no próprio arquivo).

## 🧩 Como funciona

```mermaid
flowchart LR
  subgraph N[Navegador]
    UI[App React] --> LS[(localStorage<br/>progresso)]
    UI --> SRS[Revisão FSRS]
    SRS --> LS
    UI --> IA[IA local<br/>Prompt API ou WebLLM]
    SW[Service worker] -->|offline| UI
  end
  Pages[GitHub Pages] --> SW
  LS <-.->|sincronização opcional| API[API Node]
  API <--> PG[(Postgres)]
  API -.->|dicas novas| UI
  UI -.->|frases de nativos| Tatoeba[Tatoeba]
```

As linhas tracejadas precisam de internet e são opcionais. A IA local também é: sem ela, o resto do app funciona igual.

## 🚀 Início rápido

Requisitos: Node 22.22+ e pnpm (`pnpm@8.14.3`).

```bash
pnpm install
pnpm dev          # http://localhost:5173
```

```bash
pnpm check        # typecheck + lint + testes
pnpm build        # dist/
pnpm exec playwright test   # e2e
```

## 🧱 Stack

React 19 · React Router 7 · Vite 8 · TypeScript 7 · Tailwind 4 · [Sonido](https://github.com/juninmd/sonido) (design system) · Radix UI · ts-fsrs · WebLLM · three + `@pixiv/three-vrm` · Biome · Vitest · Playwright.

## 📚 Documentação

- [Guia de desenvolvimento](docs/development.md): scripts, layout, convenções, regras de performance, API de sync e GitHub Pages.
- [CI e guardrails](docs/ci.md): o que cada workflow roda e quando.
- [AGENTS.md](AGENTS.md): regras para agentes e contribuidores.
- [ROADMAP.md](ROADMAP.md)

## 🤝 Contribuindo

Arquivos com no máximo 150 linhas, `pnpm check` verde antes de abrir PR.
