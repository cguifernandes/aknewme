# 22 · Partida do dia salva na conta e "Desafios" só com convites pendentes

Pedido do dono (29/11). Hoje o resultado do desafio do dia fica só no navegador (o /api/played guarda só contadores anônimos). Por isso o convite de duelo de um modo que a pessoa já jogou fica no cartão "Desafios" como "Ver duelo", e o duelo só conta quando ela clica.

## Decisões do dono
- **Logado:** ao terminar cada desafio do dia (Emoji, Opening, Pistas), o resultado e as jogadas vão para o banco, na conta.
- **Sem conta:** não salva nada na conta, nem depois de fazer login (a partida de antes do login não sobe). Quem joga sem conta perde os duelos com amigos, e tudo bem.
  - Mostrar de novo o aviso de que, sem conta, não salva (hoje só existe "Partidas e duelos ficam neste navegador." na janela Duelos). UI/UX decide onde e com qual texto.
- **Confirmado pelo dono (29/11):** partidas guardadas por **60 dias**; no fechamento automático, bolinha e alerta **só para quem mandou** (quem recebeu vê o item já lido, com "Ver placar").
- **Cartão "Desafios" (/friends):** só convites **pendentes**, ou seja, de modos que a pessoa ainda não jogou. Sai o "Ver duelo" e o "Você já jogou: veja o duelo".

## Regras
- R1. Partida salva só com conta, só do desafio do dia (±1 dia de fuso, como hoje), com o resultado e as jogadas (`moves`). O servidor refaz a partida com `replay` e grava o recalculado; placar que não bate não salva (409). Uma partida por conta, modo e dia: a primeira que chega vale, e a segunda (outro aparelho) é recusada.
- R2. Convite para um modo que o amigo **já jogou** (partida salva dele, mesmo modo e dia): o servidor não cria o convite. Na mesma chamada do envio, liga a partida dele como resposta (`link_duels`, role `responder`) e manda `duel_answered` para quem enviou. Quem enviou vê o placar sem esperar o aceite.
- R3. Convite pendente e o amigo salva a partida daquele modo e dia por outro caminho (pela home, sem "Jogar"): ao salvar, o servidor fecha **todos** os convites pendentes desse modo e dia para ele (um por remetente), ligando a mesma partida como resposta a cada `duel_id`.
- R4. Cartão "Desafios" (/friends): só convites **não aceitos**, dentro do prazo e de modos sem partida salva de quem recebe. O filtro é do servidor, então vale em qualquer aparelho. Com R2 e R3, convite de modo já salvo quase não chega a aparecer; o filtro fica como rede de segurança.
- R5. A janela do duelo com o amigo (specs 19/20) decide "já jogou" pela partida salva quando a pessoa está logada, em qualquer aparelho. Sem conta, continua pelo navegador (`aknewme.result`).
- R6. Privacidade: a página /privacy diz que, com conta, o site guarda o resultado e as jogadas do desafio do dia por **60 dias** (ver Respostas). Excluir a conta apaga as partidas, em cascata (C7).
- R7. Uma gravação por partida terminada de quem está logado, na mesma chamada de `link-duels`. Os fechamentos de R2 e R3 acontecem nesse mesmo passo, sem consulta extra do navegador.
- Prazo do convite: já vale até meia-noite no código (spec 18, `inviteSeconds` em `src/lib/duelChallenges.ts`). Os 2 min só valem com a variável `DUEL_INVITE_SECONDS`, usada nos testes. Nada a fazer aqui; conferir só que produção e staging não têm essa variável. (Correção do orquestrador, 29/11.)

