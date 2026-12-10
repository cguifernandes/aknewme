# Menos texto de apoio (dono, 04/12)

Estado: **pedido do dono, aprovado (04/12)**. Caminho: spec → Dev → QA.

Pedido: "tem muitos lugares do sistema que têm muita descrição, muito texto à toa". Sai o texto de apoio que só repete o título, o botão ou o que já está ao lado. O dono aprovou a lista do levantamento (itens 1 a 30) e as recomendações do orquestrador para os casos com regra ou prazo (31 a 41).

Regras gerais:
- Sai só o texto visível. Sem buraco: o espaçamento fica como se o texto nunca tivesse existido (margens, `gap`, alturas mínimas e esqueletos de carregamento ajustados). Nada muda de lugar além disso.
- Onde o texto ajudava o leitor de tela a entender um número ou ícone (itens 9, 18 e 26), a informação continua só para leitor de tela (`sr-only` ou `aria-label`), sem texto visível.
- Constante que ficar sem uso sai do código (`duelTexts.ts` e outros). Testes que conferiam esses textos são atualizados.
- Não mexe no modo Tamanho (`/scale`) nem nas salas (desligadas).
- Atenção: há mudanças aprovadas e ainda não publicadas na janela "Duelos" (foto do rival e aviso quando não carrega, spec 14). Elas ficam como estão.

## Saem (1 a 30)
Os arquivos são pontos de partida do levantamento; confira o texto antes de apagar.

Fim de jogo, aba de duelo
1. `DuelPitch.tsx`: embaixo do título ("Será que alguém bate o seu placar?" e os outros do `PITCH`), sai "Seu amigo joga o mesmo #N sem ver as suas jogadas. No fim, os dois placares aparecem lado a lado." O "?" (`DuelHelp`) continua igual.

Janela "Duelo de hoje" (linha de estado de cada modo, `FriendChallengeButton.tsx` e `ChallengeModes.tsx`; textos em `duelTexts.ts`)
2. Sai `stateNotPlayed` ("Ainda não jogou hoje").
3. Saem `stateEmoji`, `stateOpening`, `stateRescue`, `stateClues` e `stateLost` ("Você fez 4/5" etc.).
4. Sai `stateSent` ("Esperando seu amigo jogar").
5. Sai `stateAccepted` ("Aceitou · jogando").
6. Sai `stateAnswered` ("Amigo terminou").
7. Sai `unlocksLater` ("o duelo libera depois").
Com 2 a 7, a linha de estado inteira some do cartão; ficam o nome do modo, os quadros de convite e os botões.

Janela "Duelos"
8. Sai "Placar de cada rival." embaixo do título, com e sem conta (`DuelsDialog.tsx` e a 1ª frase de `noAccountDuels`; a 2ª frase fica, item 35).
9. Sai "Você lidera" / "Fulano lidera" / "Empatados" ao lado do placar (`DuelsRival.tsx`). Fica para leitor de tela.
10. Lista vazia: fica só "Você ainda não tem duelos." (sai "Desafie alguém e o placar aparece aqui.").
11. Sai o texto embaixo de "Chamar pro duelo" (`DuelInvite.tsx`).

Link de duelo (`/duel`, `DuelIntro.tsx`)
12. Passo "Sem espiar": fica só o título do passo.
13. Passo "Lado a lado": fica só o título do passo.
14. No cartão "As rodadas de Fulano" (Emoji), sai "No empate, ganha quem acertou mais de primeira." Fica no quadro "Quem vence?".

Fim de jogo, outras abas
15. `DailyFeedback.tsx`: saem os `hint` ("Resolvi rápido", "Desafio equilibrado", "Exigiu demais").
16. `EndCard.tsx`, cartão "Segue no X": fica título e botão.
17. `EndCard.tsx`, cartão "Apoie o aknewme": fica título e botão.
18. `EndResult.tsx`: sai o texto visível "N de M vidas restantes" / "Sem vidas restantes". Fica para leitor de tela.

Home
19. `page.tsx`: sai o subtítulo "Adivinhe o anime pelos emojis, pela opening ou pelas pistas." embaixo do h1. Metadados e imagem de compartilhamento não mudam.
20. `ArchiveCard.tsx`: sai "Perdeu algum dia? Jogue os desafios que ficaram para trás."

Estatísticas sem partidas
21. `StatsBoard.tsx` e `StatsCompact.tsx`: sai "Jogue o desafio de hoje do Modo X…". Ficam "Nada por aqui ainda" e "Jogar agora".

Durante o jogo
22. `CluesGame.tsx`: sai "Cada pista que você abre tira 1 ponto."
23. `OpeningPlayer.tsx`: sai "O trecho sai da parte mais famosa da música, não dos primeiros segundos." (fica o selo "Começa no refrão").

