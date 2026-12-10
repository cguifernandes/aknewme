# Duelos salvos na conta e paginação no banco

Estado: **aprovado pelo dono (27/11)**.

## 1. Duelos por link salvos na conta, com placar validado

Hoje: o duelo por link guarda o placar no navegador; o servidor (Redis) aceita o resultado pronto que o navegador manda (dá para inventar placar). Quem joga logado no PC não vê o duelo no celular.

Novo, **para quem está logado**:
- Tabela `link_duels` no Neon: id do link/desafio, modo, dia, quem desafiou (user_id), quem respondeu (user_id), as jogadas de cada um, o placar de cada um calculado no servidor, quando terminou. Só ids e jogadas; cascata na exclusão da conta de qualquer um dos dois.
- **Placar validado:** o servidor recalcula o resultado a partir das jogadas com a mesma regra do jogo (`src/lib/replay.ts`, que já existe e foi usado nas salas) e grava só o recalculado. Resultado que não bate é recusado (409). Vale também para o desafiante (o placar dele que vai no link é conferido pelas jogadas dele).
- A janela "Duelos" (e o placar por rival), logado, lê do servidor: aparece igual no PC e no celular. Rival identificado pela conta quando os dois estão logados; quando o outro lado não tem conta, fica pelo apelido, ligado à conta de quem está logado.
- Duelo com um lado sem conta: o lado logado guarda na conta; o lado sem conta continua como hoje (navegador + Redis).
- **Sem conta:** nada muda (navegador + Redis, como hoje), e o aviso "Partidas e duelos ficam neste navegador" continua só para quem está sem conta. Logado, o título volta a "Duelos".

## 2. Paginação no banco

- `GET /api/friends?list=friends&page=N` e `?list=incoming&page=N`: o servidor devolve só os 10 itens da página e o total (`LIMIT/OFFSET`, ordem estável: quem tem duelo hoje primeiro e depois username; pedidos por data e username). Pedidos enviados: até 10, com página se passar disso.
- O componente `Pagination` continua igual; troca só a fonte dos dados. Ao mudar de página, mostra o Loading do projeto só na lista.
- Aceitar/recusar/remover atualizam a página atual (e voltam para a anterior se ela ficar vazia).

## Duelos feitos antes do login (decidido, 27/11)

- **Não importar** para a conta (as jogadas do navegador podem ser editadas; o placar não seria verificável).
- Na tela de login, **só se houver duelos locais**, um aviso discreto acima dos botões Google e Discord, sem confirmação: "Os duelos que você jogou sem conta ficam neste navegador e não entram na sua conta."
- Os duelos locais não são apagados: deixam de aparecer na janela "Duelos" enquanto a pessoa está logada e voltam ao sair.

## Critérios de aceite

- D1. Logado no PC, duelo jogado aparece na janela "Duelos" no celular (mesma conta).
- D2. Placar enviado que não bate com as jogadas é recusado; nada é gravado.
- D3. Excluir conta apaga os duelos dela.
- D4. Sem conta, o duelo funciona igual a hoje.
- P1. A primeira carga de `/friends` não traz a lista inteira: só a página 1 e o total.
- P2. Trocar de página busca só aquela página; ações na lista atualizam a página certa.
- `tsc`, `npm test`, `npm run check:data`, `npm run build` passam. Migração nova aplicada no `teste-login`; avisar o que rodar no banco principal antes do deploy.

## Feito (27/11)