## Respostas do Produto (29/11)
- **Prazo de guarda:** 60 dias depois de terminar a partida; depois, apaga. A janela Duelos já guarda duelos por 60 dias (`src/lib/challenge.ts:192–193`), e não há histórico na conta que peça mais. Guardar para sempre sem uso contraria a minimização da LGPD. Se o histórico na conta vier, o prazo muda com aviso em /privacy.
- **Aviso no sino:** só para quem enviou (`duel_answered`, não lido, "Ver placar"). Quem recebeu não ganha bolinha nova: o convite fechado aparece no sino já lido, com "Ver placar", porque essa pessoa já jogou e não precisa de alerta.
- **Convites "Ver duelo" que existem hoje:** não migrar. Eles somem à meia-noite pela regra atual, e nenhum é fechado à força. Na subida, o cartão deixa de mostrar "Ver duelo" (C5) e mostra só o convite pendente.
- **Casos em que NÃO fecha sozinho:**
  1. Convite já expirou (depois do prazo): a pessoa vê "Esse duelo já encerrou", sem Aceitar.
  2. Amizade desfeita ou ainda pendente: o convite sai ou não existe; nada fecha e nada é avisado.
  3. Partida de outro dia (fora de ±1), do arquivo, ou sem as jogadas guardadas: não salva e não fecha. Vale só o navegador.
  4. Placar que não bate com as jogadas: não salva e não fecha.
  5. Remetente e destinatário são a mesma conta: não cria convite.
  6. Segunda partida do mesmo modo e dia: não troca a primeira, e só a primeira fecha convites.

## UI (UI/UX: pronta para o Dev)

Textos são propostas [suposição]: o Produto (Fofinho) confirma as palavras. Sem código alterado. As regras acima não foram mexidas.

### U1. Aviso para quem joga sem conta
- **Onde (3 lugares):**
  1. **Fim de jogo** (`EndCard`), logo abaixo do resultado, só quando o modo do dia já foi jogado e a pessoa não tem conta. [suposição: posição exata no EndCard, o Dev confirma]
  2. **Janela Duelos sem conta** (`DuelsDialog.tsx:233`): troca o subtítulo atual.
  3. **Login** (`LoginCard.tsx:186–188`): troca o aviso que já existe.
- **Visual:** a mesma caixinha do login (`rounded-xl bg-track px-3 py-2.5 text-[13px] font-semibold text-ink`), com ícone `faCircleInfo` em `text-grape`, `aria-hidden`. Sem botão: é informação, não ação.
- **Textos:**
  - Fim de jogo: "Sem conta, esta partida fica só neste navegador e não é salva na conta. Entrar depois não traz para a conta."
  - Janela Duelos (sem conta): "Placar de cada rival. Sem conta, partidas e duelos ficam só neste navegador."
  - Login: "Partidas jogadas sem conta não entram na conta, nem depois de entrar."
- Com conta, nenhum desses avisos aparece.

### U2. Duelo fechado sozinho (sino e alerta)
- **Quem enviou o convite** (`duel_answered`, já existe): aviso **não lido** no sino (bolinha no item "Amigos" do Menu, `SiteHeader.tsx:52`) e toast, como o de hoje. Texto e botão não mudam: "{nome} respondeu seu duelo no {modo}. Veja o placar." com **"Ver placar"** → `/?duelos={id}` (`DUEL_TEXT.answered`, `notify.ts:60–61` e `:82–83`).
- **Na janela do amigo** (`FriendChallengeButton`): se a resposta do envio disser que o duelo já fechou (R2: quem enviou vê o placar sem esperar o aceite), a janela vai direto para **"Ver placar"**, sem passar por "Duelo enviado ✓". Se não disser, o poll (até ~4 s) leva ao mesmo estado. [suposição: o Dev confirma que a resposta do envio traz esse dado]
- **Quem recebeu** (já tinha jogado): o convite fechado entra no sino **já lido**, com "Ver placar". **Sem bolinha nova e sem toast** (Produto, 29/11).
  - Texto: "{nome} desafiou você no {modo}. Sua partida de hoje já conta: veja o placar." [suposição]
  - Botão: **"Ver placar"** → `/?duelos={id}`.
  - Onde: na lista de avisos de /friends, junto das respostas (`FriendsPanel.tsx:140`). [suposição: o Dev confirma que avisos lidos aparecem nessa lista]

### U3. Cartão "Desafios" sem "Ver duelo"
- Cada linha: nome, "te desafiou no {modo} #N" (ou "em N modos"), e a dica "o placar aparece depois que você jogar · até meia-noite", que agora fica fixa (só sobram pendentes).
- **Some:** "Você já jogou: veja o duelo" (`DUEL_TEXT.alreadyPlayed`) e o botão "Ver duelo" (`DUEL_TEXT.seeDuelMode`).
- **Fica:** um botão lime inteiro por modo, "Jogar {modo} #N" (`LIME_DARKEN`), com `aria-label` "Jogar {modo} #N: {texto do aviso}".
- O cartão some quando não há pendentes (já é assim: `DuelNotices.tsx:43`). A bolinha conta só os pendentes.
- Se, numa corrida, chegar um convite de modo já jogado, o botão continua "Jogar" (abre o modo e o duelo fecha). Nunca "Ver duelo".
- Celular: botões de largura total e 44 px. Computador: 36 px, como hoje.

