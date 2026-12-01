# Notificações dentro do site

Estado: **pedido do dono, aprovado (27/11)**. Vem depois de `10-amigos.md`. Textos em português.

## Escopo desta versão

Notificação **dentro do site** (sem e-mail e sem notificação do navegador/celular). Quem recebe vê na próxima vez que abrir o aknewme, e na hora se estiver com o site aberto.

Eventos:
- **Pedido de amizade recebido:** "Bia quer ser sua amiga."
- **Pedido aceito:** "Leo aceitou seu pedido de amizade."
- **Convite para sala de duelo:** "Gustavo te desafiou no Emoji #203."
- **Amigo terminou a sala** (para quem já jogou): "Amanda terminou o duelo. Veja o placar."

## Como aparece

- **Bolinha** `lime` com o número de não lidas no botão do menu (com conta, sobre a foto/menu) e no item "Amigos".
- **Aviso (toast)** do projeto quando chega uma nova com o site aberto, com o link da ação (ver pedidos, entrar na sala, ver placar).
- **Lista de notificações** no painel da conta ("Notificações"), com as últimas 20, as não lidas em destaque e "Marcar todas como lidas". Clicar leva à ação e marca como lida.

## Dados e regras

- Tabela `notifications` (id, user_id, tipo, dados mínimos: id do amigo/sala, criada em, lida em). Sem texto livre gravado; a frase é montada na tela.
- Apagada junto com a conta (cascata). Notificações com mais de 30 dias são apagadas.
- Busca de não lidas: uma vez ao abrir o site (junto do `/api/me` do contexto da conta) e a cada 60 s só com a aba visível. Sem conexão permanente nesta versão.
- Limite de uso: as rotas que criam notificação já têm limite (amizade, salas); não criar notificação repetida do mesmo tipo e mesma origem em menos de 1 min.
- Recusar pedido não notifica quem pediu.

## Fora desta versão

- E-mail e notificação push do navegador (exigem consentimento e outra infraestrutura).
- "Cutucar".

## Critérios de aceite

- N1. A envia pedido → B vê a bolinha e o toast (se estiver com o site aberto em até 60 s) e a notificação na lista.
- N2. B aceita → A recebe "aceitou seu pedido".
- N3. Convite de sala → o convidado recebe e, ao clicar, entra na sala.
- N4. Marcar como lida zera a bolinha; excluir conta apaga as notificações.
- N5. `tsc`, `npm test`, `npm run check:data`, `npm run build` passam.

## Evidências (27/11, sem commit e sem deploy)

- **Banco:** migração `005_notifications.sql`, tabela `notifications` com quem recebe, quem causou, o tipo e, nas de sala, a sala com o modo e o dia (para a frase continuar certa depois que a sala some). Sem texto livre. Cascata na exclusão de quem recebe ou de quem causou. As de mais de 30 dias são apagadas quando chega uma nova.
- **Servidor** (`lib/notifications.ts`, `api/notifications`): criadas no pedido de amizade, no aceite, no convite de sala e quando alguém termina a sala (avisa só quem já tinha terminado). Recusar não notifica. Mesmo tipo, mesma origem e mesma sala em menos de 1 minuto: não repete. Uma falha ao notificar nunca derruba a ação.
- **Site** (`lib/notify.ts`, `account/Notifications.tsx`):
  - Consulta ao abrir (junto do `/api/me`) e a cada 60 s só com a aba visível; ao voltar para a aba, consulta na hora.
  - Bolinha `lime` com o número no botão do Menu e no item "Amigos".
  - Aviso (toast) com o link da ação para a que chega com o site aberto: "Ver pedidos", "Ver amigos", "Entrar na sala", "Ver placar".
  - ~~Cartão "Notificações" na janela Meu perfil~~: saiu em 27/11 (ver abaixo).
- **Texto do pedido:** ficou "Bia te mandou um pedido de amizade." em vez de "Bia quer ser sua amiga.", porque o site não sabe o gênero de ninguém.
- **Testes com 3 contas no `teste-login` (apagadas, 0 restantes):**
  - N1: A manda o pedido; em 55 s B viu a bolinha "1", o aviso com "Ver pedidos" e a notificação na lista.
  - N2: B aceita e A recebe "aceitou seu pedido". Recusar não gera nada para quem pediu. Pedir de novo na hora não duplica.
  - N3: o convite chega como "Bia te desafiou no Emoji #202." com "Entrar na sala"; clicar na lista abre a sala e marca como lida.
  - Amigo terminou a sala: avisa quem já tinha terminado, não quem terminou por último.
  - N4: "Marcar todas como lidas" some com a bolinha; excluir a conta de quem causou ou de quem recebe apaga as notificações (5 → 0).
