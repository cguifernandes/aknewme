# Cartões de modo da janela "Duelo de hoje"

Estado: **proposta de UI/UX** para o Dev. Pedido do dono (28/11), com referência em `Shared\Transfers\2324a0ed-7751-46f5-962a-7aab6e20fc1b\image.png`.
Parte da spec 18 (seção E). Onde divergir, vale esta.
Sem código alterado. Textos da spec 18 (B e E), com o botão enviado em "Duelo enviado ✓" e o prazo no "?".

## 1. Visual (referência do dono)

- Três cartões **lado a lado** no computador. Cada cartão é **grape** (`bg-grape`), com `rounded-3xl` e `shadow-pop`.
- Topo: **nome do modo grande**, `font-display text-2xl font-extrabold text-white`.
- Abaixo do nome: **linha de estado**, `text-sm text-lavender`, com até 2 linhas. Reserva `min-h-[2lh]` para os três cartões ficarem alinhados.
- Meio: **botão principal grande** (48 px de altura), em três cores:
  - lime (`LIME_DARKEN`): "Jogue agora →" e "Ver placar";
  - branco (`bg-paper text-ink sweep-lime`, o mesmo do botão "Jogar" da `ModeCard`): "Enviar duelo";
  - lime-deep, cheio (`bg-lime-deep text-ink disabled-full`): "Duelo enviado ✓" (spec 18, E).
- Embaixo: **link sublinhado "Copiar link"**, em branco, ou o texto apagado **"o duelo libera depois"** (lavender). O link é um `<button>` com `underline`, não um `<a>`.
- Canto inferior direito: **kana de marca d'água** com `CardKana` (`Watermark.tsx:5`), `text-white/10`, `aria-hidden`. O kana de cada modo é o `KANA` de `ModeCard.tsx:21` (絵文字, 主題歌, ヒント). O cartão precisa de `overflow-hidden`, para a palavra não sair da borda.
- Sem animação de elevação no hover (o cartão fica dentro da janela). O sweep do botão segue o padrão do projeto.

## 2. De onde vem cada linha de estado

Dados: `done[m]` (resultado do modo no aparelho, `ChallengeModes.tsx`) e `invite` (convite do amigo, do `GET /api/duel-challenges`).

Ordem de prioridade: convite primeiro, depois o resultado.

| Situação | Texto da linha de estado | Fonte |
|---|---|---|
| Convite enviado, esperando | "Duelo enviado · esperando" | `invite.status === "pending"` |
| Convite aceito | "Aceitou · jogando" | `invite.status === "accepted"` |
| Amigo terminou | "Amigo terminou" | `invite.status === "answered"` |
| Emoji jogado | "Você fez 4/5" | `score` (0 a 5, pontos) |
| Opening, acertou | "Você acertou em 2s" | `OPENING_STAGES[score - 1]` (`game.ts:69`: 1, 2, 4, 7, 11, 16 s) |
| Opening, resgate | "Você acertou com resgate" | `score === RESCUE_SCORE` (7, `stats.ts:26`) |
| Pistas, acertou | "Você acertou com 2 pistas" | `tried` de `splitGrid` (`ResultTiles.tsx:46`), igual à legenda da `ModeCard` |
| Opening ou Pistas, errou | "Não foi dessa vez" | `won === false` ou `score === null` |
| Não jogado hoje | "Ainda não jogou hoje" | `done[m]` vazio |

- Emoji não tem derrota binária: vale sempre "Você fez N/5".
- O nome do amigo **não aparece** na linha de estado (spec 18, D1).

## 3. Mapa de estados

