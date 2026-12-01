# 10 · Janela de fim de jogo no celular: deslizar entre as abas, duelo aberto e mais compacta

Pedido do dono (30/11). Vale só no celular (abaixo de sm, 640 px). O computador não muda.

## Hoje
- A janela de fim de jogo (`EndCard.tsx`) tem duas abas num carrossel (`Carousel.tsx`): o resultado e o duelo/convite. Só dá para trocar pelos botões ou pontos das abas; não há gesto de deslizar.
- Na aba do duelo (`DuelResult.tsx`), o acordeão "Tentativa a tentativa"/"Rodada a rodada", embaixo dos dois cartões ("Você venceu"...), começa fechado (`DuelAccordion`, linha ~342).
- No celular, o dono acha a janela grande demais.

## Regras
- R1. **Deslizar:** no celular, arrastar o dedo para a esquerda vai para a próxima aba e para a direita volta. O gesto é só horizontal: não pode atrapalhar a rolagem vertical da janela, nem abrir com um toque. Os botões e pontos das abas continuam funcionando. Com `prefers-reduced-motion`, troca sem animação.
- R2. **Duelo aberto:** no celular, o acordeão do rodada a rodada da aba do duelo começa **aberto**. No computador, continua fechado. A janela Duelos (lista de rivais, `DuelsRival`) não muda.
- R3. **Mais compacta:** no celular, a janela e o conteúdo das duas abas ficam mais compactos (margens, paddings, tamanhos de título e cartões), sem cortar nada e com toque de 44 px. O UI/UX define o quê.

- R4. **Cartões "Segue no X" e "Apoie o aknewme"** (`EndCard.tsx:298-319`, duas colunas): no celular, os botões "Seguir @aknewmee" e "Apoiar o projeto" ficam grandes e quebram linha (reportado pelo dono). No celular, os dois botões ficam numa linha só, sem quebrar, com 44 px de toque. **Feito (30/11):** no celular, os textos ficam "Seguir no X" e "Apoiar" (o computador continua com "Seguir @aknewmee" e "Apoiar o projeto"), com `whitespace-nowrap` e `min-h-11` (44 px). O QA mede a 375 e 390 px junto com a spec.

- R5. **Elástico no topo (iPhone):** ao puxar a janela para baixo no topo, o iOS faz o efeito de elástico e aparece uma faixa branca grande acima da seção roxa do resultado (print do dono: `10-elastico-topo.png`). Corrigir: o elástico não pode mostrar fundo branco acima da seção roxa. Ex.: `overscroll-behavior: contain` no contêiner que rola, e o fundo de cima da janela da mesma cor da primeira seção (grape) na aba do resultado, ou a rolagem dentro de um contêiner cujo topo já é roxo. Vale para as duas abas: o fundo do elástico tem a cor da primeira seção da aba. Também não pode rolar a página atrás da janela.

## UI (UI/UX: pronta para o Dev)

Sem código alterado. Vale só abaixo de 640 px (`sm`); acima, nada muda (C3). 375 e 390 px têm os mesmos valores.

### U1. Gesto de deslizar (R1)
- **Onde:** a área do carrossel (`Carousel.tsx:46`, a div de fora). Não vale em cima dos pontos nem de campos de texto: ignorar se o toque começou em `input`, `textarea`, `select`, `button` ou `a`.
- **Rolagem vertical:** a área ganha `touch-pan-y` (CSS `touch-action: pan-y`). O navegador continua fazendo a rolagem vertical e entrega ao site só o movimento horizontal. Se o dedo começar a rolar na vertical, o navegador manda `pointercancel`, e o gesto não troca de aba.
- **Quem reconhece:** só toque (`pointerType === "touch"`). Mouse e teclado não mudam.
- **Distância mínima:** 48 px na horizontal, e a horizontal tem de ser o dobro da vertical (`|dx| ≥ 48` e `|dx| > 2·|dy|`). Duração máxima de 800 ms (arrasto lento não conta).
- **Sentido:** arrastar para a **esquerda** vai para a próxima aba; para a **direita**, para a anterior. Com duas abas, a volta é a outra (anel, como o carrossel já é).
- **No meio do arrasto:** a aba **não acompanha o dedo**. A troca acontece só no fim, com a transição de opacidade que já existe (300 ms). Motivo: as abas estão empilhadas na mesma célula, e acompanhar o dedo pede `transform`, o que brigaria com a rolagem.
- **Toque sozinho não troca:** só o fim de um gesto válido troca.
- **Espera automática:** o toque já recomeça a espera (`Carousel.tsx:50`). Um gesto conta como toque: a espera dobra, como hoje.
- **Trava (`hold`):** continua valendo para a troca automática. O deslizar funciona mesmo na tela travada.
- **Reduzir movimento:** com `prefers-reduced-motion`, a troca sai sem transição (`motion-reduce:transition-none` nas abas). O gesto continua valendo.
- **Leitor de tela e teclado:** o gesto é um atalho. O caminho acessível são os pontos (`Carousel.tsx:71–83`), que não mudam, com `aria-current`. Não há anúncio extra e o foco não muda ao deslizar. [sugestão opcional: setas esquerda e direita com o foco nos pontos]

