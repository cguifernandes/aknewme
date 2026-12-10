# Qual é maior? em cards, e cores dos quadradinhos (Burrinho, pedido do dono)

Pedido (Safadinho, dono do aknewme): (1) o "Qual é maior?" fica como o print anexado: dois cards lado a lado num quadro claro com grade, em cada card a silhueta em cima, nome grande, obra em caps embaixo e o botão lime "Esse é maior" à direita do nome, com um círculo escuro "OU" entre os cards. (2) os quadradinhos da linha de baixo (RecordLine) ficam verde (acerto) e vermelho (erro) nos 3 modos, com a mesma cor na tela de fim.

Print: `Shared\Transfers\0c596572-93e7-45b3-bb27-923fc2b05197\image.png`. Ele mostra a imagem como um espaço listrado com o texto "[IMAGEM DO PERSONAGEM]". Pelo pedido do dono, esse espaço recebe a silhueta do item (sem foto, sem imagem gerada).

Rotas não mudam. Textos em português. Só componentes, cores e fontes que já existem, salvo as propostas marcadas.

## 1. Layout

**Computador (1905 × 947; a 1500 × 860 e 1280 × 720, a medir):**
```
┌──────────────────────────────── quadro (bg-graph, borda track, 3xl) ───────────────────────────────┐
│ ┌────────── card (paper, borda lavender 2px, 2xl) ──┐      ◯ OU      ┌────────── card ────────────┐  │
│ │ ░░░░ área da silhueta (listras lavender) ░░░░░░░░ │               │ ░░ silhueta ░░░░░░░░░░░░░░ │  │
│ │ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │               │ ░░░░░░░░░░░░░░░░░░░░░░░░░░ │  │
│ │ Nome (ink, 22/29 px)            [ Esse é maior ] │               │ Nome                 [ ... ]│  │
│ │ OBRA EM CAPS (muted, 12 px)     2,50 m (só depois)│               │ OBRA                       │  │
│ └──────────────────────────────────────────────────┘               └────────────────────────────┘  │
│ (faixa de baixo: 78 px, reservada; o resultado entra aqui)                                          │
└─────────────────────────────────────────────────────────────────────────────────────────────────────┘
 RECORDE 12  ■■■■ (linha de baixo, 44 px)                                                    Fontes
```
- Quadro: o da Board (`bg-graph`, borda `track`, até 574 px de altura, 3xl), **sem a faixa grape e sem as pílulas** (ver seção 2).
- Dois cards iguais, 1 fr cada, com 64 px de vão no meio. Padding do quadro: 24 px.
- Card: `paper`, borda `lavender` 2 px, raio 2xl. Área da silhueta em cima (flex-1), listras `lavender` de fundo como no print. Linha de nome e botão embaixo, 56 px.
- **OU:** círculo de 56 px, fundo `ink`, texto "OU" em `lime`, no centro do vão, na altura da silhueta. Depois da resposta, ele sai e entra o selo do meio (seção 4).
- **Botão "Esse é maior":** `lime` (`LIME_DARKEN`), 48 px de altura no computador, texto 16 px negrito, à direita do nome (como no print).
- A linha de baixo (RecordLine e "Fontes") fica como está hoje (44 px), nos 3 modos.

**Celular (375 × 667 e 390 × 844; cálculo, a medir):**
- **Cards lado a lado** (não empilhados). Empilhar não cabe: 667 px de altura não dão duas cartas com a silhueta e a barra. Cada card tem `(351 − 48 − 24) / 2 ≈ 137 px` de largura, com vão de 48 px para o "OU" (círculo de 40 px).
- Nome em uma linha (o nome curto, `shortName`, como hoje). Abaixo do nome, a obra em caps.
- **Botão abaixo do nome**, ocupando a largura do card, 44 px de altura, texto 16 px. "Esse é maior" cabe em 137 px com 8 px de margem em cada lado (cálculo; medir). Se não couber, o botão não quebra linha: o texto vai para 15 px, nunca para duas linhas (44 px não cabem duas).
- O "OU" fica no meio do vão, na altura da silhueta.