| Estado | Linha de estado | Botão principal | Embaixo | Erro/feedback |
|---|---|---|---|---|
| **Não jogado** | "Ainda não jogou hoje" | "Jogue agora →" (link para o modo), `LIME_DARKEN` | "o duelo libera depois" (lavender, sem botão) | — |
| **Pode enviar** (jogado, sem convite) | resultado do modo (tabela acima) | "Enviar duelo", branco, `sweep-lime` | "Copiar link" (underline) | — |
| **Enviando** | a mesma do estado anterior | spinner centralizado, texto oculto, `aria-busy`; 60% e cursor `progress` | "Copiar link" ativo | — |
| **Enviado (esperando)** | "Duelo enviado · esperando" | "Duelo enviado ✓", `bg-lime-deep text-ink disabled-full`, desativado | "Copiar link" ativo | o prazo fica no "?" (passo 2 do "Como funciona") |
| **Aceito (jogando)** | "Aceitou · jogando" | "Duelo aceito", `bg-lime-deep`, desativado a 60% | "Copiar link" desativado a 60% | — |
| **Ver placar** (amigo terminou) | "Amigo terminou" | "Ver placar", `LIME_DARKEN`; abre o duelo em Duelos (`openDuelsFromHref`) | sem link | — |
| **Erro** | a mesma (ex.: "Você fez 4/5"); não é substituída | "Enviar duelo" de novo (branco), para tentar outra vez | aviso embaixo do botão, menor (chip `bg-danger text-white text-xs`, `role="alert"`), e o "Copiar link" ativo logo abaixo (ordem: botão → erro → link) | aviso fica até a próxima ação (ajuste do dono, 28/11) |
| **Carregando** | skeleton de uma linha | skeleton de 48 px, mesma largura | skeleton de uma linha | `role="status"`, `aria-label="Carregando"` |
| **Link copiado** | a mesma | a mesma | "Link copiado! ✓" por 2,5 s | `aria-live` polite |

**Mensagens de erro** (`FriendChallengeButton.tsx:22`):
- `not_friend`: "Vocês não são mais amigos."
- `expired`: "Esse duelo já venceu. Jogue o de hoje."
- `no_duel`, `invalid_moves`, `mismatch`, `rate_limited`, `offline`: as mensagens já existentes.
- Erro genérico: "Não deu para enviar. Tente de novo."

**Erro sobre o grape:** o texto `danger` sobre grape dá cerca de **1,4:1**, então não serve. O aviso vai num chip `bg-danger text-white` (branco sobre danger, **5,7:1**), com `role="alert"`. [decisão de UI, proposta]

## 4. Layout

### Computador (a partir de 640 px; janela de 36rem = 576 px)

- **Três colunas**, `grid-cols-3 gap-3`, dentro da janela.
- A janela cabe com `sm:p-5` (padding de 20 px). Conta: 576 − 40 = 536 px de conteúdo; (536 − 24) / 3 ≈ 170 px por cartão.
- Dentro do cartão, `p-3` (12 px) e borda de 2 px: sobram ≈ 142 px de largura.
- O botão tem `px-2`, então o texto cabe em ≈ 126 px. "Duelo enviado ✓" (14 px) ocupa ≈ 120 px. **Cabe, com pouca folga.** O `truncate` fica só de segurança.
- Com `p-7` como hoje, o cartão fica com ≈ 137 px e o texto de "Duelo enviado ✓" não cabe. Por isso o `sm:p-5` na janela.

### Celular (375 px; janela ≈ 343 px)

- **Empilhados em coluna**, cada cartão com largura total. Escolhi isso e não um carrossel: nos três modos ficam visíveis sem gesto, não há controle novo, e o `DuelHelp` e a lista continuam simples.
- A janela rola por dentro (`max-h-[calc(100dvh-2rem)] overflow-y-auto`), porque os três cartões empilhados passam da altura de 667 px.
- Dentro de cada cartão: nome, linha de estado, botão a largura total, link embaixo.

## 5. Tamanho e toque

- Botão principal: **48 px de altura** (`min-h-12`). Acima do mínimo de toque de 44 px.
- Link "Copiar link": `min-h-11` (44 px), para o toque.
- Texto do botão: **14 px** (`text-sm font-bold`), como a spec 18 (E) fixou em 28/11. [decisão do dono, ver seção 9]
- Espaço entre cartões: `gap-3` no computador e no celular.