### U2. Duelo aberto no celular (R2)
- O acordeão "Rodada a rodada" (`DuelAccordion`, `DuelResult.tsx:342`, `useState(false)`) ganha a prop `defaultOpen`. Só a aba do duelo passa `true`, e só no celular.
- A detecção é no cliente, dentro de um efeito (`matchMedia("(max-width: 639px)")`), para não dar diferença entre servidor e cliente. O `open` do `<details>` (`DuelResult.tsx:371`) segue esse valor.
- Abre de novo cada vez que a aba do duelo aparece (`active` vira `true`). Se a pessoa fechar, fica fechado até a aba aparecer de novo.
- **Janela Duelos (`DuelsRival`):** não muda; continua fechado.
- **Computador:** `defaultOpen` é `false`.

### U3. Mais compacto no celular (R3)
Os valores de hoje e o novo no celular (`max-sm:`). Os controles ficam com 44 px ou mais.

| Arquivo | Linha | Hoje | Celular (375 e 390) |
|---|---|---|---|
| `EndCard.tsx` | 472 | coluna da aba com `p-5` | `max-sm:p-4` |
| `EndCard.tsx` | 367 | `gap-3` da aba "E agora?" | `max-sm:gap-2` |
| `EndCard.tsx` | 370 | cartão "Compartilhar" com `p-4` | `max-sm:p-3` |
| `EndResult.tsx` | 130 | seção grape com `p-5` | `max-sm:p-4` |
| `EndResult.tsx` | 89 | faixa do cronômetro `py-3` | `max-sm:py-2.5` |
| `DuelResult.tsx` | 86 | título do resultado (`MODAL_TITLE`, constante compartilhada) | `max-sm:text-xl` [a confirmar: a constante não foi lida] |
| `DuelResult.tsx` | 96 | cartões de jogador com `gap-3` | `max-sm:gap-2` |
| `DuelResult.tsx` | 115 | cartão do jogador `py-3` | `max-sm:py-2.5` |
| `DuelResult.tsx` | 129 | avatar com `mt-6` | `max-sm:mt-5` |
| `DuelResult.tsx` | 142 | placar grande `text-4xl` | `max-sm:text-3xl` |
| `DuelResult.tsx` | 158 | quadradinhos `size-4` | sem mudança (dado do jogo, não controle) |
| `DuelResult.tsx` | 352 | placar do acordeão `text-lg` | `max-sm:text-base` |
| `DuelResult.tsx` | 372 | `summary` do acordeão `py-3` | `max-sm:py-2.5`; a linha segue com 44 px ou mais (2 linhas de texto) |
| `DuelPitch.tsx` | 86 | cartão do duelo `mt-4` | `max-sm:mt-3` |
| `DuelPitch.tsx` | 192 | bloco "Quem desafiou" `mt-3 p-3` | `max-sm:mt-2 max-sm:p-2.5` |
| `DuelPitch.tsx` | 181, 188 | faixa da regra `py-2.5` | `max-sm:py-2` |
| `Carousel.tsx` | 69–83 | pontos: bloco `-mb-3`, botões `h-8` | botões `max-sm:h-11 max-sm:w-11` (toque de 44 px); bloco `max-sm:-mb-1` (ver nota) |
| `ChallengeButton.tsx` | — | botão "Desafiar" do fim de jogo, 48 px | sem mudança (B6 da spec 08) |

