# /friends: placar dos duelos atualiza sem recarregar

Estado: **pedido do dono, aprovado (28/11)**. Direto ao Dev, depois QA.

## Problema

- Em /friends, depois de um duelo com um amigo, quando ele termina (ganhou ou perdeu), a linha do amigo (placar "2 x 0", "Você lidera", "Último duelo há…") e os avisos de duelo não mudam. Só mudam ao recarregar a página.
- Causa vista no código: o `FriendsPanel` só relê as listas quando muda uma notificação que leva a /friends (`toFriends`: pedido e aceite). As de duelo (`duel_challenge`, `duel_answered`) ficam de fora, e o fim do duelo (resultado salvo em `link_duels`) não gera notificação. As notificações são consultadas a cada 60 s (`POLL_MS`) e ao voltar para a aba.

## O que fazer

- Com /friends aberto, a página de amigos que está à mostra (placar, último duelo), os avisos de duelo (`DuelNotices`) e a janela "Duelar com", se estiver aberta, se atualizam sozinhos quando:
  1. muda qualquer notificação de duelo (`duel_challenge`, `duel_answered`), não só as de amizade;
  2. a aba volta a ficar visível ou a janela ganha foco;
  3. existe um duelo em aberto com algum amigo (um já jogou e o outro ainda não): uma consulta leve a cada ~20 s, só com a aba visível, e que para sozinha quando não há mais duelo em aberto.
- **Custo baixo** (Neon e Upstash pagos por uso): para o item 3, criar uma rota leve que devolve só uma "versão" dos duelos da conta (ex.: o maior `updated_at`/quantidade em `link_duels` dos duelos do usuário). O painel só relê a página de amigos quando a versão muda. Com limite por usuário (`ratelimit`), sessão obrigatória e só os dados da própria conta.
- Sem piscar: a atualização troca os dados no lugar, sem Loading na lista, sem pular de altura e sem perder a página, o menu "⋯" aberto ou a confirmação de remover.
- Sem mudar o visual.

## Critérios de aceite

- A1. Duas contas amigas, A com /friends aberto. A desafia B e joga; B joga e termina. Em até ~20 s, sem recarregar, a linha de B na tela de A mostra o placar novo e "Último duelo há…".
- A2. Ao voltar para a aba de /friends depois do fim do duelo, a linha já vem atualizada na hora.
- A3. Desafio novo recebido (ou respondido) com /friends aberto: o aviso de duelo aparece ou some sem recarregar.
- A4. Sem duelo em aberto, ou com a aba escondida, não há consulta periódica (conferir na aba Rede).
- A5. A atualização não pisca, não muda a página atual da lista e não fecha o "⋯" nem a confirmação de remover.
- A6. A rota nova responde 401 sem sessão e 403 de outra origem, tem limite por usuário e só mostra dados da própria conta.
- A7. `tsc` e `npm test` passam (Dev). QA: computador e celular, com duas contas.

## Evidências (28/11)

- **Rota leve `GET /api/link-duels/version`** (`src/app/api/link-duels/version/route.ts` + `duelsVersion` em `lib/linkDuels.ts`): `{ version, open }`, numa consulta só e só com dados da própria conta. A versão junta a quantidade e o último `finished_at` das partidas em `link_duels` onde você é `user_id` ou `rival_id` (quem respondeu um duelo seu) com a quantidade, a última criação e os aceites das notificações de duelo suas. `open` = há um convite que você mandou a um amigo (no prazo ou aceito) que ele ainda não terminou. Proteções: outra origem → 403 (o GET também confere, com o `sameOrigin` de `lib/session.ts`); sem sessão → 401; limite de 20/min por usuário e por IP no grupo `duels-version` (429). Sem migração.
- **`FriendsPanel`:**
  1. As notificações de duelo (`duel_challenge`, `duel_answered`) também releem as listas, não só as de amizade.
  2. Ao abrir, ao voltar para a aba ou ganhar foco (uma vez a cada 2 s) e depois de mandar um duelo (`DUEL_SENT_EVENT`), confere a versão.
  3. Enquanto `open` e com a aba visível, confere a cada 20 s; sem duelo em aberto, ou com a aba escondida, não consulta.
  Quando a versão muda, relê as listas no lugar (`load()`: a mesma página, sem Loading; o "⋯" e a confirmação de remover ficam, porque cada linha é a mesma pelo id) e pede as notificações na hora (`refreshNotifications`), atualizando os avisos de duelo.