Amigos
24. `FriendsPanel.tsx`: sai o subtítulo "Seus amigos e um atalho para desafiar no desafio de hoje."
25. `IncomingRequests.tsx`: fica só "Nenhum pedido novo".
26. `FriendRow.tsx`: sai "Você lidera" / "Você está atrás" / "Empate" ao lado do placar. Fica para leitor de tela. "Sem duelos" (sem placar) fica.
27. `EmptyFriends.tsx`: sai o texto embaixo de "Sua turma ainda está vazia" e as descrições dos passos; ficam os títulos dos passos.
28. Sem usuário (`NeedHandle`): sai "Escolha o seu para adicionar amigos."; fica "Seus amigos te acham pelo usuário.", o título e o botão.

Desafios anteriores e login
29. `archive/page.tsx`, cartão bloqueado: sai "Siga @… no X para liberar todos." (fica o botão "Seguir e liberar").
30. Login: sai "Entre para adicionar amigos e desafiá-los." (`LoginCard.tsx`); "Passo 2 de 2 · último" vira "Passo 2 de 2" (`HandleStep.tsx`); sai "É por ele que seus amigos te acham e te desafiam." (`HandleStep.tsx`).

## Casos com regra ou prazo (31 a 41)
31. Cartão "Desafios" em Amigos (`challengedHint`): fica só "até meia-noite".
32. `/archive`: fica só "Eles não contam nas estatísticas nem na sequência." (sai "Jogue os dias que você perdeu nas últimas duas semanas.").
33. "?" do duelo no fim de jogo (`DuelHelp`): fica igual (vira o único lugar com a explicação do item 1).
34. Descrição dos modos nos cartões da home: fica.
35. Avisos de "sem conta": ficam.
36. Regras do usuário (formato e troca única): ficam.
37. Página de apoio: a frase "ajuda a pagar o servidor…" aparece uma vez só (fica a da abertura da página; sai a 1ª frase do cartão "Faça uma doação"). O aviso de comissão das lojas aparece uma vez só, o que fica ao lado dos links das lojas (obrigatório pela Amazon).
38. Aviso do resgate da Opening: fica.
39. "Dica N · libera após N erros" no Emoji: fica.
40. Pergunta do Mais ou Menos: fica.
41. Parágrafos do "Como jogar": ficam.

Pendente com o dono, fora desta mudança: a página de apoio diz "feito por fãs" e o rodapé diz "feito por uma pessoa só".

## Critérios
- M1. Nenhum dos textos de 1 a 32 e 37 aparece na tela, em 1280 e 375, logado e sem conta, nos estados de cada item.
- M2. Nenhum buraco, corte ou salto de layout onde o texto saiu; esqueletos de carregamento sem a linha que sumiu.
- M3. Leitor de tela ainda diz quem lidera (9 e 26) e quantas vidas restam (18).
- M4. 33 a 36 e 38 a 41 continuam iguais; aviso de comissão aparece uma vez em /support.
- M5. `tsc` e `npm test` passam; nenhuma constante sem uso sobra.

## Dev (04/12)
Feito: 1 a 41 no código. `tsc` e `npm test` passam. As constantes que ficaram sem uso saíram (`state*` e `unlocksLater` em `duelTexts.ts`, `resultLine`, os `hint` do `DailyFeedback`). Não conferido no navegador.
- 2 a 7: a linha de estado saiu também do esqueleto de carregamento do cartão. O aviso de erro do cartão ganhou um id próprio.
- 9, 18 e 26: o texto saiu da tela e ficou só para o leitor de tela (`sr-only`). Em 26, "Sem duelos" continua visível.
- 16 e 17: o espaço entre o título e o botão do cartão ficou igual ao de antes (`gap-2`).
- 37, desvio: a frase da Amazon ("Como associado da Amazon, o projeto ganha com compras qualificadas.") estava só no aviso da abertura. Ela passou para o aviso ao lado das lojas, que é o único que ficou.
- `GameCard`: a descrição passou a ser opcional (item 20).

## QA (04/12)

**Reprovada pelo QA em 04/12/2026: 1 falha (M2).** Cópia em outra porta, build de produção, Postgres e Redis locais, contas `qa_` apagadas no fim; 1280×720 e 375×667, logado e sem conta. `tsc`, `npm test` e `npm run build` passam.