**Nota sobre os pontos:** 44 px de área de toque põem os pontos a 44 px um do outro (centro a centro). É o preço do toque de 44 px. [decisão do dono: 44 px, ou 32 px como exceção]

**R4 (cartões "Segue no X" e "Apoie"):** fica como está no código (`EndCard.tsx:298–322`), com os textos curtos, `whitespace-nowrap` e 44 px no celular. Sem mudança nesta spec.

### U4. Critérios de aceite (UI)
- U-E1. A 375 e a 390 px, arrastar 48 px ou mais na horizontal troca de aba (esquerda: próxima; direita: anterior). Arrastar menos, ou na vertical, não troca.
- U-E2. A rolagem vertical da janela continua normal. Um arrasto na vertical não troca de aba.
- U-E3. Os pontos continuam funcionando e têm 44 px de área de toque no celular.
- U-E4. A 375 e a 390 px, a aba do duelo abre com "Rodada a rodada" aberto. A 1280, fechado. Janela Duelos: fechado nos dois.
- U-E5. A janela ficou mais compacta no celular, sem cortar nada, com os controles em 44 px ou mais.
- U-E6. Com `prefers-reduced-motion`, a troca sai sem transição. No computador, nenhuma mudança.

### Não verificado
- Os ganhos de altura são estimativas. O QA mede a 375×667 e a 390×844.
- `MODAL_TITLE` (`DuelResult.tsx:86`) não foi lido: confirmar antes de mexer.
- `pointercancel` ao começar uma rolagem vertical em iOS e Android: testar no QA.

## Critérios de aceite
- C1. A 375 e a 390 px, deslizar para a esquerda e para a direita troca de aba; a rolagem vertical continua normal; os botões e pontos continuam funcionando.
- C2. A 375 e a 390 px, o rodada a rodada da aba do duelo já aparece aberto. A 1280, fechado.
- C3. A janela fica mais compacta no celular, sem cortar nada, com toque de 44 px. A 1280, nada muda.
- C4. `tsc` e `npm test` passam.
- C5. No celular, puxar a janela para baixo no topo não mostra faixa branca acima da seção roxa, e a página atrás não rola.

## Fluxo
UI/UX → Dev → QA.

## Evidências (30/11)
Implementado pelo Dev. Sem build, navegador e prints: U-E1 a U-E6, C1 a C5 e o gesto no iOS e no Android ficam com o QA.

- **U1, deslizar (`Carousel.tsx`):**
  - Só com toque (`pointerType === "touch"`), e não quando o toque começa em `input`, `textarea`, `select`, `button` ou `a`.
  - Conta se a horizontal tiver 48 px ou mais, for mais que o dobro da vertical e o gesto durar até 800 ms. Para a esquerda vai para a próxima; para a direita volta (em volta). A troca acontece no fim, com a mesma transição.
  - A área tem `touch-pan-y`. O `pointercancel` (rolagem vertical) descarta o gesto. As abas têm `motion-reduce:transition-none`.
  - O toque continua recomeçando a espera, e a trava (`hold`) segue só para a troca automática.
  - Pontos no celular: o botão tem `max-sm:h-11 max-sm:min-w-11` (44 px de toque), e a bolinha desenhada não mudou; o bloco tem `max-sm:-mb-1`.
- **U2, duelo aberto:** o `DuelAccordion` ganhou `defaultOpen`. Num efeito, com `matchMedia("(max-width: 639px)")`, abre cada vez que vira `true`, e o `<details>` passou a ser controlado (`open={open}`). Só o resultado do duelo passa `defaultOpen={active}`. A janela Duelos e o computador continuam fechados.
- **U3, compacto (`max-sm:`):**

  | Arquivo | Mudanças |
  |---|---|
  | `EndCard` | coluna `p-4`; "E agora?" com `gap-2`; "Compartilhar" com `p-3` |
  | `EndResult` | seção `p-4`; cronômetro `py-2.5` |
  | `DuelResult` | título `text-xl`; cartões `gap-2` e `py-2.5`; avatar `mt-5`; placar `text-3xl`; placar do acordeão `text-base`; `summary` `py-2.5` |
  | `DuelPitch` | cartão `mt-3`; "Quem desafiou" `mt-2 p-2.5`; faixas `py-2` |

  O `MODAL_TITLE` (`modalText.ts`) é compartilhado com `DuelPitch` e `EndCard`: o `max-sm:text-xl` entrou só no `DuelResult`. O R4 não foi tocado.