- **Banco:** migração `007_link_duels.sql` (aplicada só no `teste-login`). Tabela `link_duels`: uma linha por jogador logado em cada duelo (desafiante ou quem respondeu), com o id do link, modo, dia, código do jogador no navegador, nome, jogadas e o placar recalculado (`{ won, score, tiles }`). Quem respondeu guarda também quem desafiou como veio no link e, se o desafiante tem conta, `rival_id`. Cascata: excluir a conta apaga as linhas dela e as linhas ligadas a ela (`rival_id`).
- **Servidor:** `src/lib/linkDuels.ts` e `/api/link-duels`. `POST` refaz a partida com `replay` e só grava o recalculado; placar que não bate: 409 `mismatch`, nada gravado (vale para o desafiante e para quem respondeu); só o desafio de hoje (±1 dia), uma vez por duelo (409 `exists`), nada contra si mesmo (409 `self`). `GET` devolve os duelos da conta (60 dias): rivais com conta pela linha deles (placar conferido); quem respondeu sem conta, pelas respostas do Redis, sem repetir quem já está na conta.
- **Navegador:** `src/lib/accountDuels.ts`. Logado, o `ChallengeButton` (fim de jogo, janela de Desafiar e "Chamar pro duelo") salva a partida do desafiante depois de copiar/compartilhar (sem atrasar o menu do celular), e o fim de jogo aberto por um link salva a de quem respondeu (e manda o nome da conta para o Redis). A janela "Duelos" logada lê só da conta (`accountRivals`): título "Duelos", sem o aviso do navegador; sem conta, tudo como antes ("Duelos deste aparelho" + aviso). Os duelos do navegador não são apagados: voltam ao sair.
- **Duelos antes do login:** não entram na conta. Na tela de login, só se houver duelos neste navegador: "Os duelos que você jogou sem conta ficam neste navegador e não entram na sua conta." (`hasLocalDuels`).
- **Paginação no banco:** `GET /api/friends[?fp=N&op=N]` devolve só a página (10) dos amigos e dos enviados, com os totais, e a quantidade de recebidos; `?list=friends|incoming|outgoing&page=N` devolve uma página. Ordem estável: amigos por username; pedidos por data e username. `/friends` busca só a página pedida, com Loading só na lista; ações recarregam a página atual e, se ela ficar vazia, voltam para a anterior (`usePage`). "Pedidos enviados" ganha paginação se passar de 10. A tela de nova sala (desligada) passa a receber só a primeira página de amigos.
- **Conferido** (build de produção, contas de teste no teste-login, apagadas: 0 contas e 0 duelos de teste no fim; massa da @guiizitos recriada): D1 A desafia logado e B responde logado; A num navegador vazio, a 375 px, vê o duelo com Bia na janela "Duelos". D2 placar inventado (desafiante: 409; respondente com jogadas que não terminam a partida: 400) e nada gravado. D3 excluir a conta de A apaga os duelos dela e o de B ligado a ela. D4 sem conta, o link sai com o apelido e nada chama `/api/link-duels`. Aviso no login só com duelos locais. P1 a 1ª carga traz 10 amigos, total 30, 12 recebidos e 5 enviados, numa chamada só; P2 página 3 busca só ela (com Loading na lista), remover lá recarrega a página 3 (9, total 29), e os pedidos da página 2, respondidos, voltam para a página 1. `tsc`, `npm test`, `check:data` e build passam.
- **Antes do deploy, no banco principal:** `npm run db:migrate` (aplica 003 a 007).

## Janela "Duelos": sem rival e "Chamar pro duelo" (dono, 27/11)

- Sem nenhum rival, a coluna da esquerda não tem mais o botão "Desafiar um amigo": só "Você ainda não tem duelos. Desafie alguém e o placar aparece aqui." Com rivais, o botão continua (rola até o "Chamar pro duelo" e leva o foco ao primeiro cartão).
- O "Chamar pro duelo" usa o mesmo componente da janela de Desafiar da tela de Amigos (`ChallengeModes`, extraído do `ChallengeDialog`): um cartão por modo de hoje; jogado → "como <nome> ✏️" e o botão de desafiar/copiar; não jogado → leva para jogar; sem conta, pede o apelido do jeito do `ChallengeButton`. O campo "Como seu amigo vai te ver" saiu.
- Conferido em 1280 e 375, logado e deslogado: sem rivais, sem o botão e com o aviso; 3 cartões; sem conta, o cartão do Pistas pede o apelido; sem rolagem lateral.

## Aviso de duelos locais em caixinha (dono, 27/11)

- O aviso da tela de login deixou de ter o estilo do subtítulo: virou uma caixinha discreta (fundo `track`, cantos de 12 px, padding 10 × 12 px) com o ícone `faCircleInfo` em `grape` à esquerda e o texto em `ink`, 13 px (o subtítulo tem 16 px): "Duelos jogados sem conta ficam só neste navegador." Continua só quando há duelos neste navegador.
- Espaço: 32 px entre o subtítulo e a caixinha (antes 28, colado como um bloco só de texto) e 28 px entre a caixinha e os botões (antes 12).
- Conferido no navegador (build de produção) em 1280 e 375: com duelos locais, a caixinha com fundo rgb(237, 232, 255), ícone circle-info rgb(75, 43, 214) à esquerda, texto rgb(29, 13, 102) a 13 px, 28 px até os botões, sem rolagem lateral; sem duelos locais, sem caixinha. `tsc` e build passam.

