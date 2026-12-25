# CI e guardrails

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