## 6. Cores e tokens

Só tokens de `globals.css`, sem hex:
- Cartão: `grape`. Nome e botão branco: `paper`. Texto do botão branco: `ink` (16:1).
- Botão lime: `lime` com `ink` (15:1). Lime-deep: `lime-deep` com `ink` (10:1).
- Linha de estado e texto apagado: `lavender` sobre grape, **5,5:1**. Não usar `white/50` para o "o duelo libera depois": dá cerca de 3:1, abaixo de 4,5:1.
- Texto branco sobre grape: **8,0:1**.
- Foco visível: **`outline-lime`**. O `outline-grape` do projeto some sobre o cartão grape. Lime sobre grape dá cerca de **6,4:1**.
- Desativados: 60% pela regra global (spec 08). Exceção: "Duelo enviado ✓" fica cheio (`disabled-full`).

## 7. Acessibilidade

- **Nome do amigo só no `aria-label`** do `<dialog>`: "Duelar com {nome}". Os cartões e os botões **não** têm o nome visível; o rótulo deles fala do modo.
- Cada cartão: `<section aria-labelledby="{id do nome do modo}" aria-describedby="{id da linha de estado}">`. O leitor anuncia o modo e depois o estado.
- Botões com rótulo completo:
  - "Enviar duelo no Emoji" / "no Opening" / "no Pistas";
  - "Copiar link do Emoji" (e os outros modos);
  - "Jogue agora no Pistas";
  - "Ver placar do Emoji";
  - "Duelo enviado no Emoji" (desativado).
- "Copiar link" é um `<button>` (não um `<a>`), com `aria-label` com o modo.
- O kana e o ícone do modo: `aria-hidden`.
- Erro: `role="alert"` (hoje não tem; spec 18, A5).
- Movimento reduzido: o sweep e o spinner seguem a regra global de `globals.css`.

## 8. Critérios de aceite

- **C1.** Cada cartão tem o fundo grape, o nome grande em branco, a linha de estado, o botão principal e a linha de baixo, com as cores da seção 3.
- **C2.** Os nove estados da seção 3 estão renderizados (não jogado, pode enviar, enviando, enviado, aceito, ver placar, erro, carregando, link copiado).
- **C3.** Nenhum texto visível da janela traz o nome do amigo (spec 18, D1).
- **C4.** A linha de estado usa a fonte da seção 2 para cada modo, incluindo "Você acertou em 2s" e "Você acertou com resgate".
- **C5.** Computador (≥ 640 px): três cartões lado a lado dentro da janela de 36rem, e "Duelo enviado ✓" em uma linha. QA mede em 640 e em 1280.
- **C6.** Celular (375 px): cartões empilhados, botões com 44 px ou mais (48 px no principal), janela rolando por dentro, sem cortar o último cartão.
- **C7.** Foco visível em lime sobre o grape. Contraste de texto acima de 4,5:1 em todos os textos da seção 6.
- **C8.** Erro com `role="alert"` e fica na tela até a próxima ação.
- **C9.** Sem cor fora dos tokens; desativados a 60%, exceto "Duelo enviado ✓".
- **C10.** `tsc` e `npm test` passam (Dev). QA: computador e celular, todos os estados.

## 9. Decisões que dependem do dono

**Fechadas pelo orquestrador (28/11), seguindo a referência do dono. Valem por cima do resto da spec:**
- 1 → **tirar** o mini-ícone (`ModeMini`), como na referência. O kana fica.
- 2 → "Ver placar" **lime** (`LIME_DARKEN`), como na referência.
- 3 → segue o texto: "Duelo enviado ✓" no enviado; "Ver placar" só quando o amigo terminou.
- 4 → texto de **14 px** e botão de **48 px**. **Janela mais larga** para os cartões terem o tamanho da referência (~220 px): `w-[min(48rem,calc(100%-2rem))]`, 3 colunas a partir de `md` (768 px), mantendo o `p-6`/`sm:p-7` e o cartão com `p-4`. Abaixo de 768 px, empilhado. Isso substitui a conta de 36rem e o `sm:p-5` da seção 4.
- 5 → celular **empilhado**.
- C5 passa a ser: a partir de 768 px, três cartões lado a lado na janela de 48rem, "Duelo enviado ✓" em uma linha, sem truncar; QA mede em 768 e 1280.