## Cartões de modo: "Jogue agora" (dono, 27/11)

- No modo ainda não jogado, o botão do cartão (`ChallengeModes`) virou o lime `LIME_DARKEN` com "Jogue agora" e a seta; saiu o "Ainda não jogou hoje" (o botão já diz). Conferido: os 3 cartões sem jogo com "Jogue agora" lime levando a /emoji, /opening e /clues.

## QA (28/11)

Testado pelo bot de QA: build de produção (cópia em `next start` na 3100), branch `teste-login`, Redis local do QA e contas `qa_*` apagadas no fim (0 restantes). Sem prints. Medido em 1280 e 375.

- **D1:** Ana desafia e Bia responde, as duas logadas. Num navegador vazio, na outra largura (1280 → 375 e 375 → 1280), a janela "Duelos" de Ana mostra o duelo com Bia ("1 x 0", "Você lidera").
- **D2:** placar inventado, de quem desafia e de quem responde, dá 409, e nada é gravado.
- **D3:** excluir a conta apaga os duelos dela e os ligados a ela (`rival_id`).
- **D4:** sem conta, `/api/link-duels` dá 401 e o duelo segue pelo navegador.
- **Mais regras do servidor:**
  - Responder de novo dá 409 `exists`; responder o próprio duelo dá 409 `self`.
  - Desafiante único por duelo (migração 011).
- **Janela Duelos:**
  - Logada: título "Duelos" sem o aviso do navegador e Skeleton enquanto carrega.
  - Sem conta: "Duelos deste aparelho" + "Partidas e duelos ficam neste navegador."
  - Sem rival: "Você ainda não tem duelos. Desafie alguém e o placar aparece aqui.", sem o botão.
  - "Chamar pro duelo" tem 3 cartões, com "Jogue agora" para `/emoji`, `/opening` e `/clues`. Sem conta e com o jogo feito, pede o apelido.
  - O acordeão mostra "Pistas #203", "Hoje, HH:MM", "1 x 0" e "Venceu".
- **Login:**
  - A caixinha só aparece com duelos locais: fundo `track` rgb(237, 232, 255), ícone circle-info, 13 px e 28 px até os botões.
  - Sem duelos locais, não aparece. Sem rolagem lateral.
- **P1 e P2:**
  - A 1ª carga traz 10 amigos e o total (23), sem `/api/friends` no navegador.
  - A página 3 busca só ela, com o Loading na lista e sem pular a altura.
  - Página estranha (−5) vira 1.
  - Os pedidos recebidos têm 2 itens na página 2, de um total de 12.
- `tsc`, `npm test`, `check:data` e o build passam.

Aprovada pelo QA em 28/11/2026.

## Foto do rival na janela "Duelos" (dono, 03/12)

Estado: **aprovado pelo QA (03/12)**.

Problema: logado, o rival com conta e foto aparece só com as iniciais, na lista da esquerda e no topo do placar. Causa: o `GET /api/link-duels` não devolve a foto, e a janela só desenha as iniciais.

- Rival **com conta e foto**: a foto do provedor (`users.image`, a atual, lida na hora) nos dois lugares, redonda, no mesmo tamanho de hoje (36 px na lista, 48 px no topo), com `referrerPolicy="no-referrer"` e `alt=""`.
- Rival **sem conta, sem foto ou com foto que não carrega**: as iniciais coloridas de hoje, sem mudança.
- A bolinha lime de "duelo novo" continua inteira por cima da foto (não pode ser cortada pelo círculo).
- Na resposta da API entra só a URL da foto do rival; nada de e-mail ou outro dado novo. Sem migração.
- Sem conta, a janela continua igual.

Critérios:

- F1. Rival com conta e foto: a foto aparece na lista e no topo do placar, em 1280 e 375.
- F2. Rival com conta sem foto, rival sem conta e foto quebrada (URL que dá erro): iniciais, sem ícone de imagem quebrada.
- F3. A bolinha de "novo" aparece inteira sobre a foto; trocar de rival troca a foto certa.
- F4. `GET /api/link-duels` só acrescenta a foto do rival e continua com 401 sem conta.

