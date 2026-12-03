# Aula de conversa: pesquisa e decisões

Data: 2026-12-02. Objetivo: dar ao Pobre Lingo uma prática de conversa no estilo
Cambly que funcione sem outra pessoa — e que continue útil sem IA.

## O que o Cambly faz e o que copiamos

| Cambly | No Pobre Lingo |
|---|---|
| Aula 1:1 de 15–30 min, conversa livre ou com objetivo | Sessão de 5–12 min, roteirizada por situação, com meta declarada |
| Plano Pro: metas estruturadas e feedback direcionado | `goalPt` por cenário + relatório com correções e próximos passos |
| **Lesson review** com feedback de gramática/vocabulário, transcrição e slides | Relatório com correções determinísticas, transcrição e frases-chave |
| Recomendações de estudo independente | "Próximos passos" com links para telas do app |
| Tutor humano disponível por horário | Tutor IA **no navegador** (Chrome embutido/WebLLM) com fallback de roteiro sem IA |

Fontes: [Cambly — Lesson review](https://studentsupport.cambly.com/hc/en-us/articles/4418094099597-Lesson-review),
[Cambly Review (Class Coupon)](https://classcoupon.com/news/cambly-online-english-school),
[Cambly Review 2026 (Practice Me)](https://practiceme.app/vs/cambly-review).

Estrutura de aula que o material do Cambly sugere: aquecimento, tópico,
upgrade de vocabulário, recapitulação. Foi o que virou a ordem do relatório:
o que funcionou → o que treinar → correções → upgrades → próximos passos.

## Como avaliamos (e o que não prometemos)

O CEFR e o Cambridge Assessment descrevem a fala em quatro eixos:
fluência e coerência, recursos lexicais, domínio gramatical e pronúncia/interação.
Fontes: [CEFR speaking rubrics](https://englishspeakingtest.com/blog/cefr-explained.html),
[Cambridge — exemplos de fala por nível](https://www.cambridgeenglish.org/images/22649-rv-examples-of-speaking-performance.pdf),
[descritores B1–B2 (CEFRhub)](https://cefrhub.ai/en/cefr-descriptors-oral-production-b1-b2).

O app não ouve áudio na aula de conversa, então **pronúncia não é medida**. As
quatro notas são:

- **Fluência**: palavras por resposta + densidade de conectores, com desconto de muletas.
- **Vocabulário**: diversidade (types/tokens) e proporção de palavras longas para o nível.
- **Precisão**: erros conhecidos por 100 palavras.
- **Interação**: respostas dadas, perguntas feitas e tamanho das falas.

Tetos deliberados: menos de 12 palavras nunca passa de A1; menos de 30, de A2;
menos de 60, de B1; precisão abaixo de 50 limita a B2 e abaixo de 30 a B1.
A nota final é reduzida quando o aluno respondeu menos de quatro vezes.
O app diz na tela que é uma estimativa da sessão, não um exame.

## Correções sem IA

A engine (`src/lib/coach/patternsGrammar.ts` e `patternsUsage.ts`) cobre
interferências típicas de quem fala português — idade com `have`, terceira
pessoa sem -s, `didn't` + passado, `since` + duração, incontáveis no plural,
`explain me`, `depend of`, `I have doubt`, `how much people`, entre outras.
Cada padrão tem explicação em pt-BR e, quando existe, link para a regra de
gramática correspondente. Sem IA, o relatório já nasce completo.

## Modo roteiro (sem IA)

A aula funciona com o mesmo fluxo quando o navegador não roda IA local: a
pergunta vem do banco de `scriptedEn` do cenário e a reação é determinística.
Isso garante o requisito "funcionar sem outras pessoas" mesmo offline ou em um
navegador sem Prompt API/WebGPU.