- **R5, puxão do iOS (`EndCard.tsx`):**
  - Quem rola é o `<dialog>` (`overflow-y-auto`, antes `bg-white`), e o puxão mostrava esse branco acima da seção roxa.
  - O `<dialog>` ganhou `overscroll-contain` e, abaixo de `md` (colunas empilhadas), um fundo roxo na metade de cima e branco na de baixo. O puxão no topo mostra roxo; no fim, branco. A coluna branca ganhou `bg-paper`, para o roxo não aparecer atrás dela.
  - A página de trás: `html:has(dialog[open])` ganhou `overscroll-behavior: none` e `body` com `overflow: hidden` (o iOS precisa dos dois).
- **Checagens:** `npx tsc --noEmit` sem erros; `npm test` passa. Arquivos com menos de 500 linhas (`EndCard` 494, `DuelResult` 388).

## QA (30/11)

Testado pelo bot de QA, sem prints: build de produção (cópia na 3100), 375×667, 390×844 e 1280×800, contas `qa_*` apagadas. A porta 3000 estava livre e não foi tocada. O toque foi simulado com eventos de toque reais do Chrome (`Input.dispatchTouchEvent`). O gesto de rolagem sintético não funciona neste Chrome sem tela nem na página sem janela, então não foi usado. Scripts: `ui-v10`, `ui-v10b` e `probe-v10d`.

**✓ Passou**
- **U-E1 / C1:**
  - Arrastar 120 px dentro do carrossel para a esquerda vai para "E agora?". Para a direita, volta ao resultado. Vale a 375 e a 390.
  - Arrastar 40 px não troca, e um arrasto lento (cerca de 1,4 s) também não.
- **U-E2:** o arrasto vertical no carrossel rola a janela (`scrollTop` de 0 para 85–140) e não troca de aba.
- **U-E3:** os pontos das abas têm 44×44 px e trocam de aba ao tocar.
- **U-E4 / C2:**
  - No fim de jogo de um duelo, o rodada a rodada abre aberto a 375 e a 390, e fechado a 1280.
  - Na janela Duelos (rival), fica fechado.
- **R4:** "Seguir no X" e "Apoiar" ficam na mesma linha, com 44 px de altura e 119–126 px de largura, sem quebrar.
- **U-E5 (largura):** nada passa da largura da janela.
- **C5, até onde a emulação mostra:**
  - Puxar a janela para baixo no topo a deixa no topo (`scrollTop` 0), e a página de trás não se mexe, nem com o arrasto no fundo escuro, em cima ou embaixo.
  - A janela tem `overscroll-behavior: contain` e o fundo é um gradiente roxo e branco abaixo de `md`. O `html` fica com `overscroll none` e o `body` com `overflow hidden`.
- **Outras janelas a 375** (Duelos, Estatísticas, Como jogar e Meu perfil):
  - rolam por dentro (Duelos, 138 px; perfil, 145 px), a página de trás fica parada e, ao fechar, a página volta a rolar por toque;
  - um `showModal` puro guarda a posição da página (200 → 200 → 200).
- **1280:**
  - a janela tem fundo branco liso, sem gradiente;
  - o rodada a rodada fica fechado;
  - os pontos continuam com 32 px.

**Ressalva (U-E5, toque de 44 px), para o dono decidir**
- Na janela de fim de jogo a 375 e a 390, alguns controles ficam abaixo de 44 px:
  - "Fechar": 32×32;
  - "Emoji", "Opening" e "Pistas" (aba "E agora?"): 30 px de altura;
  - "Gostei" e "Não curti": 28 px.
- Eles não estavam na tabela da U3 e parecem ser de antes desta spec.