1. **Mini-ícone do modo.** A referência não mostra o ícone da home (`ModeMini`, `ChallengeModes.tsx:29`), que a spec 18 (E2) pediu. Escolha: **manter** o ícone no canto do cartão, ou **tirar** como na referência.
2. **"Ver placar" na referência está lime, mas no código é grape** (`FriendChallengeButton.tsx`, `GRAPE_PRIMARY`). Esta spec segue a referência (lime). Confirmar.
3. **Imagem de referência x texto.** A referência mostra "Ver placar" no cartão "Duelo enviado · esperando". O texto do dono e a spec 18 mandam "Duelo enviado ✓", e "Ver placar" só quando o amigo terminou. Esta spec segue o texto. Confirmar.
4. **Tamanho do botão.** Referência com botão "grande". A spec 18 (E) fixou 14 px de texto. Esta spec mantém 14 px e sobe a altura para 48 px. Se o dono quiser texto maior (16 px), "Duelo enviado ✓" não cabe em 3 colunas e o cartão precisa de outra largura.
5. **Celular: empilhado ou carrossel.** Esta spec propõe empilhado (seção 4). Confirmar.

## 10. Diferenças para o Dev (arquivo:linha)

| Arquivo | Linha (atual) | Hoje | Proposta |
|---|---|---|---|
| `ChallengeModes.tsx` | 154 | cartão `rounded-2xl border-2 border-track p-4`, fundo branco | `rounded-3xl bg-grape p-3 shadow-pop overflow-hidden isolate`, com `CardKana` |
| `ChallengeModes.tsx` | 129–133 | nome em `text-lg text-ink` | `font-display text-2xl text-white` |
| `ChallengeModes.tsx` | 192 | "Jogue agora" em `min-h-11`, `text-sm` | `LIME_DARKEN` com `min-h-12` |
| `ChallengeModes.tsx` | 21 (`KANA`) | `const`, não exportado | `export` para o cartão usar |
| `ChallengeModes.tsx` | 124–169 | linha de estado sem texto próprio | linha de estado pela tabela da seção 2 |
| `account/FriendChallengeButton.tsx` | 155–203 | botões lado a lado com fundo branco | botão principal + "Copiar link" em `<button>` sublinhado, na cor da seção 3 |
| `account/FriendChallengeButton.tsx` | 19 | `PILL` com `min-h-11`, `text-sm`, `bg-track` | cores da seção 3 e `min-h-12` no principal |
| `account/FriendChallengeButton.tsx` | 22–30 | `ERRORS` | sem mudança de texto; aparece no chip da seção 3 |
| `account/FriendChallengeButton.tsx` | 204–208 | erro em `text-danger` sem `role` | chip `bg-danger text-white`, `role="alert"` |
| `account/FriendChallengeButton.tsx` | 21, 96 | erro some em 2,5 s | erro fica até a próxima ação |
| `account/ChallengeDialog.tsx` | 24 | `w-[min(36rem,…)] sm:p-7` | `sm:p-5` (para caber três colunas) |
| `ChallengeButton.tsx` | 41 | `size="sm"`: 48 px e 16 px | 48 px, 14 px (fixado em 28/11) |
| `ModeCard.tsx` | 21 | `KANA` não exportado | `export` |

## 11. Evidências desta spec