## 2. O que sai do modo

Sai: **a régua** (com os números e as linhas tracejadas), **a faixa grape** do lado esquerdo, **as pílulas** embaixo do quadro e as **fichas de cima** (`ItemFacts`).

Justificativa: as silhuetas ficam em cards, cada uma com o nome e o botão. A comparação de tamanho é feita pela silhueta, na mesma escala (seção 3). A régua e a faixa eram o eixo de medida desenhado ao lado; com os cards, ela não tem onde ficar sem disputar espaço com o nome e o botão. O espaço que sobra vai para a silhueta. Depois da resposta, o tamanho real aparece como texto no card (seção 4), então a régua não ensina nada que o card não diga.

Pílulas: saem, porque o nome e a obra já estão no card.

## 3. Antes da resposta

- Silhueta: `dashed` (lavanda, contorno grape tracejado), **as duas com a mesma altura** (`sameHeight`, I9). Nada na tela mostra qual é maior.
- Nome: `ink`, grande. Obra (`workOf`): caps, `muted`, 12 px. **Sem tamanho.** A linha do tamanho existe no card, mas vazia (espaço reservado, nada pula).
- Botão "Esse é maior" ativo nos dois cards.
- Barra de baixo: reservada e vazia (78 px no computador, 124 no celular), como hoje. Sem dica visível (o teclado está descrito na seção 5).
- **Conflito a confirmar (P1):** o print mostra a obra ("POKÉMON") antes da resposta. Hoje a obra fica escondida até a revelação (F5, e W2 tirou a obra da ficha). Esta seção segue o print; se o dono quiser a obra escondida, a linha de obra fica vazia até o passo 2.

## 4. Depois da escolha (linha do tempo, em ms depois de escolher)

| Passo | Quando | O que acontece |
|---|---|---|
| 1 | 0 | Os dois botões desligam (`aria-disabled`). Os cards travam. Nada mais muda sem a resposta. |
| 2 | 0 a 1200 | As silhuetas vão para a escala real, na mesma escala comum (`fitScale` com a área da imagem). A linha do tamanho aparece em cada card: "2,50 m" em `ink` negrito, no lugar reservado. |
| 3 | 1100 | Cores do resultado (abaixo), selo do meio no lugar do "OU" (1,8 s), faixa de baixo com `ResultBar` (veredito, frase, "Próxima"), e "Fontes" embaixo do quadro. O foco vai para "Próxima". |

**Cores do resultado:**
- **Card certo:** borda `ink` 3 px e fundo `lime` na faixa de nome e obra. A silhueta fica em `grape` sólido (não `lime`: lime sobre branco tem 1,3:1 e some).
- **Card escolhido errado:** borda `danger` 3 px e um selo "Você escolheu" em `danger` com texto branco (5,7:1), em cima da silhueta, como o "Você escolheu" de hoje. A silhueta dele vira `danger` só como contorno (`outline`), como o `wrong` de hoje.
- **Card que não foi escolhido e não é o certo:** sem cor, só a silhueta sólida.
- **Selo do meio:** "+N pontos" ou "−1 vida" (UI do resultado, seção 3), no lugar do "OU", 1,8 s. Confete só no "Isso!" (regra existente).

Acerto e erro nos cards usam a mesma regra de hoje (`verdictOf`); só muda onde aparecem.

## 5. Hover, foco e teclado

- **Mouse, hover no card:** borda `grape` 2 px (sem aumento de tamanho). Hover no botão: `lime-deep` (`LIME_DARKEN`). Com movimento reduzido, nada muda de tamanho.
- **Só o botão escolhe.** O card inteiro e a silhueta não são clicáveis (P2). Assim, um toque no celular não escolhe por engano.
- **Teclado:** ← ou 1 vão para o botão da esquerda; → ou 2, para o da direita (o listener de hoje, fora do seletor de modo). Enter ou Espaço escolhe (botão nativo). Foco visível: contorno `grape` 3 px, deslocamento 3 px (o `CHOICE` de hoje).
- Na rodada nova, o foco vai para o botão da esquerda (`grabFocus`, como hoje).