Feito (Dev, 03/12): F1 a F4 no código; `tsc` e `npm test` passam. Não conferido no navegador nem com a API no ar.

QA (03/12): **Aprovada pelo QA em 03/12/2026.** Build de produção numa cópia, 1280 e 375, com contas de teste num Postgres local com as migrações do projeto (nem o Neon nem os `.env*` foram usados). F1 a F4 passaram: rival que desafiou e que respondeu; com foto, sem foto, sem conta (Redis e link) e com foto quebrada (404 e falha de rede). Também passaram bolinha, troca de rival, carregando, sem rede, sem rival e sem conta.
Não testado: foto de uma conta real do Google ou do Discord e o rival "gui" no branch `teste-login` (precisa da chave do banco, que está no `.env`).
Fora desta mudança (já era assim): sem rede, quem tem duelos lê "Você ainda não tem duelos".

## Janela "Duelos" quando não carrega (dono, 03/12)

Estado: **aprovado pelo QA (03/12)**.

Problema: logado, se o `GET /api/link-duels` falha, a janela diz "Você ainda não tem duelos" mesmo para quem tem (`accountRivals()` devolve `null` e a lista fica vazia).

- Falhou (sem rede, erro do servidor ou 429): no lugar da lista, "Não deu para carregar seus duelos. Confira sua conexão e tente de novo." com `role="alert"`, em texto legível sobre o roxo, e o botão "Tentar de novo" embaixo, no estilo do "Desafiar um amigo" (que não aparece neste estado).
- "Tentar de novo" mostra o Skeleton e busca outra vez. Deu certo: a lista normal. Falhou: o aviso volta, e o foco do teclado não se perde.
- "Você ainda não tem duelos…" só aparece quando a busca deu certo e veio vazia.
- Aberta já num rival ("Ver placar") e falhou: o mesmo aviso na esquerda; depois do "Tentar de novo" com sucesso, abre esse rival. O lado direito fica como hoje.
- 401 (sessão acabou): segue como hoje, sem este aviso.
- Sem conta, nada muda.

Critérios:

- E1. Logado, com duelos e sem rede (e também com 500 e 429): aparece o aviso com "Tentar de novo", nunca "Você ainda não tem duelos", em 1280 e 375, sem rolagem lateral.
- E2. Com a rede de volta, "Tentar de novo" mostra o Skeleton e depois a lista; se falhar de novo, o aviso volta e o botão continua acessível pelo teclado.
- E3. Conta sem duelos e com rede: o texto de vazio de hoje.
- E4. Fechar e reabrir depois da falha busca de novo; aberta num rival, o "Tentar de novo" leva a ele.
- E5. Sem conta e 401: como hoje.

Feito (Dev, 03/12): E1 a E5 no código; `tsc` e `npm test` passam. Não conferido no navegador.

### QA: janela que não carrega (03/12)

Cópia em outra porta, build de produção, Postgres e Redis locais, contas `qa_` apagadas no fim; 1280 e 375. `tsc`, `npm test` e `npm run build` passam.

- E1 ✓ sem rede (pedido derrubado e rede desligada), 500, 503, 429 e 200 sem a lista (sem JSON, `{}`, `null`, `items: null`): aviso e "Tentar de novo", nunca o texto de vazio, sem rolagem lateral.
- E2 ✓ Skeleton, sucesso e falha repetida; Enter e Espaço: o foco volta ao botão se falhar, com contorno branco, e o Tab segue na coluna se der certo.
- E3 ✓ conta sem duelos: o texto de vazio; depois de uma falha, o "Tentar de novo" também chega nele.
- E4 ✓ fechar e reabrir busca de novo; busca antiga que chega tarde não troca a lista nem o aviso; "Ver placar" e `/?duelos=` abrem o rival certo depois da falha; busca adiantada que falhou abre com o aviso e o botão busca outra vez.
- E5 ✓ sem conta (duelo local e resposta do Redis no placar) e 401, ao abrir e no "Tentar de novo".
- Regressão ✓ F1 a F3 (51 de 51).
- Observação, baixa, não barra: um 200 com `items` que não é lista (`{"items":{}}` ou texto) deixa o Skeleton para sempre, até fechar e reabrir. A nossa rota não responde assim. Conserto: `Array.isArray(res.data?.items)` em `accountDuels.ts`.
- Não testado: aparelho real, leitor de tela falando, Neon.

Aprovada pelo QA em 03/12/2026.