- Leitura de: referência (`Shared\Transfers\2324a0ed…\image.png`), `specs/login-duelo/18-janela-de-duelo.md` (seções B e E), `Watermark.tsx`, `ModeCard.tsx`, `ChallengeModes.tsx`, `FriendChallengeButton.tsx`, `ChallengeButton.tsx`, `buttons.ts`, `game.ts`, `stats.ts`, `ResultTiles.tsx`.
- Contraste: calculado pelos tokens de `globals.css` (luminância relativa). Não medido em navegador.
- Largura de 3 colunas: calculada (576 px − padding). **Não testado em tela.** QA mede em 640 px, 1280 px e 375 px.
- Nenhum arquivo de código foi alterado.

## Evidências (28/11)

Implementado pelo Dev seguindo a seção 9 (decisões fechadas). Sem build, navegador e prints: a validação na tela fica com o QA.

- **Cartões (`ChallengeModes.tsx`, com amigo):** `<section aria-labelledby aria-describedby>` com `relative isolate overflow-hidden rounded-3xl bg-grape p-4 shadow-pop`. Dentro:
  - o nome do modo em `font-display text-2xl font-extrabold text-white` (`h3`);
  - a linha de estado `text-sm text-lavender min-h-[2lh]`;
  - o botão de 48 px no pé do cartão (`mt-auto`), para os três ficarem alinhados;
  - a linha de baixo de 44 px;
  - o `CardKana` com o `KANA` da `ModeCard`, agora exportado.

  O `ModeMini` saiu. A grade é `grid gap-3 md:grid-cols-3`, empilhada abaixo de 768 px. Sem amigo ("Chamar pro duelo" da janela Duelos), a lista branca de sempre, só sem o mini-ícone.
- **Linha de estado (seção 2):** `resultLine()` em `ChallengeModes.tsx`:
  - Emoji: "Você fez N/5";
  - Opening: "Você acertou em Ns", pelo `OPENING_STAGES[score-1]`, ou "Você acertou com resgate" (`RESCUE_SCORE`);
  - Pistas: "Você acertou com N pistas", pelo `tried` do `splitGrid`;
  - derrota: "Não foi dessa vez".

  O convite vem antes: "Duelo enviado · esperando", "Aceitou · jogando" ou "Amigo terminou". Não jogado: "Ainda não jogou hoje". Os textos ficam em `src/lib/duelTexts.ts`.
- **Botões (`account/FriendChallengeButton.tsx`):** `CARD_MAIN` = `min-h-12 w-full px-2 text-sm font-bold`.
  - "Enviar duelo": branco (`bg-paper text-ink sweep-lime`, o branco do "Jogar" da `ModeCard`).
  - Enviando: spinner com `aria-busy`.
  - "Duelo enviado ✓": `bg-lime-deep text-ink disabled-full`.
  - "Duelo aceito ✓": `bg-lime-deep`, desativado a 60%.
  - "Ver placar": `LIME_DARKEN`, abre a janela Duelos no lugar.
  - "Jogue agora →": `LIME_DARKEN`, 48 px.
  - Embaixo, "Copiar link" é um `<button>` sublinhado branco, a 60% no aceito e ausente no "Ver placar"; mostra "Link copiado! ✓" por 2,5 s. Ou o texto "o duelo libera depois", em lavender.
  - Rótulos: "Enviar duelo no …", "Copiar link do …", "Jogue agora no …", "Ver placar do …", "Duelo enviado no …", "Duelo aceito no …". O nome do amigo não aparece.
  - Foco: `outline-lime` (`CARD_FOCUS`).
- **Erro:** chip `bg-danger text-white` com `role="alert"` no lugar da linha de estado, até a próxima ação. O botão volta ao "Enviar duelo" branco. `expired`: "Esse duelo já venceu. Jogue o de hoje."
- **Carregando:** esqueletos da linha, do botão de 48 px e do link, a 30% sobre o grape, com `role="status"` e `aria-label="Carregando"`.
- **Janela (`account/ChallengeDialog.tsx`):** `w-[min(48rem,calc(100%-2rem))]`, mantendo `p-6 sm:p-7`.
- **Largura por conta, não medida:**

  | Tela | Janela | Cartão | Espaço do texto do botão |
  |---|---|---|---|
  | 768 px | 736 px | ≈ 218 px | ≈ 170 px |
  | 1280 px | 768 px | ≈ 229 px | ≈ 181 px |

  "Duelo enviado ✓" a 14 px ocupa ≈ 122 px: cabe sem truncar. O `truncate` fica só de segurança.