## 6. Celular

- Os dois cards lado a lado, cada um com 137 px (cálculo), e o "OU" no vão de 48 px.
- Botão embaixo do nome, largura total do card, 44 px. Alvo de toque mínimo 44 px.
- Nada rola. Nada pula: a barra, o quadro e a linha de baixo têm a mesma altura antes e depois da resposta.
- Nome: o curto (`shortName`), em uma linha. Obra: em uma linha (o nome curto da obra, se precisar).

## 7. Acessibilidade

- Região do quadro: `aria-label` com a pergunta ("Qual dos dois é maior?"). Cada card é um `article` com o nome como título.
- Silhueta: `aria-hidden`. O que o leitor ouve é o texto: nome, obra e, depois da resposta, o tamanho.
- Botão: texto visível "Esse é maior", com o nome do card no leitor de tela (`sr-only`): "Esse é maior, Snorlax". (K4: a frase inteira em cada botão.)
- Depois da resposta, o resultado é anunciado pelo `aria-live` que já existe (`said`).
- Cores não são a única informação: o acerto tem "Isso!" no selo; o erro tem "Você escolheu" e "−1 vida" no selo.
- Contraste: nome `ink` sobre `paper` (acima de 15:1); obra `muted` sobre `paper` 6,1:1; texto do botão `ink` sobre `lime` 15:1; "OU" `lime` sobre `ink` (acima de 10:1).

## 8. Cores dos quadradinhos (RecordLine e tela de fim)

Pedido: verde para acerto, vermelho para erro, e o amarelo do "quase" pode ficar. Os quadradinhos são informação: pelo WCAG 1.4.11 (objeto gráfico que transmite informação), precisam de 3:1 contra o fundo. Os de hoje não chegam lá:

| Resultado | Hoje | Contraste no `paper` | Proposta |
|---|---|---|---|
| Acerto | `lime` (#c9f560) | 1,3:1 | **verde novo** `--color-green: #15803d` (5,0:1). Se o dono não quiser token novo: `lime` com borda `ink` 1,5 px. |
| Quase | `sun` (#ffe066) | 1,3:1 | `sun` com borda `ink` 1,5 px (a borda dá o contorno, 15:1) |
| Erro | `blush` (#ff9ebf) | 1,9:1 | **`danger`** (#c2255c), que já existe (o comentário do token diz 5,1:1 no `paper`; minha conta dá 5,7:1; o número a confirmar no `globals.css`) |

- A mesma tabela vale para a tela de fim (`TILE_BG` em `ScaleEnd.tsx`) e para a linha de baixo (`RecordLine.tsx`). Uma só fonte: `TILE_BG`.
- Tamanho: 12 px no celular, 14 px no computador (como hoje). Espaço entre eles: 4 px.
- O "blush" continua na barra de erro (G8, `ResultBar`), que é outra regra e não muda.
- Leitor de tela: "Rodadas: acerto, erro, …" (como hoje; sem mudança).

## 9. Critérios de aceite

**Computador (1905 × 947):**
- **A1.** Os dois cards ficam lado a lado, com o "OU" no meio do vão, na altura da silhueta.
- **A2.** A silhueta ocupa a área da imagem; antes da resposta as duas têm a mesma altura.
- **A3.** O nome está em `ink`, grande; a obra em caps `muted`; o botão lime fica à direita do nome.
- **A4.** Não há régua, faixa grape, pílulas nem fichas de cima neste modo.
- **A5.** Antes da resposta, nenhum tamanho aparece (nem no card, nem na linha de baixo).
- **A6.** Só o botão escolhe. Clicar no card ou na silhueta não faz nada.
- **A7.** Depois da escolha, os dois botões ficam desligados, e o tamanho aparece nos cards em até 1200 ms (passo 2).
- **A8.** No passo 3 (1100 ms): o card certo tem borda `ink` 3 px e fundo lime; o errado tem borda `danger` e o selo "Você escolheu".
- **A9.** O selo do meio aparece no lugar do "OU" por 1,8 s; a barra de baixo mostra o veredito, a frase e "Próxima"; "Fontes" aparece embaixo do quadro.
- **A10.** Teclado: ← e 1 vão para o botão da esquerda; → e 2, para o da direita; Enter e Espaço escolhem; o foco aparece com contorno `grape` 3 px.
- **A11.** Os quadradinhos: verde (acerto), amarelo com borda (quase), vermelho (erro), iguais na linha de baixo e na tela de fim.
- **A12.** Nada pula nem rola a 1500 × 860 e 1280 × 720 (medir).

**Celular (375 × 667 e 390 × 844):**
- **A13.** Os cards ficam lado a lado, com 137 px de largura (cálculo; medir), e o "OU" no vão de 48 px.
- **A14.** O botão fica embaixo do nome, com 44 px de altura e texto em uma linha só (15 px se for preciso).
- **A15.** Nada rola a página; o toque não dá zoom nem arrasta o card.
- **A16.** A barra, o quadro e a linha de baixo têm a mesma altura antes e depois da resposta.
- **A17.** Nome e obra em uma linha cada; o nome curto é usado quando o nome inteiro não cabe.

**Quadradinhos (os dois tamanhos):**
- **A18.** Acerto, quase e erro têm contraste de 3:1 ou mais contra a superfície, ou têm borda `ink` que cumpre a mesma função.
- **A19.** A cor é a mesma na linha de baixo (`RecordLine`) e na tela de fim (`ScaleEnd`), vinda de uma só fonte (`TILE_BG`).

## 10. Pendências (o dono confirma)

- **P1. Obra antes da resposta.** O print mostra "POKÉMON" antes da escolha. Hoje a obra fica escondida até a revelação (F5 e W2). Proposta: seguir o print (obra visível). Se não, a linha de obra fica vazia até o passo 2.
- **P2. Só o botão escolhe.** Proposta: sim. Clicar no card ou na silhueta não escolhe.
- **P3. Verde.** Proposta: token novo `--color-green: #15803d` (5,0:1). A alternativa é `lime` com borda `ink` (1,3:1 sozinho, mas a borda resolve). Token novo é decisão do dono.
- **P4. Cor dos botões.** Hoje, o da esquerda é lime e o da direita é grape (Z4). O print mostra os dois lime. Proposta: os dois lime, como no print.
- **P5. Régua e faixa saem neste modo.** Proposta: sim (seção 2). O dono confirma.
- **P6. Silhueta do maior.** Hoje fica `lime` quando é o maior. Proposta: `grape`, porque lime sobre branco some (1,3:1).
- **P7. Celular.** Proposta: cards lado a lado com o botão embaixo do nome. A alternativa, empilhados, não cabe em 667 px de altura (cálculo).
- **P8. Barra de baixo vazia antes da resposta.** Proposta: reservada e vazia, para nada pular. Alternativa: mostrar a dica do teclado ("← → ou 1 2 escolhem").

**Decisão do dono (07/12):** P1 obra visível antes da resposta (como no print); P3 token novo `--color-green: #15803d`; P2, P4, P5, P6, P7 e P8 aprovados como propostos. Esta spec fecha sem QA (decisão do dono): o Dev valida com tsc e npm test.

## 11. Diferenças por arquivo (`src/components/scale/`)

| Arquivo | O que muda |
|---|---|
| `CompareGame.tsx` | Os `Side` (l.24–76) e os botões da barra (l.144–172) viram cards (`ScaleCard.tsx`). Saem: `Ruler` (l.177), `pills` (l.141–143), `ItemFacts` (l.180) e `strip` do Board. `COLORS` (l.82) vira lime nos dois (P4). `choose` só pelo botão (l.122). `LIT` e `lit` (l.84, l.96, l.159) viram a borda do card. `slotOf` (l.19) passa a medir a área da imagem. O selo do meio entra no lugar do "OU" (passo 3). Os passos e o `REVEAL_STEPS` ficam como estão. |
| `ScaleCard.tsx` (novo) | O card: `article`, área da silhueta (`Silhouette`, `dashed` antes, `solid` depois), nome, obra (`workOf`), linha do tamanho (vazia até o passo 2), botão "Esse é maior" com o nome em `sr-only`, e as cores do passo 3 (borda e fundo). |
| `ItemFacts.tsx` | Deixa de ser usado no Qual é maior?. Mantém se outro modo usar. Confirmar antes de apagar. |
| `Board.tsx` | `pills` opcional: sem pílulas, a caixa não renderiza (sem os 40 px). `strip={false}` neste modo. A barra de baixo fica reservada (P8). |
| `RecordLine.tsx` | Sem mudança de código. As cores vêm de `TILE_BG` (acerto verde, quase amarelo com borda, erro `danger`). A borda do quase entra no `li` (borda `ink` 1,5 px para `🟨`). |
| `ScaleEnd.tsx` | `TILE_BG` (l.19) com as mesmas cores; `tiles` (l.71) com a borda do quase. |
| `ResultBar.tsx`, `ResultMessage.tsx`, `ScaleGame.tsx` | Sem mudança. |
| `scaleTexts.ts` | Texto novo: "Esse é maior" (botão) e "Tamanho" (rótulo da linha, se houver). "Você escolheu" já existe (`chosen`). |
| `src/app/globals.css` | Só com aprovação do dono (P3): `--color-green: #15803d`. Sem aprovação, o acerto usa `lime` com borda `ink`. |
| Testes (`check-scale-modes`) | Novos: o botão é o único que escolhe; a régua não aparece neste modo; as cores de `TILE_BG`; o card certo e o errado no passo 3. |

## Dev (07/12)
- Feito: `ScaleCard.tsx` (novo: card com silhueta na área listrada, nome, obra, linha do tamanho reservada, botão lime "Esse é maior" com o nome em `sr-only`, cores do passo 3) e `CompareGame.tsx` reescrito (dois cards, "OU" no vão até o passo 3, sem régua, faixa, pílulas, fichas e chão; barra vazia até o resultado). `Board.tsx`: `pills` opcional e `floor` (linha do chão) opcional. `TILE_BG` em `ScaleEnd.tsx`: `bg-green`, `bg-sun` com borda ink 1,5 px, `bg-danger` (a `RecordLine` já usa a mesma fonte). `globals.css`: `--color-green: #15803d`. `scaleTexts.ts`: "Esse é maior" e "OU".
- Desvios e pendências:
  - `ItemFacts.tsx` ficou sem uso; não apaguei (a tabela pede confirmação).
  - O cartão de compartilhar (`/api/scale-card`) segue com as cores dele (lime, sun, blush); a seção 8 fala só da linha de baixo e da tela de fim.
  - O "OU" fica no meio do vão, um pouco acima do centro (perto da altura da silhueta); o selo do meio usa a posição de sempre (45% da área).
  - Bordas de 3 px com `ring` (borda de 2 px + 1 px de anel): nada muda de tamanho.
- Teste "09" em `check-scale-modes.mjs` (A4, A5, A6, A7, A8, A9, A11, A18, A19, P1, P2, P4, P6, contraste do verde e do danger). `tsc` e `npm test` passam. Não testado no navegador: A1–A3, A10, A12–A17 (layout, medidas e teclado) dependem de olhar a tela.

## Estado

- Spec escrita; nenhum arquivo de código foi alterado.
- Medidas de celular (137 px, botão de 16 px em uma linha) são cálculo; o QA mede em 375 × 667 e 390 × 844.
- Contrastes das cores: calculados pela fórmula WCAG a partir dos valores de `globals.css`; o comentário do token `danger` diz 5,1:1, a conta dá 5,7:1. Conferir antes de fechar.