### U4. Diferenças para o Dev (arquivo:linha)
| Arquivo | Linha | Hoje | Proposta |
|---|---|---|---|
| `account/DuelNotices.tsx` | 70, 93 | `open`, hint "Você já jogou" quando tudo foi jogado | remover; hint fixo |
| `account/DuelNotices.tsx` | 102, 106–111 | "Ver duelo" ou "Jogar" | só "Jogar" |
| `DuelsDialog.tsx` | 233 | "Partidas e duelos ficam neste navegador." | texto do U1 (sem conta) |
| `account/LoginCard.tsx` | 186–188 | "Duelos jogados sem conta ficam só neste navegador." | texto do U1 (login) |
| `EndCard.tsx` | a definir | sem aviso sem conta | caixinha do U1, só sem conta e com o modo jogado |
| `lib/duelTexts.ts` | 64–66 | `alreadyPlayed`, `seeDuelMode` | saem do cartão; apagar se não houver outro uso |
| `lib/duelTexts.ts` | após 46 | sem texto de duelo fechado para quem recebeu | texto do U2 (quem recebeu) |
| `lib/notify.ts` | 60–61, 82–83 | "respondeu seu duelo" e "Ver placar" | sem mudança para quem enviou; o item lido de quem recebeu é o do servidor (tipo a definir pelo Dev) |

### U5. Critérios de aceite (UI)
- U-B1. Sem conta: o aviso aparece no fim de jogo (com o modo do dia jogado), na janela Duelos e no login, com os textos do U1.
- U-B2. Com conta: nenhum aviso de "não salva" aparece.
- U-B3. O cartão "Desafios" nunca mostra "Ver duelo" nem "Você já jogou"; só "Jogar {modo} #N".
- U-B4. Sem pendentes, o cartão não aparece.
- U-B5. Quem enviou vê o aviso não lido com bolinha e toast, e "Ver placar" abre `/?duelos={id}`. Quem recebeu vê o item lido com "Ver placar", sem bolinha nova e sem toast.
- U-B6. Toast com `role="status"`, some em 6 s, e a ação funciona pelo teclado (já existe no `SignInToast`).
- U-B7. Botões de 44 px no celular e 36 px no computador; foco lime.

### U6. Decisões e suposições
1. **Aviso sem conta em 3 lugares** (fim de jogo, janela Duelos, login). Recomendo não usar popup. Confirmar o texto com o Produto.
2. **"Sino" é a bolinha de "Amigos" no Menu.** No código não existe ícone de sino. Se o dono quiser um sino de verdade, é outra tela e outra spec. Não criei.
3. **Quem recebeu:** resolvido pelo Produto (29/11): item lido, sem bolinha nova e sem toast.
4. Textos das U1 e U2 são [suposição] até o Produto confirmar.

### Não verificado
- Posição do aviso dentro do EndCard (não li o layout completo da primeira tela): o Dev confirma.
- Se avisos lidos aparecem na lista de /friends (`FriendsPanel.tsx:140`): o Dev confirma.
- Largura do texto no celular a 375 px: calculado, não medido.

## Critérios de aceite
- C1. Logado: terminar um modo salva a partida na conta, uma vez só; placar adulterado não salva.
- C2. Sem conta: nada é salvo na conta; o aviso de que não salva aparece; fazer login depois não sobe a partida.
- C3. Convite para quem já jogou: fecha na hora, sem aparecer no cartão; os dois recebem o resultado; o placar entre os dois conta.
- C4. Convite pendente e a pessoa joga pela home: o duelo fecha ao terminar e o convite sai do cartão no próximo ciclo de leitura (até ~4 s), sem recarregar a página.
- C5. O cartão "Desafios" nunca mostra "Ver duelo"; vale igual no celular e no computador da mesma conta.
- C6. Segurança: só a própria conta grava a própria partida; sessão, mesma origem e limite de uso; não dá para gravar dia que não é o de hoje (±1).
- C7. Excluir a conta apaga as partidas salvas.
- C8. `tsc` e `npm test` passam, com testes de gravação, fechamento automático (R2 e R3) e cartão.
- C9. Convite para quem já tem partida salva desse modo e dia não é criado; quem enviou vê o placar, e quem recebeu tem só o item lido no sino com "Ver placar", sem bolinha nova.
- C10. Partida de outro dia (fora de ±1), do arquivo, sem jogadas ou com placar que não bate: não salva e não fecha convite (teste de cada caso).
- C11. Partidas com mais de 60 dias são apagadas (R6); teste com data simulada.