- **Teste de cada estado:**
  - O roteiro está em `specs/login-duelo/19-roteiro-de-teste.md`: os 9 estados mais a linha de estado por resultado, com duas derrotas (Opening e Pistas).
  - `scripts/seed-duel-states.mjs` ganhou o `--local`, que imprime trechos de console com resultados de hoje válidos pelo `replay` (Emoji 4/5, Opening 2s, resgate e derrota, Pistas 2 pistas e derrota, e "zerar" por modo).
  - Seed remontado no teste-login, desafio #203. `--status`:
    - bia: Emoji "Duelo enviado";
    - caio: Emoji "Duelo aceito", Opening "Duelo enviado";
    - duda: Emoji "Ver placar", Opening "Duelo aceito";
    - enzo: Emoji "Duelo aceito";
    - Desafios: gabi (Pistas) e hugo (Emoji e Opening).
- **Checagens:** `npx tsc --noEmit` sem erros. `npm test` passa nas 9 suítes: check-replay 35, check-streak, check-catalog 5, check-hl 7, check-handle 6, check-pagination, check-live 2, check-races 3, check-invite 4.
- **Tamanho dos arquivos:** `ChallengeModes.tsx` com 238 linhas e `FriendChallengeButton.tsx` com 225, abaixo de 500.
- **Ajuste do dono (28/11), erro e "Não deu para conferir sua partida de hoje.":**
  - O erro não substitui mais a linha de estado. Ele fica embaixo do botão, num chip `bg-danger text-white text-xs` com `role="alert"` e `aria-describedby` no botão, até a próxima ação. A ordem é botão → erro → "Copiar link".
  - Esse texto vem de `invalid_moves` (400) ou `mismatch` (409): o servidor refaz a partida com as jogadas que o navegador mandou e recusa quando elas não fecham com o placar.
  - Conferido: as partidas de hoje salvas na conta (Emoji hamjbgplgi e Opening wtr6z2vvxc) passam no `parseMoves`/`replay`/`sameResult`. Os 6 trechos do `--local`, executados como no console e enviados como no POST, também passam. Desde o seed não houve envio que desse certo. Logo, o que falhou foram as jogadas guardadas no navegador do dono para Emoji e Opening, que não fecham com o resultado guardado. É o que acontece quando o localStorage é mexido em parte: o resultado apagado e as jogadas mantidas fazem a partida nova ser somada à antiga.
  - Correção em `FriendChallengeButton.send`: antes de enviar, a partida do aparelho é conferida com as mesmas regras do servidor (`replay.ts`). Se não fecha, o duelo vai sem as jogadas e o servidor usa a partida já salva na conta com esse id; sem ela, o aviso é "Não deu para preparar o duelo". O servidor continua conferindo tudo.
  - O roteiro 19 ganhou o diagnóstico e como evitar.
  - `npx tsc --noEmit` sem erros e `npm test` passa (9 suítes). Sem navegador.

## QA (28/11)

Testado pelo bot de QA: build de produção do código de 28/11 à tarde, já com o erro embaixo do botão e a conferência da partida antes de enviar (cópia em `next start` na 3100). Branch `teste-login`, na conta @guiizitos com a massa `duelo_*` do `seed-duel-states.mjs` (como no roteiro 19). Os resultados do aparelho vieram dos trechos do `--local` e o `--finish`/`--unfriend` foram usados ao vivo. Medido em 1280×800, 768×900 e 375×667. Sem prints. Valem as decisões da seção 9.

No fim, as partidas que o teste criou na conta @guiizitos foram apagadas e o seed foi remontado. O `--status` ficou igual ao de antes, com 26 notificações e 6 partidas na conta, como na foto tirada antes.

