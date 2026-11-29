# 20 · Convite de duelo chega rápido e quem mandou pode cancelar

Pedido do dono (29/11), testado na staging com um amigo: o convite levou mais de 1 minuto para aparecer para o amigo. E quer um botão para remover o duelo — **só quem mandou** cancela (decisão do dono).

## Causa da demora (diagnóstico)

- O navegador só busca as notificações ao abrir a página, ao voltar para a aba e a cada **60 s** (`POLL_MS` em `src/lib/notify.ts`).
- Em /friends existe a consulta de versão a cada 20 s (spec 17), mas só liga quando **já há duelo em aberto** com um amigo. Quem ainda não tinha nenhum duelo (o caso do teste) espera até 60 s.
- O envio no servidor é imediato (a notificação já está no banco quando o "Duelo enviado" aparece).

## Regras

### A. Convite chega rápido
- Com a aba visível e conta logada, as notificações são consultadas a cada **15 s** (era 60 s). Aba escondida: não consulta.
- Ao voltar para a aba **ou** a janela ganhar foco: consulta na hora (uma vez só se vierem os dois eventos juntos, como em FriendsPanel).
- Meta: o convite aparece para o amigo em **até ~15 s** com o site aberto; ao trocar para a aba do site, na hora.
- O limite do servidor (20 por minuto por usuário no grupo `notifications`) tem de continuar sobrando, mesmo com 2 abas abertas e marcando como lidas. Se não sobrar, separar o POST (marcar como lida) em outro grupo.
- Sem WebSocket/SSE nesta entrega.

### B. Cancelar o convite (só quem mandou)
- Onde: na janela do duelo com o amigo, no modo com o convite **enviado e ainda não aceito** ("Duelo enviado ✓").
- O que faz: apaga aquele convite (a notificação `duel_challenge` não aceita de mim para o amigo, naquele modo e dia) e solta a trava do Redis. O botão volta a "Enviar duelo" na hora e dá para mandar de novo.
- Para o amigo: o convite some do cartão "Desafios" e da bolinha na próxima consulta (até ~15 s pela regra A), sem aviso de cancelamento.
- Convite **já aceito** (o amigo abriu pelo "Jogar") ou já respondido: não dá para cancelar; o botão não aparece. O servidor também recusa.
- A partida de quem mandou continua salva na conta (`link_duels`); só o convite sai.
- Link do duelo que o amigo já tenha aberto antes do cancelamento continua funcionando como link comum (mesma regra da spec 18 para convite vencido).
- Sem confirmação extra se for um botão pequeno e claro; com spinner enquanto cancela e erro em chip, como os outros botões da janela (UI/UX decide o visual).

### API
- `DELETE /api/duel-challenges` `{ friend, mode, day }`: sessão obrigatória, mesma origem, limite do grupo `duel-challenges`. Apaga só convite **meu** (actor_id = eu), não aceito, daquele amigo, modo e dia; solta `duelinv:<eu>:<amigo>:<modo>:<dia>` no Redis.
  - 204 cancelado; 409 `accepted` se já foi aceito; 404 `not_found` se não há convite esperando (já venceu ou já cancelado); 400 inválido.
- Depois de cancelar, avisar /friends (`DUEL_SENT_EVENT` ou um evento novo) para reler a versão.

## UI (UI/UX: pronta para o Dev)

**Confirmação do dono: não precisa.** A regra "só quem mandou cancela" já é a decisão dele, e o cancelamento é reversível (dá para enviar de novo na hora). O visual usa só componentes e tokens que já existem. Se o dono quiser um passo extra, ver U7.

### U1. Onde aparece
- Janela "Duelar com {nome}" (`ChallengeDialog`), no cartão do modo com convite esperando (estado "Duelo enviado ✓", spec 19 seção 4).
- No rodapé do cartão, **abaixo de "Copiar link"**. Ordem: botão principal → erro (se houver) → "Copiar link" → "Cancelar convite". Não é o botão principal: quem só quer copiar o link não esbarra nele, e a ação menos usada fica por último.
- Não aparece em nenhum outro estado (Pode enviar, Enviando, Aceito, Ver placar).

### U2. Texto
- Botão: **"Cancelar convite"** [suposição: texto final pelo Produto, em `duelTexts.ts`].
- `aria-label`: **"Cancelar convite no {modo}"** (ex.: "Cancelar convite no Emoji"). O nome do amigo vem do `aria-label` da janela, como nos outros botões do cartão (spec 19 seção 8).
- Cancelando: sem texto visível, só o spinner (o texto fica `invisible`, como em "Enviar duelo").
- Sucesso: a linha de estado volta ao resultado do modo ("Você fez 4/5"), o botão principal volta para "Enviar duelo", e "Cancelar convite" some.