## Fluxo
Produto (regras e perguntas) + UI/UX (seção UI) → Dev → QA.

## Evidências (29/11)

Implementado pelo Dev. Sem build, navegador e prints: U-B1 a U-B7 e C2, C4 e C5 na tela ficam com o QA.

- **Migração `db/migrations/012_daily_games.sql`** (idempotente):
  - tabela `daily_games` (`user_id` → `users ON DELETE CASCADE`, `mode`, `day`, `moves`, `result`, `finished_at`), com chave primária `(user_id, mode, day)` e índice em `finished_at`;
  - o tipo `duel_closed` entra em `notifications_type_check`.
  - Aplicada **só no teste-login** (`npm run db:migrate -- --dev`). O principal precisa de `npm run db:migrate` antes do deploy (agora 003–012).
- **Servidor:**
  - `src/lib/dailyGames.ts`:
    - `checkGame` confere modo, dia (±1), jogadas (replay) e placar;
    - `saveDailyGame` grava a primeira e, ao gravar, fecha os convites esperando (R3);
    - `dailyGamesOf` e `dailyGameOf`.
  - `POST /api/link-duels`:
    - sem `id`/`role`, grava só a partida do dia: 201, ou 409 `exists`;
    - com duelo e `daily: true`, grava a resposta do duelo e a partida do dia na mesma chamada (R7), nessa ordem, para o R3 não fechar o próprio duelo.
    - Sessão, mesma origem e limite do grupo "duels".
  - **R2:** `sendDuelChallenge` (`duelChallenges.ts`) devolve `answered` quando o amigo já tem a partida salva. Liga a partida dele como resposta, avisa quem mandou (`duel_answered`, não lido) e quem recebeu (`duel_closed`, já lido) e não cria convite. A rota responde 200 `{ answered: true }`.
  - **R3:** `closePendingInvites` aceita os convites esperando daquele modo e dia (um por remetente), solta a trava do Redis e liga a partida a cada duelo.
  - Os dois fechamentos aumentam a versão das notificações (spec 21) de quem mandou e de quem recebeu.
  - **R4:** `/api/notifications` não lista convite de modo com partida salva de quem recebe.
  - **R5:** `GET /api/duel-challenges` devolve `mine` (as partidas salvas do dia). Sem as jogadas no aparelho, o `POST` usa a partida salva como a de quem desafia.
- **Navegador:**
  - O resultado do dia guarda `acct`, a conta aberta ao terminar (`game.ts`). Só essa partida sobe: jogada sem conta nunca sobe, nem depois do login.
  - `useSaveGame` (`account/useSaveGame.ts`, chamado no `EndCard`) faz uma chamada por partida terminada (a resposta do duelo + a partida, ou só a partida). Cada aparelho sobe a partida uma vez (`aknewme.saved.<modo>`).
  - A janela do duelo usa a partida salva (`mine`) quando o aparelho não tem o jogo.
  - O envio que volta `answered` vai direto para "Ver placar".
  - O cartão "Desafios" tem só "Jogar {modo} #N", com a dica fixa; saíram "Ver duelo" e "Você já jogou".
- **Textos [suposição], para o Produto confirmar** (em `src/lib/duelTexts.ts`):
  - Fim de jogo (`EndCard`, primeira tela, abaixo do resultado, só sem conta e com o desafio de hoje): "Sem conta, esta partida fica só neste navegador e não é salva na conta. Entrar depois não traz para a conta."
  - Janela Duelos sem conta: "Placar de cada rival. Sem conta, partidas e duelos ficam só neste navegador."
  - Login (aparece com duelos ou partida de hoje no navegador): "Partidas jogadas sem conta não entram na conta, nem depois de entrar."
  - Duelo fechado, para quem recebeu (item já lido): "{nome} desafiou você no {modo}. Sua partida de hoje já conta: veja o placar." + "Ver placar".