- ✗ M2 (média-baixa), janela "Duelo de hoje", modo ainda não jogado: o "Jogue agora" fica 48 px mais baixo que o "Enviar duelo" dos outros cartões e pula 48 px quando o carregamento termina (o esqueleto ainda guarda o espaço da linha de baixo que saiu, item 7). Passos: logado, jogar Emoji e Opening e não jogar Pistas; em /friends, "Duelar com" um amigo, a 1280. Esperado: o botão no mesmo lugar no esqueleto e nos 3 cartões. Visto: esqueleto em 62 px e Pistas em 110 px do topo do cartão. Print: `1280-duelo-hoje-carregando` e `1280-duelo-hoje-ana`. A 375 não medi esse caso (os 3 modos estavam jogados).
- ✓ M1: nenhum dos textos de 1 a 32 e 37 aparece, nos estados pedidos (fim de jogo nas 3 abas, "Duelo de hoje" antes de jogar, enviado, aceito e placar pronto, "Duelos" com rivais, vazia, com e sem conta, `/duel`, home, estatísticas vazias, Pistas, Opening, `/friends` com amigos, vazio, sem pedidos, sem usuário e Desafios, `/archive` livre e bloqueado, `/login` e passo 2, `/support`). Sem rolagem lateral. Os textos do item 1 só ficam no balão do "?" (33).
- ✓ M2 no resto: sem buraco nem corte nos prints; passos do `/duel` centrados no número; cartões do X e de apoio com a mesma altura.
- ✓ M3: o leitor de tela ouve quem lidera (9, com e sem conta; 26) e as vidas (18, em resultado antigo com corações: a partida de hoje do Emoji não mostra corações).
- ✓ M4: "?" do duelo, descrições dos modos, avisos de sem conta, regra do usuário, dicas do Emoji e "Como jogar" continuam. Em `/support`, o aviso de comissão aparece 1 vez, com a frase da Amazon, e "ajuda a pagar o servidor" 1 vez. O resgate da Opening e o Mais ou Menos não foram abertos: os arquivos não estão no diff.
- ✓ M5. Observação: `howToTitle` e `cancelButton` em `duelTexts.ts` já estavam sem uso antes desta mudança.
- ✓ Regressão da spec 14: foto do rival 51 de 51; aviso quando não carrega igual ao aprovado.
- Não testado: aparelho real, leitor de tela falando, Neon.
- Prints: `Shared\aknewme-prints\menos-texto\`.

## Conserto depois do QA (orquestrador, 04/12)
- M6. Janela "Duelo de hoje": o botão de cada cartão ("Jogue agora", "Enviar duelo", "Ver placar" etc.) fica na mesma altura nos 3 cartões e no esqueleto de carregamento, sem pular quando a lista carrega. O esqueleto não guarda mais o espaço da linha "o duelo libera depois" (item 7); os botões sobem para a posição dos cartões já jogados (62 px do topo a 1280). Conferir a 1280 e a 375, com 0, 1, 2 e 3 modos jogados e com convite enviado ou aceito.
- Limpeza: `howToTitle` e `cancelButton` em `duelTexts.ts` já estavam sem uso; saem.

## Dev: M6 (04/12)
- Os botões dos cartões do "Duelo de hoje" ficam logo abaixo do nome (`pt-4`, sem `mt-auto`), no cartão não jogado, no jogado (`FriendChallengeButton`) e no esqueleto. A altura do cartão vizinho não os empurra mais para baixo. O "Copiar link" e o bloco do convite continuam embaixo do botão.
- O esqueleto tem só o botão, sem a linha de baixo. Quando um modo jogado carrega, o "Copiar link" aparece embaixo e o cartão cresce, mas o botão não muda de lugar.
- `howToTitle` e `cancelButton` saíram de `duelTexts.ts`. `CARD_FOOT` deixou de ser exportado, porque só o `FriendChallengeButton` o usa.
- `tsc` e `npm test` passam. Não conferido no navegador.

## QA: reteste M6 (04/12)

**Aprovada pelo QA em 04/12/2026.** Cópia em outra porta, build de produção, Postgres e Redis locais, contas `qa_` apagadas no fim; 1280×720 e 375×667, logado. `tsc`, `npm test` e `npm run build` passam.

- ✓ M6: com 0, 1, 2 e 3 modos jogados, convite enviado, aceito e placar pronto, o conteúdo de cada cartão começa no mesmo ponto logo abaixo do nome (46 px do topo do cartão; o botão a 62 px). Vale no esqueleto e nos 3 cartões, medido quadro a quadro da abertura até 2 s depois de carregar: nenhum pulo. Com convite, o bloco do convite começa nesse mesmo ponto.
- Desvio aceito, visto: quando o modo jogado carrega, o "Copiar link" aparece e o cartão cresce de 126 para 174 px. A 1280 o cartão mais curto fica com espaço vazio embaixo (até 80 px com convite ao lado), porque a linha de cartões tem a altura do maior. O botão não se mexe.
- ✓ Regressão: janela "Duelo de hoje" e "Duelos" iguais ao teste anterior; foto do rival 51 de 51; aviso quando não carrega igual ao aprovado.
- Não testado: aparelho real, leitor de tela falando, Neon.
- Prints: `Shared\aknewme-prints\menos-texto\m6-*`.