- **C1:**
  - Cartões grape rgb(75, 43, 214), `rounded-3xl` (24 px), com sombra, `overflow: hidden` e o kana apagado (絵文字, 主題歌, ヒント).
  - O nome do modo fica em branco. A linha de estado fica em lavender rgb(217, 207, 252), 5,5:1 sobre o grape.
  - Sem o mini-ícone, como decidido no item 1.
- **C2, os 9 estados:**
  1. Não jogado: "Ainda não jogou hoje", "Jogue agora" lime com 48 px e "o duelo libera depois" em lavender.
  2. Pode enviar: "Enviar duelo" branco (o sweep lime no hover), 48 px e 14 px; "Copiar link" é um `<button>` sublinhado branco com 44 px.
  3. Enviando: spinner, `aria-busy`, 60% e cursor `progress`, na mesma largura.
  4. Enviado: "Duelo enviado · esperando" e "Duelo enviado ✓" lime-deep com cor cheia (`disabled-full`), numa linha e sem cortar nas 3 larguras; "Copiar link" ativo.
  5. Aceito: "Aceitou · jogando", "Duelo aceito ✓" a 60% e "Copiar link" a 60%, desativado.
  6. Ver placar: "Amigo terminou" e "Ver placar" lime, sem link embaixo. Abre a janela Duelos no lugar. Ao vivo (`--finish` com a janela aberta), "Aceitou · jogando" vira "Amigo terminou" em 2,7 s.
  7. Erro (`--unfriend` com a janela aberta):
     - o chip danger rgb(194, 37, 92), branco sobre danger 5,7:1, mostra "Vocês não são mais amigos." com `role=alert`, embaixo do botão, na ordem botão → erro → link;
     - a linha de estado continua; o botão aponta para o chip (`aria-describedby`) e volta a "Enviar duelo" branco;
     - 6 s depois o erro continua; a próxima ação (Copiar link) tira o erro.
  8. Carregando: esqueletos com `role=status` e `aria-label="Carregando"`.
  9. Link copiado: "Link copiado! ✓" por ~2,5 s (`aria-live=polite`), com o link `/duel?m=opening…` na área de transferência.
- **C3:** nenhum texto visível traz o nome do amigo; o nome só aparece no `aria-label` "Duelar com …".
- **C4:** Emoji "Você fez 4/5"; Opening "Você acertou em 2s" e "Você acertou com resgate"; Pistas "Você acertou com 2 pistas"; derrotas "Não foi dessa vez". Com convite, a linha do convite vem antes.
- **C5:**
  - Em 1280, a janela tem 768 px (48rem) e os cartões 229 px, lado a lado.
  - Em 768, os 3 ficam lado a lado com 217 px. A janela tem 730 px porque a barra de rolagem da página come 15 px do `calc(100% - 2rem)`.
  - "Duelo enviado ✓" fica numa linha, sem cortar.
- **C6:** em 375, os cartões ficam empilhados; os botões têm 48 px e o link 44 px. A janela rola por dentro (778 px de conteúdo em 635 px) e o último cartão aparece inteiro. Sem rolagem lateral.
- **C7:** foco por teclado com contorno lime rgb(201, 245, 96) sobre o grape. Contrastes: branco 8,0:1, lavender 5,5:1 e branco sobre danger 5,7:1.
- **C8:** erro com `role=alert` que fica até a próxima ação.
- **C9:** desativados a 60%, menos "Duelo enviado ✓", que fica com cor cheia.
- **Rótulos:** "Enviar duelo no …", "Copiar link do …", "Jogue agora no …", "Ver placar do …", "Duelo enviado no …", "Duelo aceito no …".
- **Partida do aparelho que não fecha (mudança 2):**
  - Com as jogadas do aparelho mexidas (resultado 5/5 com jogadas de 4/5), o botão manda sem as jogadas.
  - Se o aparelho guarda o id do duelo já salvo na conta, o servidor usa a partida salva e fica "Duelo enviado ✓".
  - Sem partida salva (Pistas) ou num aparelho que não conhece o id, aparece "Não deu para preparar o duelo. Tente de novo.".
  - Jogadas inválidas mandadas direto à API continuam recusadas (400 `invalid_moves`).