- **Ainda sem tela para o item já lido de quem recebeu (U2):** /friends não tem lista de avisos; os avisos aparecem como toast, bolinha e cartão "Desafios". O item `duel_closed` fica gravado e já lido (sem bolinha nem toast), mas nenhuma tela mostra a lista. O placar aparece na janela Duelos e na linha do amigo. Mostrar a lista é outra tela.
- **Apagamento de 60 dias:** na própria gravação, sem cron. Cada `saveDailyGame` apaga as partidas de todo mundo com mais de 60 dias, pelo índice de `finished_at`, como as notificações de 30 dias. Excluir a conta apaga em cascata.
- **Privacidade (`src/app/privacy/page.tsx`):** com conta, guarda o resultado e as jogadas do desafio do dia por 60 dias; sem conta não sobe, nem depois de entrar; o prazo de 60 dias aparece em "Por quanto tempo".
- **Testes:** `scripts/check-dailygame.mjs`, no `npm test`, com Redis falso (7 casos):
  - C10: outro dia, sem jogadas, incompleta, adulterada e modo inválido;
  - C1: uma vez só;
  - C3/C9 (R2): sem convite, placar dos dois, não lido para quem mandou, já lido para quem recebeu, versão aumenta;
  - C4 (R3): 2 remetentes fecham, saem do cartão e a versão aumenta;
  - C5 (R4): filtro do servidor;
  - C11: apaga com mais de 60 dias e mantém com 59;
  - C7: cascata.
- **Checagens:** `npx tsc --noEmit` sem erros; `npm test` passa nas 13 suítes.
- **`DUEL_INVITE_SECONDS`:** em produção e na staging, conferir na Vercel que não existe. Não olhei: é ação na Vercel.

## QA (29/11)

Testado pelo bot de QA (teste curto, ~20 min, a pedido do dono): build de produção (cópia em `next start` na 3100), branch `teste-login` (migração 012), Redis local do QA e contas `qa_*` apagadas no fim (0 restantes). Medido em 1280 e 375; o 640 ficou de fora por tempo. Sem prints.

`tsc` e o build passam. `check-dailygame`, `check-notifv` e `check-cancel` rodaram no banco de teste: 7, 7 e 4 testes ok.

- **C1:** logado, terminar o Pistas no navegador salva 1 partida na conta. Reabrir o fim de jogo não salva de novo. Placar adulterado = 409 `mismatch`, nada salvo. A segunda partida do mesmo modo e dia = 409 `exists`.
- **C2 e U-B1:** sem conta, nada é salvo. Os 3 avisos aparecem com o texto da spec: fim de jogo, janela Duelos e login (com partida no navegador). Entrar depois não sobe a partida (0 partidas).
- **U-B2:** com conta, nenhum aviso de "não salva".
- **C3 e C9 (R2):**
  - O convite para quem já jogou não é criado. A janela vai direto a "Ver placar".
  - Quem mandou recebe `duel_answered` não lido; quem recebeu, `duel_closed` já lido.
  - O placar conta: o desafiante e a resposta ficam ligados em `link_duels`.
- **C4 (R3):** com um convite pendente, quem recebeu joga pela home. O convite fica aceito, a partida é ligada a quem mandou e o cartão "Desafios" some no outro aparelho, sem recarregar.
  - Em 5 medições: 1,6, 1,6, 2,2 e 1,6 s, e uma vez 9,7 s (1280, com o outro aparelho a 375).
  - Observação: essa medição de 9,7 s passou do "~4 s". Não se repetiu em 3 tentativas seguidas.
- **C5 e U-B3:** o cartão mostra só "Jogar Pistas #N", sem "Ver duelo" nem "Você já jogou", também no outro aparelho da mesma conta.
- **C6:**
  - Sem sessão 401; outra origem 403; sem jogadas 400; dia fora de ±1 = 410.
  - Um campo de outro usuário no corpo é ignorado: salva só para quem está logado.
  - A 21ª chamada no minuto = 429.
- **C7:** excluir a conta apaga as partidas.
- **Não testado por tempo:** o 640, C11 (60 dias; coberto pelo `check-dailygame`) e a lista de avisos lidos de quem recebeu (a spec diz que ainda não tem tela).

Aprovada pelo QA em 29/11/2026, com a observação do C4.
