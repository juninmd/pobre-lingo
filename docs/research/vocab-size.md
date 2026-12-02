# Teste de vocabulário: método e decisões

Data: 2026-12-02. Objetivo: dar ao aluno uma forma rápida de saber **quantas
palavras de inglês reconhece** e acompanhar essa evolução — sem professor, sem
conta e sem depender de outra pessoa.

## Como a estimativa funciona

1. O app separa o vocabulário de referência em cinco faixas de frequência
   (1k a 5k, cada uma com cerca de 1.000 palavras).
2. Sorteia 10 palavras por faixa (50 no total), sempre com 4 significados
   possíveis e a tradução correta entre eles.
3. Calcula a proporção de acertos em cada faixa e multiplica por 1.000.
4. Soma as cinco faixas e mostra o **intervalo de confiança de 90%** pelo método
   de Wilson, porque 10 acertos ou erros é uma amostra pequena.
5. Compara o total com os alvos de vocabulário receptivo por nível CEFR já
   usados no app (`LEVEL_VOCAB_TARGETS`, baseados em Milton & Meara, 2003).

| Total estimado | Leitura |
|---|---|
| < 1.500 | A1 — vocabulário essencial em construção |
| 1.500–2.499 | A1 — base do dia a dia |
| 2.500–3.249 | A2 — sobrevive em situações previsíveis |
| 3.250–3.749 | B1 — conversa sobre temas familiares |
| 3.750–4.499 | B2 — argumenta e lê textos complexos |
| 4.500+ | C1/C2 — vocabulário amplo e abstrato |

## Por que amostragem (e não testar tudo)

Testar 5.000 palavras seria inviável; a literatura de tamanho de vocabulário usa
amostragem estratificada e extrapolação — é o método do
[TestYourVocab](https://testyourvocab.com/) e de testes de vocabulário receptivo
(Milton, 2010). A diferença aqui é que a amostra vem do vocabulário curado do
app, com faixa e nível declarados, então o resultado conversa com o progresso
mostrado em `/vocabulary`.

## Limitações assumidas

- É vocabulário **receptivo** (reconhecer), não produção.
- 10 palavras por faixa dão um intervalo largo: o app mostra o intervalo e diz
  que é uma fotografia, não um exame.
- A base tem cerca de 5.000 entradas; a estimativa mede essa base, não o léxico
  inteiro do inglês.
- Acertar por sorte é possível; por isso o teste pede para não chutar e oferece
  "não sei" na forma de erro.
