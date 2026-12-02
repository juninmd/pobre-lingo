# Prateleira de conteúdo: pesquisa e decisões

Data: 2026-12-02. Objetivo: entregar conteúdo curto de inglês que o aluno possa
ler em 30 segundos, guardar no caderno e revisar — sem depender de outra pessoa
e sem novo deploy a cada publicação.

## O que entra na prateleira

| Tipo | Por quê | Exemplo |
|---|---|---|
| Falso amigo | Erro de tradução que persiste até o avançado | `actually` ≠ atualmente |
| Combinação (collocation) | Soa "certo" mas não é o que nativo diz | `heavy rain`, `make progress` |
| Conector | Melhora coerência em fala e escrita | `whereas`, `despite` |
| Expressão | Fluência percebida sobe rápido | `under the weather` |
| Pronúncia | Erros de som que atrapalham a compreensão | `-ed` com três sons |
| Trabalho | Inglês que aparece em reunião e e-mail | `follow up`, `on track` |

Os falsos amigos seguem listas consolidadas de interferência pt-BR → inglês
([lista de 51 falsos amigos](https://onlineteachersuk.com/false-friends-english-portuguese),
[FlexiLingo](https://www.flexilingo.com/en/blog/false-friends-portuguese-english-complete-list),
[Kaiwa](https://trykaiwa.com/blog/portuguese-false-friends-words-dont-mean-what-you-think)).
As combinações e os conectores vêm do uso real e podem ser conferidos no
[Cambridge Dictionary](https://dictionary.cambridge.org) (seção de collocations).

Cada item tem: nível CEFR, título, explicação em pt-BR, frase em inglês e até
três exemplos. Nada de parágrafo longo: a ideia é ler, ouvir e guardar.

## Por que versionar no Postgres

O app é local-first. Conteúdo novo não pode exigir um release do front nem
quebrar quem está offline. A solução:

1. O pacote inicial viaja no bundle (`content/starter-pack.json`), então a tela
   nunca abre vazia.
2. A API serve `GET /v1/content?since=<versão>`; o cliente recebe só o que mudou.
3. O cliente guarda o cache em `pobrelingo_content_cache` e mescla: bundle →
   cache → servidor. Um servidor atrasado não apaga conteúdo mais novo.
4. Publicar é rodar `node server/seedContent.mjs` no cluster: a tabela
   `content_items` ganha uma versão nova e todo mundo recebe no próximo acesso.

A leitura é pública e sem login (não há dado pessoal). A escrita não tem rota
HTTP: só o script de seed, com `DATABASE_URL`. Todas as queries são
parametrizadas e o pacote é validado antes de entrar no banco e antes de ser
aceito no navegador.

## Limitações assumidas

- Sem busca no servidor: o pacote é pequeno (≤ 500 itens) e o filtro é local.
- Sem imagem ou áudio próprio: a pronúncia usa a voz do aparelho (TTS).
- Conteúdo é curado manualmente; não há geração automática de lições.