### U3. Visual
- Mesmo estilo do "Copiar link": `CARD_FOOT` + `CARD_FOCUS` (`FriendChallengeButton.tsx:21–23`). Texto branco sublinhado, `decoration-2 underline-offset-4`, hover com `not-disabled:hover:decoration-lime`. Branco sobre grape ≈ 8,0:1 (calculado pelos tokens, não medido).
- **Sem vermelho no texto.** `danger` sobre grape dá ~1,4:1 (spec 19, seção 3). A palavra "Cancelar" já diz a ação.
- Ocupado: `aria-busy="true"`, então a regra global deixa a 60% com cursor `progress` (spec 08). Spinner `Spinner` centralizado.
- Sem ícone, sem sweep no hover (o link não é um botão cheio).

### U4. Tamanho e toque
- Altura mínima **44 px** (`min-h-11`, já em `CARD_FOOT`), largura total do cartão, no computador e no celular.
- Sem confirmação em duas etapas e sem gesto de toque longo.

### U5. Estados do rodapé do cartão
| Estado | Botão principal | Erro (chip) | "Cancelar convite" | "Copiar link" |
|---|---|---|---|---|
| Enviado, esperando | "Duelo enviado ✓" (lime-deep, cheio) | — | ativo | ativo |
| Cancelando | igual | — | spinner, `aria-busy`, 60%, cursor `progress` | ativo |
| Falha ao cancelar (rede, 429, outro erro) | igual | chip, ver U6 | ativo (para tentar de novo) | ativo |
| Cancelado (204) | volta para "Enviar duelo" | — | some | ativo |
| Não estava mais esperando (404: venceu ou cancelado em outra aba) | volta para "Enviar duelo" | — (sem chip) | some | ativo |
| Já aceito (409 `accepted`) | "Duelo aceito ✓" (lime-deep, 60%) | — (sem chip) | some | desativado, como hoje |
| Amigo terminou | "Ver placar" | — | não aparece | não aparece |

### U6. Erro em chip
- Chip já existente (`FriendChallengeButton.tsx:208`): `rounded-xl bg-danger px-2.5 py-1 text-center text-xs font-bold text-white`, com `role="alert"`. Texto branco sobre danger ≈ 5,7:1. Fica até a próxima ação (spec 18/19).
- Textos: 429 → "Muitas tentativas. Tente de novo em 1 minuto." (já existe). Sem conexão → "Sem conexão. Tente de novo." (já existe). Outros → **"Não deu para cancelar. Tente de novo."** (novo).
- 404 e 409 não mostram chip: o próprio estado muda, e isso é a resposta.

### U7. Confirmação (decisão)
- **Sem confirmação extra** (recomendado). Motivo: é reversível, o amigo não recebe aviso, e o pedido fala em "botão pequeno e claro".
- Se o dono quiser: "Tem certeza?" no lugar do link, com "Sim, cancelar" e "Voltar", ambos 44 px, dentro do mesmo cartão (sem janela nova). Isso é decisão dele.

### U8. Computador e celular
- **Computador (cartões em 3 colunas, spec 19 seção 5):** o link ocupa a largura do cartão (cerca de 142 px de conteúdo). "Cancelar convite" em `text-sm` deve caber (estimativa ~125 px, não medida). Se o dono escolher 16 px nos botões (spec 19, seção 9), conferir de novo.
- **Celular 375 px:** cartões empilhados, link com largura total (~295 px), 44 px.
- Com o link extra, o cartão "Duelo enviado" fica ~44 px mais alto. No computador, a grade estica os cartões vizinhos (sem pulo). No celular, os cartões de baixo descem 44 px quando o link aparece ou some.

### U9. Foco e leitor de tela
- Enquanto cancela, o foco continua no botão "Cancelar convite".
- Após 204, o botão some: o foco vai para o botão principal do mesmo cartão ("Enviar duelo", que agora está ativo).
- Após 409 (o botão principal fica desativado), o foco vai para o título da janela (`tabIndex={-1}`).
- Região `aria-live` (já existe, sr-only, `FriendChallengeButton.tsx:227–229`): "Cancelando" durante; "Convite cancelado. Você pode enviar de novo." no 204.
- Erro: `role="alert"` (U6). Foco visível em lime (`CARD_FOCUS`).
- Movimento reduzido: o spinner fica parado (regra global de `globals.css`).