- N5: `tsc`, `npm test`, `check:data` e o build passam.
- **Antes do deploy:** rodar `npm run db:migrate` no banco principal (003, 004 e 005). No `teste-login` já está aplicada.
- A `/privacy` cita as notificações.
- Prints em `OpenBot\Shared\aknewme-design\notificacoes\`.

## Sem o cartão no perfil (dono, 27/11)

- O cartão "Notificações" saiu da janela Meu perfil. Ficam a bolinha `lime` com o número (botão do Menu e item "Amigos") e o aviso (toast) com o link da ação: pedidos e aceites levam a `/friends`; convite e placar, à sala.
- Pedido de amizade se aceita ou recusa só no bloco "Pedidos de amizade" de `/friends`.
- Como a bolinha zera agora: ao abrir o lugar da ação. `/friends` marca como lidas as de amizade e a sala marca as dela (`useReadOnArrival` em `account/Notifications.tsx`, `markReadWhere` em `lib/notify.ts`), inclusive as que chegam com a tela aberta.
- Conferido no navegador (build de produção, contas de teste no teste-login, apagadas) em 1280 e 375: A pede amizade a B; B vê "Menu, 1 notificação não lida"; a janela Meu perfil não tem mais o cartão; ao abrir `/friends` a bolinha some e o banco fica com 0 não lidas. `tsc`, `npm test`, `check:data` e build passam.

## Pedido cancelado, recusado ou aceito apaga o aviso (dono, 27/11)

- **Bug:** quem cancelava um pedido enviado deixava a notificação "pedido de amizade" no outro lado, com a bolinha "1" para sempre. **Causa:** `removeFriend`, `declineFriend` e `acceptFriend` (`lib/friends.ts`) só mexiam em `friendships` e nunca apagavam a notificação criada no pedido.
- **Correção:** `dropNotifications` (`lib/notifications.ts`) apaga as notificações "pedido de amizade" entre os dois ao cancelar (os dois sentidos), ao recusar e ao aceitar. Do outro lado, a bolinha zera e o bloco de pedidos some na próxima consulta (até 60 s, ou na hora ao voltar para a aba): `/friends` relê pedidos e amigos quando a lista de notificações muda.
- **Conferido** com contas no teste-login (apagadas), em 1280 e 375: A pede a B (B fica com 1 notificação e a bolinha "1"); A cancela → 0 notificações de pedido de B no banco; B abre o site → sem bolinha e sem o bloco. Recusar e aceitar também deixam 0.

## Só pedido e aceite (dono, 27/11)

- Com as salas desligadas (`ROOMS_ENABLED = false`, 13-escopo-lancamento.md), só existem as notificações de pedido de amizade e de pedido aceito. `notify` não cria convite de sala nem "terminou a sala", e `listNotifications` deixa de fora (na lista e na contagem de não lidas) as de sala que já estivessem no banco.
- Conferido: uma notificação de sala inserida à mão para a @guiizitos não apareceu em `/api/notifications` nem na contagem (5 não lidas, só pedido e aceite).

## Aviso pausa com mouse e foco (dono, 27/11)

- Todos os avisos (`SignInToast`): com o mouse em cima ou com o foco de teclado dentro (ex.: no "Fechar"), o tempo e a barrinha param; ao sair, continuam de onde pararam (o relógio guarda o que falta; a barra usa `animation-play-state`). Cada aviso novo recomeça a barra.
- Conferido em 1280 e 375: com o mouse em cima, a barra ficou parada no mesmo ponto por 7 s (mais que os 6 s do aviso) e, ao sair, continuou e o aviso sumiu no tempo que faltava; com o foco no "Fechar", parou e, ao tirar o foco, continuou.

## QA (28/11)

Testado pelo bot de QA: build de produção (cópia em `next start` na 3100), branch `teste-login` e contas `qa_*` apagadas no fim (0 restantes). Sem prints. Medido em 1280 e 375. N3 (convite de sala) não se aplica: as salas estão desligadas (13-escopo-lancamento.md).

- **N1:**
  - Com o site de Bia aberto, a bolinha chegou em 43 a 59 s: "Menu, 1 notificação não lida", e o item Amigos com 1.
  - O aviso "Ana te mandou um pedido de amizade." é um link inteiro com `aria-label` "Ver pedidos" que leva a `/friends`.
  - O servidor lista o `friend_request`.
- **N2:** ao aceitar, Ana recebe o aviso "… aceitou seu pedido de amizade." O `friend_request` some de quem aceitou.
- **N4:**
  - Abrir `/friends` marca as de amizade como lidas (0 não lidas no banco) e a bolinha some. "Marcar todas" (API) também zera.
  - Excluir a conta apaga as notificações.
- **Regras:**
  - Cancelar ou recusar o pedido apaga a notificação do outro lado.
  - Pedido repetido não duplica.
  - Marcar como lida a de outra pessoa não muda nada.
  - Notificação de sala inserida à mão não aparece nem conta.
- **N5:** `tsc`, `npm test`, `check:data` e o build passam.

Aprovada pelo QA em 28/11/2026.

## Bolinha de "Amigos" que não some (dono, 30/11)
- Bug: a bolinha "1" de "Amigos" no menu nunca some. Na staging, @guiizitos tem 1 `duel_answered` não lido (Emoji #205). Hoje só "Ver placar" no alerta marca esse aviso como lido: abrir /friends marca só os de amizade (`toFriends`: o href é /friends).
- Regra: abrir /friends marca como lido **tudo o que não pede ação**: pedido e aceite de amizade, "respondeu seu duelo" (`duel_answered`) e duelo fechado (`duel_closed`).
  - Fica não lido só o **convite de duelo pendente** (`duel_challenge` no prazo e não aceito), que continua contando até ser aceito, cancelado ou vencer.
  - Abrir a janela Duelos no rival (`/?duelos=<id>`) marca também o `duel_answered` daquele rival.
- A marcação é feita no servidor numa chamada só, sem depender da lista de 20 que o navegador recebe. Assim, aviso antigo fora da lista também sai da conta. Ex.: POST /api/notifications { read: "friends" } marca todos os não lidos, menos `duel_challenge` vivo.
- Critérios:
  - N1. Com um `duel_answered` não lido, abrir /friends zera a bolinha na hora, e ela não volta na próxima consulta.
  - N2. Convite de duelo pendente continua na bolinha até ser aceito, cancelado ou vencer.
  - N3. Aviso não lido mais antigo que os 20 da lista também é marcado.
  - N4. Só marca avisos da própria conta.
- **Evidências (30/11):**
  - **Servidor (`src/lib/notifications.ts`):**
    - `markReadFriends(me)` faz um `UPDATE` só e marca tudo o que não foi lido, menos o `duel_challenge` vivo (não aceito e com prazo no futuro). Só olha `user_id = me`, sem depender da lista de 20.
    - `markReadAnswered(me, rival)` marca os `duel_answered` desse rival.
    - Se marcaram algo, sobem a versão (spec 21), e as outras abas zeram a bolinha.
    - `POST /api/notifications` aceita `{ read: "friends" }` e `{ read: "answered:<rival>" }`, no grupo de limite `notifications-read`.
  - **Navegador:**
    - Ao abrir, o `FriendsPanel` chama `markFriendsRead()`, que zera na tela na hora e faz uma chamada só ao servidor.
    - O que chega com a tela aberta (amizade, "respondeu" e duelo fechado) também é marcado, pelo `useReadOnArrival`.
    - A janela Duelos no rival (pelo link `/?duelos=<id>` ou pelo "Ver placar") chama `markAnsweredRead(rival)`.
  - **Testes (`check-notifv`, 11 casos):**
    - N1: o `duel_answered` sai e não volta (a 2ª chamada marca 0);
    - N2: o convite vivo fica e o vencido sai;
    - N3: 25 avisos antigos, além dos 20 da lista, saem;
    - N4: o aviso de outra conta fica;
    - a versão sobe;
    - a janela Duelos marca só o rival aberto.
  - **Checagens:** `npx tsc --noEmit` sem erros; `npm test` passa. Sem navegador.

### QA da bolinha de Amigos (30/11)

Testado pelo bot de QA, sem prints: build de produção (cópia na 3100), Redis local, branch `teste-login` e contas `qa_*` apagadas. A porta 3000 estava livre e não foi tocada. Medido em 375 e 1280.

A conta de teste tinha 28 avisos não lidos:
- 2 "respondeu seu duelo", de 2 rivais;
- 1 convite de duelo vivo (vence em 15 min);
- 22 aceites de amizade recentes;
- 3 pedidos de 5 dias atrás, fora dos 20 da lista.

Outra conta tinha 1 "respondeu" não lido. No teste, cada página teve um IP próprio, porque o limite `notifications-read` é de 20 por minuto por IP. Scripts: `ui-11n`, `probe-11n` e `probe-11n-api`.

**✗ Falhas**
- **N2: abrir /friends marca como lido o convite de duelo vivo, e a bolinha zera com o convite ainda pendente.** Acontece a 375 e a 1280.
  - Reproduzir: deixar a conta com só um `duel_challenge` vivo (não aceito e dentro do prazo). Na home, o menu diz "Menu, 1 notificação não lida". Abrir /friends: o menu passa a "Menu", e no banco o convite fica com `read_at` preenchido, sem `accepted_at` e ainda dentro do prazo.
  - A tela manda `{ read: "friends" }` e, logo depois, `{ read: "<id do convite>" }`.
  - O servidor está certo: só com `{ read: "friends" }` pela API, o convite continua não lido e `unread = 1`.
  - Causa provável: `FriendsPanel.tsx:60`, `readHere = toFriends(n) || …`. O `toFriends` (linha 57) aceita todo aviso cujo `notificationAction(n).href` é `/friends`, e o do convite de duelo é. O `useReadOnArrival(readHere)` marca então o convite pelo id.
  - Sugestão: tirar o `duel_challenge` do `readHere`, ou o vivo, como faz o servidor.
- **Segurança (baixa): alguns valores inválidos do POST dão 204 em vez de 400.**
  - Com `"answered:"` (vazio), `"answered:nao-e-uuid"`, `"qualquer-coisa"` e `"friends "` (com espaço), o servidor responde 204.
  - `123`, `""` e `null` dão 400.
  - Não marca nada de outra conta, mas a spec pede 400.

**✓ Passou**
- **Janela Duelos do rival** (`/?duelos=<id>`): marca só o "respondeu" daquele rival. O do outro rival e o convite ficam não lidos.
- **N1:** o "respondeu" sai ao abrir /friends e não volta. A bolinha continua igual 5 s depois, ao recarregar /friends e na home.
- **N3:** os 3 pedidos de 5 dias atrás, fora dos 20 da lista, foram marcados.
- **N4:** o aviso da outra conta continua não lido.
- **N2, parte do vencimento:** convite vencido sai da bolinha (0).
- **Segurança:** 401 sem sessão e 403 de outra origem.

~~Não aprovada: 2 itens (N2 na tela; 400 para os valores inválidos).~~ Os 2 foram corrigidos: veja o reteste abaixo.
- **Correções do QA (30/11):**
  1. N2: o que /friends marca ao chegar com a tela aberta virou `readOnFriends` (`src/lib/notify.ts`). Ele nunca pega `duel_challenge`: o link do convite sem a partida de quem desafiou é /friends, e por isso ele entrava. O convite vencido já sai da lista sozinho. O `FriendsPanel` usa essa função no `useReadOnArrival`.
  2. Segurança: o `POST /api/notifications` passa o `read` por `readTarget` (`src/lib/notifications.ts`), que só aceita "all", "friends", o uuid de um aviso ou "answered:<uuid>". O resto ("answered:", "answered:nao-e-uuid", "qualquer-coisa", "friends " com espaço…) dá 400.
  - Testes no `check-notifv` para os dois. `npx tsc --noEmit` sem erros; `npm test` passa.

#### Reteste da bolinha (30/11)

Build de produção novo. A porta 3000 estava livre e não foi tocada. `ui-11n` (375 e 1280) e `ui-11n-tl` (linha do tempo da bolinha, 3 rodadas a mais).

**✓ Corrigido**
- **N2:** abrir /friends não marca o convite vivo. A bolinha fica em 1, e no banco o convite continua sem `read_at`. O convite vencido sai (0).
- **POST:** `"answered:"`, `"answered:nao-e-uuid"`, `"qualquer-coisa"` e `"friends "` dão 400, assim como `123`, `""` e `null`. `"all"`, `"friends"`, um id válido e `"answered:<uuid>"` dão 204. Sem sessão 401, outra origem 403.
- **N1, N3, N4 e a janela Duelos do rival** continuam passando.

**✗ Falha (intermitente): ao abrir /friends, a bolinha às vezes mostra um número errado por 2 a 3 s**
- Em 2 de 4 rodadas (uma a 375 e outra a 1280), a conta tinha 28 não lidos (só 1 deles é o convite vivo). A bolinha foi 0 → **9** (em 0,7–2,1 s) → 1 (em 3,6–4,7 s). Nas outras 2 rodadas, foi direto a 1 (em 0,7 s).
- Causa provável: corrida entre o `markFriendsRead()` e a primeira leitura da lista.
  - Se o GET de /api/notifications volta antes de o servidor gravar o "friends", chega `unread = 28`.
  - Então o `useReadOnArrival(readOnFriends)` (`notify.ts:244`, `markReadWhere`) desconta só os 19 itens visíveis da lista de 20 (28 − 19 = 9).
  - Depois, ele manda **um POST por id** (até 19 seguidos).
  - A bolinha só acerta na consulta seguinte, quando a versão muda.
- Efeito extra: esses até 19 POSTs gastam quase todo o limite de 20 por minuto do `notifications-read`, por usuário e por IP. Outra marcação de lida nesse minuto pode tomar 429.
- Sugestão:
  - no `markReadWhere` da /friends, mandar `{ read: "friends" }` uma vez, em vez de um POST por id;
  - e, na leitura que volta logo depois de abrir /friends, aplicar o `readOnFriends` ou ignorar a resposta que saiu antes do POST.

**Botão de desafiar do fim de jogo**
- "Desafiar um amigo" a 375 e a 1280: roxo (`rgb(75, 43, 214)`), texto branco, 48 px e `sweep-lime`.
- No hover a 1280, o texto fica ink com o lime entrando.
- "Desafiar de novo" e "Desafiar" (depois de um duelo) não foram vistos nesta rodada: usam o mesmo botão no código.

~~Não aprovada: 1 item (a bolinha errada por 2–3 s ao abrir /friends, às vezes).~~ Corrigido: veja o reteste abaixo.
- **Reteste (30/11), bolinha 0 → 9 → 1, corrigido:**
  - Com /friends aberto (`keepFriendsRead`, `src/lib/notify.ts`), toda atualização do estado passa por `applyFriendsRead`. O que bate com `readOnFriends` entra como lido, e a bolinha conta só os convites vivos não lidos. Assim, o GET que volta antes do `{read:"friends"}` gravar não faz a bolinha subir.
  - Para o servidor sai só `{read:"friends"}`: um ao abrir e, se algo que chegou foi virado aqui, outro, no máximo a cada 3 s e um por vez. Saíram o `useReadOnArrival` e o `markReadWhere` (1 POST por id) do /friends, então o limite de 20/min do `notifications-read` não se gasta.
  - Ao sair da tela, a regra deixa de valer.
  - Teste no `check-notifv`: 28 não lidos no servidor, 19 "respondeu" + 1 convite vivo na lista → bolinha 1, 19 virados, e a segunda passada não vira nada. `npx tsc --noEmit` sem erros; `npm test` passa.

#### Reteste da corrida da bolinha (30/11)

Build de produção novo, com o `applyFriendsRead`. A porta 3000 estava livre e não foi tocada. `ui-11n3`: 28 ✓, 0 ✗.

- **Linha do tempo:** 6 rodadas, 3 a 375 e 3 a 1280. Cada conta tinha 28 não lidos, 1 deles o convite vivo. A bolinha foi direto de 0 (carregando) para **1** em 104–130 ms, sem passar por outro número, com amostra a cada 50 ms por 7 s.
- **POSTs:** 1 por abertura de /friends, só `{ read: "friends" }`, todos 204. Ao todo, 6 POSTs e 0 com 429.
- **N1–N4:** em todas as rodadas, só o convite vivo fica não lido no banco, e o aviso da outra conta fica intacto. A bolinha continua em 1 ao recarregar /friends e na home.
- **Depois de sair do /friends** (375 e 1280):
  - um pedido de amizade novo volta a contar (1 → 2) em cerca de 0,6 s;
  - voltar ao /friends marca o pedido novo (2 → 1).

Aprovada pelo QA em 30/11/2026.
