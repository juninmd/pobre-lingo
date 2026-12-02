# Liga semanal: pesquisa e decisões

Data: 2026-12-02. Objetivo: trazer a competição semanal do Duolingo para um app
que funciona sozinho — sem depender de outros usuários reais.

## O que o Duolingo faz

- Grupos de ~30 pessoas por semana, divididos em 10 ligas (Bronze a Diamante).
- A semana fecha no domingo à noite; quem está no topo sobe, quem está no fundo desce.
- As faixas encolhem conforme a liga sobe: no Bronze sobe muita gente (~2/3 do
  grupo), na Safira ~1/5, na Obsidiana ~1/6, e o Diamante não promove.
- Só se move uma liga por semana: não existe promoção dupla.
- Rebaixamento é o que mantém a semana relevante — evitar cair pesa mais do que subir.

Fontes: [Duolingo Leagues (Deconstructor of Fun)](https://duolingo.deconstructoroffun.com/mechanics/leagues),
[guia de ligas (duoplanet)](https://duoplanet.com/duolingo-leagues-the-essential-guide-everything-you-need-to-know),
[como funcionam as ligas](https://duolingoguides.com/duolingo-leagues).

## Adaptação para um app solo

| Duolingo | Pobre Lingo |
|---|---|
| 30 estranhos por grupo | 9 rivais simulados + você (10 no total) |
| XP de lições | XP real do app, registrado por semana (`pobrelingo_league_xp`) |
| Grupos aleatórios | Grupo determinístico por `semana + divisão` (FNV-1a + mulberry32) |
| Dificuldade cresce com a liga | Alvo dos rivais multiplicado pela divisão (até ~3,9× no Diamante) |
| Grupos calibrados pelo histórico | Alvo calibrado pelo seu XP da semana anterior, com piso de 180 |
| Rebaixamento por inatividade | Sem XP na semana, a divisão **não** muda |

### Faixas (10 participantes)

| Divisão | Sobem | Caem |
|---|---|---|
| Bronze | 4 | 0 |
| Prata / Ouro / Safira | 3 | 2 |
| Rubi / Esmeralda / Ametista / Pérola | 2 | 2 |
| Obsidiana | 1 | 2 |
| Diamante | 0 | 2 |

### Por que rivais simulados

Rankings reais exigem servidor, contas e massa crítica de usuários — e o app é
local-first, sem login. Os rivais são gerados a partir de uma semente
determinística, então:

- o mesmo grupo aparece em qualquer aparelho na mesma semana;
- o ranking é reproduzível nos testes;
- o XP dos rivais cresce ao longo da semana (`progresso ^ curva`), o que dá a
  sensação de placar vivo sem precisar de rede.

O XP do aluno é real: `GamificationContext.addXp` grava no livro-caixa semanal,
e a liga só lê esse valor. Nada de XP inventado para o usuário.

### Limitações assumidas

- Não há ranking global nem entre amigos (exigiria backend e identidade).
- Um grupo de 10 é menor que os 30 do Duolingo: as faixas foram recalibradas.
- A semana usa o fuso local do aparelho, não UTC.