### U10. Critérios de aceite (UI)
- U-A1. No estado "Duelo enviado ✓", aparece "Cancelar convite" abaixo de "Copiar link", com `aria-label` "Cancelar convite no {modo}".
- U-A2. Nos outros estados (Pode enviar, Enviando, Aceito, Ver placar), o botão não aparece.
- U-A3. 44 px de altura, no computador e no celular a 375 px; sem estouro horizontal no cartão.
- U-A4. Enquanto cancela: spinner, `aria-busy`, 60%, cursor `progress`; não aceita segundo toque.
- U-A5. Após 204: volta para "Enviar duelo", a linha de estado mostra o resultado do modo, e o foco vai para "Enviar duelo".
- U-A6. Falha de rede ou 429: chip danger com texto branco, `role="alert"`, até a próxima ação; o botão continua ativo.
- U-A7. Após 409 `accepted`: o botão some, aparece "Duelo aceito ✓" a 60%, sem chip.
- U-A8. Após 404: volta para "Enviar duelo", sem chip.
- U-A9. Texto do botão em branco sobre grape; nenhum texto de erro em cor danger sobre grape.

### U11. Diferenças para o Dev (arquivo:linha)
| Arquivo | Linha | Hoje | Proposta |
|---|---|---|---|
| `account/FriendChallengeButton.tsx` | 212–224 | rodapé só com "Copiar link" | incluir "Cancelar convite" quando `state === "pending"`, abaixo do "Copiar link" |
| `account/FriendChallengeButton.tsx` | 174–186 | "Duelo enviado ✓" sem ação | sem mudança visual; guardar `ref` para devolver o foco depois do 204 |
| `account/FriendChallengeButton.tsx` | 227–229 | live region só com envio/aceite | incluir "Cancelando" e "Convite cancelado. Você pode enviar de novo." |
| `lib/duelTexts.ts` | após 36 | sem textos de cancelar | `cancelButton`, `cancelMode(mode)`, `cancelling`, `cancelled`, `cancelError` |
| `account/FriendChallengeButton.tsx` | 19–23 | `CARD_FOOT`, `CARD_FOCUS` | reutilizar, sem mudar |
| `account/ChallengeDialog.tsx` | 28 | título "Duelo de hoje" | para o 409, foco no título com `tabIndex={-1}` |

### Não verificado
- Largura de "Cancelar convite" no cartão de 142 px (computador) e a altura da pilha no celular: calculado, não medido. Conferir no QA a 640, 1280 e 375 px.
- Texto "Cancelar convite": [suposição] até o Produto confirmar.

## Critérios de aceite
- C1. Com as duas contas com o site aberto e a aba visível, o convite aparece para o amigo em até 15 s; ao voltar para a aba, na hora.
- C2. Aba escondida não faz consultas; ao voltar, consulta uma vez.
- C3. Nenhum 429 em uso normal (1 ou 2 abas por 5 minutos, marcando avisos como lidos).
- C4. Quem mandou vê "Cancelar convite" só no modo com convite esperando; cancelar volta o botão para "Enviar duelo" e permite reenviar na hora (sem "pending").
- C5. Depois de cancelar, o convite some do cartão "Desafios" e da bolinha do amigo em até 15 s.
- C6. Convite aceito não mostra o botão e o DELETE direto responde 409 `accepted`.
- C7. Ninguém cancela convite de outra pessoa: DELETE com outro amigo/modo/dia só afeta convites próprios; sem sessão 401; outra origem 403.
- C8. A partida de quem mandou continua salva depois de cancelar.
- C9. `tsc` e `npm test` passam; testes novos para o DELETE (cancelado, aceito, inexistente, de outra pessoa).

## Fluxo
Spec (esta) → UI/UX (seção UI) → Dev → QA.

## Evidências (29/11)

Implementado pelo Dev. Sem build, navegador e prints: a validação na tela (C1–C5, U-A1–U-A9) fica com o QA.

- **A, convite chega rápido (`src/lib/notify.ts`):**
  - `POLL_MS` passou de 60 s para 15 s. Só consulta com a aba visível.
  - Consulta na hora ao voltar para a aba (`visibilitychange`) e ao ganhar foco (`focus`). Dentro de 2 s há uma consulta só (`WAKE_GAP_MS`), e o intervalo pula a vez se uma consulta acabou de sair (`lastAt`). O `stopNotifications` tira os dois ouvintes.
  - **Conta do limite:** cerca de 4 consultas por minuto por aba, 8 com 2 abas, mais as de voltar para a aba. Isso fica dentro de 20/min no grupo `notifications`.
  - O "marcar como lida" (POST, uma chamada por aviso) passou para o grupo próprio `notifications-read`, para não tirar a vez das consultas.
  - Atenção: o limite também é contado por IP. Duas contas na mesma rede com 2 abas cada chegam perto de 20/min no GET. Em uso normal (uma pessoa) sobra.
  - O comentário de `/api/notifications` foi atualizado.