- **Janela "Duelar com" (`ChallengeModes`):** ao voltar para a aba ou ganhar foco, relê o estado dos modos (além da consulta de 4 s que já existia com convite esperando).
- **Custo:** por consulta de versão, 1 ida ao Redis (limite) e 2 consultas curtas ao banco (usuário e versão, nos índices `user_id`/`rival_id`); a lista só é relida quando algo mudou. No `teste-login` (só leitura), a versão da @guiizitos veio em ~370 ms na 1ª chamada, contando a conexão.
- **Checagens:** `npx tsc --noEmit` sem erros; `npm test` passa (check-replay 35, check-streak, check-catalog 5, check-hl 7, check-handle 6, check-pagination, check-live 2, check-races 3). Sem build, navegador e prints: A1–A6 com duas contas ficam para o QA.

## QA (28/11)

Testado pelo bot de QA: build de produção (cópia em `next start` na 3100), branch `teste-login`, Redis local do QA e contas `qa_*` próprias (Ana, Bia, Caio e mais 10 amigos, para ter paginação), apagadas no fim (0 restantes). A massa da @guiizitos não foi usada. Sem prints. Medido em 1280×800 e 375×667, com os duelos jogados de verdade no navegador. A visibilidade da aba foi simulada no próprio navegador (`visibilityState` + `visibilitychange`).

- **A1:** Ana com /friends aberto manda o duelo; Caio joga e termina. Sem recarregar e sem nenhuma navegação, a linha de Caio passa a "1 x 0 · Você lidera" com "Último duelo agora há pouco", dentro da consulta de 20 s.
- **A2:** com a aba escondida, Bia termina o duelo. Ao voltar para a aba, a linha dela atualiza em 0,3 s.
- **A3:** um desafio recebido com /friends aberto aparece sozinho no cartão "Desafios", em 46–47 s (pela consulta de notificações de 60 s). Aceito em outro aparelho, o cartão some na hora em que a página ganha foco.
- **A4:**
  - Sem duelo em aberto, nenhuma consulta em 45 s.
  - Com duelo em aberto, uma consulta a cada ~20 s (19 s e 39 s em 1280; 16 s e 36 s em 375).
  - Com a aba escondida, nenhuma consulta em 46 s.
  - Quando o último duelo termina, a consulta para (0 em 45 s).
- **A5:**
  - Sem Loading na lista, mesma página (1) e o "⋯" aberto e a confirmação de remover continuam abertos durante a atualização.
  - Em 1280 a altura da lista não muda (702 px). Em 375 ela cresce 14 px (1222 → 1236) porque a linha do amigo ganha o placar e o "Último duelo". É conteúdo novo, não um pulo de carregamento.
- **A6 (`GET /api/link-duels/version`):**
  - Sem sessão = 401; outra origem = 403.
  - Com sessão, devolve só `{ version, open }`, sem nomes, @ ou e-mail. Outra conta recebe a própria versão (vazia), nunca a de Ana.
  - Limite: a 21ª chamada no minuto = 429.
- **Trocas de aba seguidas (extra):** 30 trocas em ~60 s fizeram 29 consultas (no máximo 1 a cada 2 s) e 9 delas deram 429. A tela não mostrou erro. Passado o minuto, voltar para a aba atualizou o placar normalmente.
- **A7:** `tsc`, `npm test` (9 suítes), `check:data` e o build passam.

Aprovada pelo QA em 28/11/2026.