- **Sem amigo:** "Chamar pro duelo" (janela Duelos) mantém a lista branca de sempre, sem cartões grape e sem mini-ícone.
- **C10:** `tsc`, `npm test` (9 suítes), `check:data` e o build passam.

Aprovada pelo QA em 28/11/2026.
- **Acordeão do duelo sem animação (29/11, pedido do dono, sem QA):** no `DuelAccordion` (`src/components/DuelResult.tsx`), usado no fim de jogo e na janela Duelos (`DuelsRival` → `DuelRow`), saíram três animações. O cartão do resultado, o VS e os quadradinhos do fim de jogo continuam animados. `npx tsc --noEmit` sem erros; `npm test` passa.
  - a entrada do acordeão no fim de jogo (`animate-enter` com `delay(700)`);
  - o `animate-enter` do "Tentativa a tentativa"/"Rodada a rodada" ao abrir;
  - o `transition-transform` da seta, que continua virando, só sem animar.
  - O `DuelRounds` e as linhas não tinham outra animação.
- **Bloco do convite (01/12, pedido do dono, sem QA):** em `FriendChallengeButton.tsx`, o "Duelo enviado ✓" cheio e os links sublinhados "Copiar link"/"Cancelar convite" do estado enviado viraram um bloco igual em todos os modos.
  - **Bloco:** `bg-grape-deep rounded-2xl p-3`, `role=group`, com o `aria-label` de antes. Dentro, um círculo lime com o check, "Convite enviado" e "vale até 23:59".
  - **Prazo:** `inviteUntil` (`src/lib/duelCard.ts`) mostra a meia-noite de Brasília como 23:59 e, com `DUEL_INVITE_SECONDS`, a hora do prazo.
  - **Botões:** lado a lado e da mesma largura (`grid-cols-2`), em uma linha e com 44 px no celular: "Copiar link" lime (`LIME_DARKEN`; copiado, "Copiado! ✓") e "Cancelar" com contorno `border-white/40` e spinner ao cancelar. Sem o jogo no aparelho, só o "Cancelar", na largura toda.
  - **Aceito:** o mesmo bloco, com "Duelo aceito" e "esperando o placar", e o "Copiar link" desativado (60%), sem "Cancelar".
  - **Linha de estado do enviado:** "Esperando seu amigo jogar" (era "Duelo enviado · esperando").
  - **Sem mudança:** erros, foco depois de cancelar, `aria-live` e `cancelNote`.
  - **Janela:** 56rem (era 48rem), e os 3 cartões lado a lado a partir de `lg` (1024 px; era `md`). Por conta, cada botão tem ~104 px a 1024+ ("Copiar link" ~96 px). Abaixo de 1024, os cartões empilham com a largura toda: a 375 px, ~115 px por botão. Isso muda o C5 (3 colunas a partir de 768 px).
  - **Textos** novos em `duelTexts.ts`. Teste do `inviteUntil` no `check-duelcard`. `npx tsc --noEmit` sem erros; `npm test` passa. Sem navegador.
- **Título cortado depois de "Enviar duelo" (QA 01/12, corrigido 01/12, sem QA):** o kanji do cartão (`CardKana`, `-right-2 -bottom-2`) passava da borda, e o `overflow-hidden` deixava o cartão rolar por dentro quando o foco mudava. Agora, em `ChallengeModes.tsx`, o cartão usa `overflow-clip`, que não rola, e o kanji fica numa camada `absolute inset-0 overflow-clip`, sem passar do cartão. Em `FriendChallengeButton.tsx`, o foco depois de enviar vai explicitamente para o 1º botão ativo do bloco (ou o "Ver placar"); no aceito, para o título da janela. Todo foco do cartão usa `preventScroll`. `npx tsc --noEmit` sem erros; `npm test` passa. Sem navegador.