**Não testado**
- O efeito de elástico do iOS (a cor que aparece no puxão) só aparece num iPhone de verdade, porque o Chrome não faz o elástico. Pelo CSS, o roxo fica atrás do topo.
- O `pointercancel` do Safari e do Android ao começar a rolar.
- `prefers-reduced-motion` (U-E6) não foi medido. O código tem `motion-reduce:transition-none`.
- Não comparei a altura de antes com a de agora (não há medida de antes).

Aprovada pelo QA em 30/11/2026, com a ressalva do U-E5.

- Botão de desafiar do fim de jogo ("Desafiar", "Desafiar de novo", "Desafiar um amigo") passou de lime para o roxo primário (GRAPE_PRIMARY, tone="grape" em EndCard.tsx), pedido do dono (30/11).
- **Puxão do iOS em todas as janelas (01/12, pedido do dono):**
  - **Padrão comum em `globals.css`:**
    - `dialog { overscroll-behavior: contain }` vale para todas as janelas: o puxão fica nelas e não passa para a página de trás.
    - A classe `.pull-grape` (abaixo de 768 px, colunas empilhadas) pinta o fundo do `<dialog>` de roxo na metade de cima e branco na de baixo: o puxão no topo mostra roxo. O conteúdo branco precisa do próprio `bg-paper`.
  - **Com `pull-grape`:** o fim de jogo (`EndCard`, que trocou a classe solta pela comum) e a janela Duelos (`DuelsDialog`: coluna dos rivais roxa em cima, e a coluna da direita ganhou `bg-paper`).
  - **Sem `pull-grape`:** Estatísticas (`StatsDialog`), Perfil (`ProfileDialog`), Como jogar (`HowToPlay`), "Duelo de hoje" (`ChallengeDialog`) e Excluir conta (`AccountActions`) começam em **branco** no código: o título fica sobre o fundo branco da janela, e o cartão roxo do Perfil vem depois. O puxão nelas mostra branco, a mesma cor do topo; ganharam só o `overscroll-behavior`. Se o dono vir roxo no topo de alguma delas, é outro caso: o QA ou o dono mostra qual.
- **Início da abertura (01/12):** "Let Me Hear" (Parasyte) abria com 1,16 s de silêncio na prévia. Medi com o `silencedetect` do ffmpeg: o som começa em 1,16–1,20 s, de −50 a −30 dB. A abertura ganhou `start: 1.15` (campo opcional novo `start` em `Opening`, `src/data/animes/index.ts`), e o `playOpening` (`src/lib/audio.ts`) começa dali (`#t=` + `currentTime`), com as etapas contando a partir desse ponto. Só nessa abertura. O catálogo congelado (v1) usa o mesmo objeto, então vale já no #206. O duelo usa o mesmo `OpeningGame`, e o replay não depende do áudio.

### QA do puxão em todas as janelas (01/12)
Medido a 375, com toque simulado (`ui-4aj`). Em cada janela, comparei a cor do topo com o que aparece no puxão (o fundo do `<dialog>`).

| Janela | Topo | Puxão |
|---|---|---|
| Fim de jogo | roxo | roxo (gradiente) |
| Duelos | roxo | roxo (gradiente) |
| Estatísticas | branco | branco |
| Como jogar | branco | branco |
| Meu perfil | branco | branco |
| Duelo de hoje | branco | branco |
| Excluir conta | branco | branco |

- Nenhuma janela tem o topo roxo com puxão branco. Todas têm `overscroll-behavior: contain`.
- As que têm conteúdo a mais rolam por dentro: fim de jogo, Duelos, perfil e Duelo de hoje.
- A página de trás não rola com a janela aberta. Ao fechar, ela volta a rolar por toque.
- Nota do teste: o clique no Menu leva a página ao topo antes de a janela abrir. É o clique do teste, não as janelas.
- Só num iPhone de verdade: a cor real do elástico do iOS.

Aprovado pelo QA em 01/12/2026.
- "Desafiar um amigo" (sem duelo ainda) volta ao lime (LIME_DARKEN); "Desafiar de novo" e "Desafiar" (depois de um duelo) ficam no roxo primário. Pedido do dono (01/12).
- "Os animes de hoje" (EndAnimes, Emoji) no celular: 2 colunas; com 5 animes, 2 + 2 e o último na linha toda (col-span-2). A partir de sm, a grade de 6 colunas de antes. Pedido do dono (01/12).
