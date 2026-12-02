# Histórias interativas: pesquisa e decisões

Data: 2026-12-02. Objetivo: treinar **escolha de registro** (o que dizer, não só
como formar a frase), sem professor e em sessões de 3 a 5 minutos.

## Por que histórias com escolhas

- O Duolingo usa histórias curtas com diálogo para dar contexto e input
  compreensível a quem ainda não lê textos longos
  ([Duolingo Stories](https://stories.duolingo.com/)).
- A competência interativa do CEFR não é só gramática: envolve iniciar, manter
  e encerrar a interação, negociar e adequar o tom ao interlocutor
  ([descritores B1–B2](https://cefrhub.ai/en/cefr-descriptors-oral-production-b1-b2)).
- Em role-play ramificado, o aluno vê a consequência da escolha imediatamente —
  é mais próximo de uma conversa real do que acertar a lacuna.

## Como o conteúdo foi desenhado

| Elemento | Decisão |
|---|---|
| Cenas | 7 a 9 nós por história, com 2–3 escolhas por nó |
| Finais | 3 histórias, 3–4 finais cada, sempre ao menos um final bom |
| Consequência | Cada escolha traz um `feedbackPt` explicando o efeito social, não só "certo/errado" |
| Apoio | Toda fala tem tradução em pt-BR e botão de ouvir (TTS) |
| Recompensa | 30 XP final bom, 15 XP final de aprendizado; frases podem virar cards do SRS |
| Níveis | A2 (mal-entendido), B1 (entrevista), B2 (conflito de vizinhança) |

Os três cenários cobrem o que mais falta em apps de vocabulário: pedir algo sem
acusar (A2), resolver um imprevisto com estrutura (B1) e negociar um limite sem
atacar a pessoa (B2).

## Integridade do grafo

Os testes de conteúdo verificam, para cada história:

- ids únicos e nó inicial existente;
- toda escolha aponta para um nó existente;
- todo nó tem escolhas ou é final (sem beco sem saída);
- todos os finais são alcançáveis a partir do início;
- não há ciclos (o caminho sempre termina);
- existe pelo menos um final bom.

Isso permite escrever conteúdo novo sem medo de publicar uma história quebrada.

## Limitações assumidas

- As escolhas são discretas; não há entrada livre de texto.
- O feedback é determinístico e escrito à mão (sem IA).
- O progresso da história em si não é salvo no meio: só os finais descobertos e as frases guardadas.