- **B, cancelar (servidor):**
  - `cancelDuelChallenge` em `src/lib/duelChallenges.ts` apaga só o convite em que eu sou quem mandou, não aceito e no prazo, daquele amigo, modo e dia, e solta `duelinv:<eu>:<amigo>:<modo>:<dia>` no Redis. Também diz `accepted` ou `not_found`.
  - `DELETE /api/duel-challenges { friend, mode, day }` usa `requireUser(req, "duel-challenges")`: sessão (401), mesma origem (403) e limite (429). Respostas: 204, 409 `accepted`, 404 `not_found`, 400 `invalid`.
  - A partida (`link_duels`) não é tocada.
- **Testes:** `scripts/check-cancel.mjs`, no `npm test`. Roda no banco de teste e não usa o Redis. Casos:
  - cancelado: some, a partida fica e dá para mandar de novo na hora, com "sent" e sem "pending";
  - aceito: `accepted`, e o convite fica;
  - inexistente: `not_found`, inclusive outro dia;
  - de outra pessoa: um terceiro ou quem recebeu não cancela, e o convite de A para B fica.
- **UI (`account/FriendChallengeButton.tsx`):**
  - "Cancelar convite" aparece só com o convite esperando, abaixo do "Copiar link", no mesmo estilo (`CARD_FOOT` + `CARD_FOCUS`, branco sublinhado, 44 px), com `aria-label` "Cancelar convite no {modo}".
  - Cancelando: spinner com `aria-busy`, e não aceita 2º toque.
  - 204 e 404: volta a "Enviar duelo" sem chip, com o foco no "Enviar duelo", e avisa /friends (`DUEL_SENT_EVENT`).
  - 409: "Duelo aceito ✓", sem chip, com o foco no título da janela (`tabIndex={-1}`, `data-dialog-title` em `ChallengeDialog.tsx`).
  - Rede ou 429: chip com `role=alert` ("Sem conexão…", "Muitas tentativas…", ou "Não deu para cancelar. Tente de novo.").
  - O `aria-live` diz "Cancelando" e, depois, "Convite cancelado. Você pode enviar de novo.".
  - Textos em `src/lib/duelTexts.ts`. Sem confirmação (U7).
- **Checagens:** `npx tsc --noEmit` sem erros. `npm test` passa nas 10 suítes: check-replay 35, check-streak, check-catalog 5, check-hl 7, check-handle 6, check-pagination, check-live 2, check-races 3, check-invite 4, check-cancel 4.
- **Falha do QA (29/11): convite em aparelho sem o jogo, corrigida.**
  - O estado do servidor (`GET /api/duel-challenges` → pending/accepted/answered) passou a valer mais que o resultado salvo no aparelho. A regra é `cardView` em `src/lib/duelCard.ts`, usada em `ChallengeModes.tsx`.
  - Com convite vivo (esperando no prazo, aceito ou respondido), o cartão do duelo aparece mesmo sem o jogo aqui: "Duelo enviado ✓" com "Cancelar convite", "Duelo aceito ✓" ou "Ver placar", e a linha de estado do convite.
  - Enquanto o estado do servidor não chega, todos os modos mostram o esqueleto (antes, o não jogado aparecia na hora e podia virar convite depois).
  - **"Copiar link" sem o jogo no aparelho: não aparece** (`canCopyLink`). O link leva o resultado de quem desafia (quadradinhos e acerto), que está no outro aparelho. Para copiar, use o aparelho onde jogou.
  - Depois de cancelar nesse aparelho (204 ou 404), o convite sai da lista da janela. O cartão volta a "Ainda não jogou hoje" / "Jogue agora", com o foco no "Jogue agora". O mesmo acontece se o convite vencer à meia-noite com a janela aberta.
  - Com o jogo no aparelho, nada muda.
  - Teste novo: `scripts/check-duelcard.mjs`, no `npm test`, com 5 casos:
    - sem jogo e com convite esperando;
    - sem jogo e aceito/respondido;
    - sem jogo e sem convite ou vencido;
    - com jogo;
    - carregando.
  - `npx tsc --noEmit` sem erros; `npm test` passa (11 suítes). Sem navegador: QA confere o caso celular → computador.
