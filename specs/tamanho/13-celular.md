# Celular e deitado do Tamanho (Burrinho, auditoria do QA de 14/12)

Pedido: o dono testou o /scale no celular e achou a responsividade "bem ruim". O QA auditou 360, 375, 390 e 414 px em retrato e 844 × 390 deitado (`Shared\qa-mobile-1412\`, com `mob-report.json`). Esta spec decide a solução de cada item e numera os critérios com prefixo **M**.

Regra que vale para tudo: sem imagem gerada por IA. Personagens de terceiros continuam só para teste local.

## 1. Resumo (prioridade)

| # | Problema (QA) | Solução | Prioridade |
|---|---|---|---|
| M1 | Régua na resposta, palpite longe: rótulos empilhados, "10.000" cortado, silhueta real vira ponto | Rótulo curto no celular, distância mínima entre marcas, piso de 24 px | Alta |
| M2 | Silhueta tracejada: preenchimento lilás, traço grosso, malha de linhas internas | Sólido fino no celular, sem linhas internas abaixo de 120 px | Alta |
| M3 | Qual é maior? na resposta: a perdedora pequena vira mancha | Perdedora errada: preenchimento sólido `danger`, piso de 72 px | Alta |
| M4 | Deitado 844 × 390: página com 607 px, botões e painel fora da dobra | Layout de duas colunas na paisagem, sem a barra do site | Alta |
| M5 | Texto pequeno: HUD 9 px, pílulas 10 px | Mínimo de 11 px em tudo do /scale | Média |
| M6 | Nomes cortados com "…" ("MY HERO ACADEM…", "Piano vert…") | Título com fallback de 2 linhas, nome da pílula em até 2 linhas | Média |
| M7 | Pílula "Boeing 737-800 ↔ compr. ?" quebra em 2 linhas em 360 | Pílula em 2 linhas de propósito, com altura de 44 px | Média |
| M8 | Steelix vira bolha (silhueta cheia em tamanho pequeno) | Abaixo de 120 px, só o contorno externo (`plain`) | Média |
| M9 | Empilhar com 18 a 30 peças: coluna verde fina | Largura mínima do desenho da pilha de 28 px | Média |
| M10 | Espaço vazio: ~40% do quadro em branco no Qual é maior?, painel só com − + Confirmar, faixa sem números | Cartas preenchem o quadro; barra em 3 linhas no celular | Média |
| M11 | Alvos de toque pequenos (home e /higher-lower) | Área de toque de 44 px sem mudar o visual | Média |
| M12 | Banners do /higher-lower borrados e ampliados | Proporção da caixa igual ao arquivo, arquivo de 1200 px | Baixa (fora do /scale) |
| M13 | Card da home do Tamanho com Luffy minúsculo; cards de 2 modos diferentes dos 3 diários | Prévia com o mesmo tamanho dos cards diários | Baixa (fora do /scale) |
| M14 | Home deitada: emojis pequenos, prévia do Mais ou Menos cortada | Cards com altura mínima e emojis em `clamp` | Baixa (fora do /scale) |
| M15 | Cartão de compartilhar (1080 × 1350) sem silhueta | **Fica para depois** (seção 6) | Decisão do dono |

## 2. O que o QA mediu (base)

| Tela | Viewport | Dado do relatório |
|---|---|---|
| /scale Cravar, Qual é maior?, Empilhar | 360 × 780 | Página sem rolagem; rótulos da régua com 10 px; HUD com 9 px |
| /scale Qual é maior?, resposta | 375 | Silhueta perdedora sem tamanho legível (print 03) |
| /scale deitado | 844 × 390 | `docH` 607 px (mais 217 px que a altura); botões e painel fora da dobra |
| /scale Empilhar 100 | 390 | Pilha com 30 peças: largura de 6 a 27 px |
| /higher-lower | 360 | Imagem `box` 300 × 136 (2,2:1), arquivo `nat` 384 × 80 (4,8:1), `cover`, `sharp` 0,43 |
| Home | 360 | Link "Apoiar o projeto" 105 × 17; "MyAnimeList" 73 × 14 |

Observação do QA que o Dev precisa checar: o arquivo se chama `wide-1200`, mas o navegador mede `nat` 384 × 80. Ou o arquivo servido é a versão reduzida, ou o nome está errado. **[a confirmar pelo Dev]**

Não medi nada no navegador. Os números de layout desta spec são cálculo a partir do código lido.

## 3. Solução por item

### M1. Régua na resposta (Cravar, palpite longe)

**Causa provável** (a confirmar pelo Dev): `MARK_GAP.phone` é 32 px em `scaleRuler.ts`, mas o rótulo tem 10 px e até 7 caracteres ("10.000 m" sem o " m" = "10.000"), dentro de uma faixa de 36 px (`w-9`). A troca de passo com a câmera andando (`nextStep`, histerese 0,6× a 3×) também pode deixar as marcas juntas por alguns quadros. A silhueta real encolhe porque `fitScale` escolhe a escala pelo maior item (o palpite longe), e a referência cai para `MIN_PX` (6 px).

**Solução:**
- **M1.1 Rótulo curto no celular.** Até 4 caracteres. Abaixo de 1000 m, igual ao de hoje, sem separador de milhar. A partir de 1000 m, em milhares com "k": "10k", "1,5k". Decisão P1.
- **M1.2 Sem sobreposição.** A distância entre marcas no celular é de pelo menos 24 px (a altura da linha do rótulo, 11 px, com respiro). Se o passo não couber, a régua pula para o passo seguinte, e não encosta uma marca na outra.
- **M1.3 Piso de 24 px** para a silhueta menor, no celular, na revelação. Abaixo disso ela é desenhada com 24 px de altura e recebe o aviso "não à escala" embaixo, em 11 px `muted` (P3). A pílula continua com o número verdadeiro.
- **M1.4 Régua sem número antes da resposta** continua igual. Nada muda antes da resposta.

### M2. Silhueta tracejada (palpite do Cravar e do Empilhar, e as cartas antes da resposta)

**Causa** (`Silhouette.tsx`): o modo `dashed` usa `fill-lavender/60`, contorno `stroke-grape` de 1,7 px com traço de 4 px e espaço de 2,7 px, e as linhas internas (`v.i`) em `fill-grape/30`. Em 85 a 120 px de altura, o traço come as partes finas e as linhas internas viram malha.

**Solução:**
- **M2.1 Abaixo de 120 px de altura, sem tracejado no celular:** preenchimento `fill-lavender` sólido (sem `/60`), contorno sólido `stroke-grape` de 1,5 px (`vectorEffect: non-scaling-stroke`). Decisão P2.
- **M2.2 Linhas internas (`v.i`) só a partir de 120 px de altura.** Abaixo disso, só o contorno externo (`v.o`).
- **M2.3 Desktop (≥ 1024 px) não muda:** o tracejado continua acima de 120 px, com a espessura de L1.

### M3. Qual é maior?, resposta: a perdedora pequena

**Causa** (`CompareGame.tsx`, `Side`): a perdedora errada usa `look="plain"` e `text-grape` abaixo de 120 px, e o halo com `danger` só entra acima de 120 px. Em 375, a silhueta fica pequena e o contorno tracejado vermelho vira mancha (print 03).

**Solução:**
- **M3.1 Perdedora errada:** preenchimento sólido `text-danger` (o token `danger` #c2255c; o comentário do código diz 5,1:1 no branco, eu calculei 5,7:1, **[a conferir]**; é elemento gráfico, então 3:1 basta), sem tracejado, sem halo, em qualquer tamanho.
- **M3.2 Piso de 72 px de altura** para a silhueta perdedora no celular. Com o piso, a etiqueta "Você escolheu" fica acima dela, como hoje. Decisão P3.
- **M3.3 A vencedora** segue `lime` (como hoje), sólida. A decisão de cor da vencedora está em `09-qual-e-maior-cards.md`; esta spec não a muda.
- Nota de cor: `danger` não se usa como texto sobre `grape`; aqui é preenchimento sobre fundo claro. Não há conflito.

### M4. Deitado 844 × 390 (todos os 3 modos)

**Causa:** a página tem 607 px. Pelo código: `SiteHeader` (logo e menu, ~70 px), `ModeSwitch` (~56 px), título (~48 px), HUD (`h-12`, 48 px), quadro com `min-h-[21rem]` (336 px), pílulas (40 px), barra (`h-31`, 124 px), linha de baixo (44 px). Soma acima de 390 px. Mesmo sem o cabeçalho, o quadro não cabe com a barra embaixo.

**Solução: duas colunas na paisagem curta** (`max-height: 500px` e `orientation: landscape`, só no /scale; no computador não muda):
- **Coluna da esquerda (quadro):** o quadro com a régua, as silhuetas, as pílulas e a linha de baixo. Largura de ~520 px, altura de ~366 px (calculado).
- **Coluna da direita (290 px):**
  - de cima para baixo: modo (`ModeSwitch` em 40 px), título em até 2 linhas (18 px), HUD em 2 × 2 (cada célula ~56 px), painel de palpite ou resultado (120 px), linha "Fontes" fica embaixo do quadro, como hoje.
- **Cabeçalho do site escondido** no /scale nessa paisagem, com o botão de menu fixo no canto superior direito (40 × 40 px), para a saída continuar à mão. Decisão P4.
- **Cálculo da coluna direita:** título 48 + HUD 120 + painel 124 + espaços 40 + modo 40 = 372 px, abaixo dos ~380 px úteis de 390. O Dev mede a 844 × 390.
- **Sem rolagem.** `docH` ≤ 390 nos 3 modos. Fim de partida deitado: conferir também (não está no pedido, mas é a mesma regra).
- **Qual é maior? deitado:** as cartas cabem no quadro da esquerda (cada uma ~250 px de largura). As silhuetas ocupam a área da imagem, sem o piso de 340 px de hoje.

### M5. Texto pequeno (mínimo de 11 px no /scale)

| Elemento | Hoje | Proposta (celular) |
|---|---|---|
| Rótulos do HUD ("RECORDE", "PONTOS", "VIDAS", "SEQUÊNCIA") | 9 px | 11 px, em `font-bold` |
| Valores do HUD | 18 px (`text-lg`) | 18 px, mantido |
| Pílulas (nome e valor) | 10 px | 12 px |
| Etiqueta da silhueta ("comprimento", "× 6") | 10 px | 12 px |
| Rótulos da régua | 10 px | 11 px |
| "PONTOS 0" na linha de baixo do Qual é maior? | 9 px | 11 px |

Teste: nenhum texto do /scale com `font-size` abaixo de 11 px.

### M6. Nomes cortados com "…"

**Causa:** `RoundTitle.tsx` diminui a letra até 0,45 (cerca de 10 px no celular). Abaixo de 0,78, troca pelo nome curto. Nas pílulas, `truncate` corta o nome.

**Solução:**
- **M6.1 Título:** ordem de tentativa: nome inteiro com letra de 0,78 a 1,0; nome curto com letra de 0,78 a 1,0; se não couber, duas linhas com letra de no mínimo **0,62** (cerca de 16 px no celular). Nunca "…" no título. Decisão P6.
- **M6.2 Pílula:** o nome em até 2 linhas (`line-clamp-2`), em 12 px. O valor vai para a segunda linha se faltar espaço (ver M7).
- **M6.3 Teste:** o QA confere 360 e 375 com "Piano vertical" e "MY HERO ACADEMIA" (ou o nome que o QA usou).

### M7. Pílula "Boeing 737-800 ↔ compr. ?"

**Proposta:** a pílula tem 2 linhas de propósito no celular: nome na 1ª (até 2 linhas, se preciso), valor na última. Altura da pílula: 44 px (`PILLS_BOX` de 40 px para 44 px no celular). A altura do quadro cai em 4 px, o que cabe no cálculo de M4.

### M8. Steelix vira bolha

**Causa** (`Silhouette.tsx`): no Cravar, a silhueta do palpite e a do alvo usam `solid` em qualquer tamanho. Em tamanho pequeno, o desenho com furos vira uma mancha cheia.

**Solução:** a regra de M2.2 vale para `solid` também. Abaixo de 120 px de altura, **todo** modo usa `plain` (só o contorno externo). Acima, os modos de hoje continuam. O QA confere com o Steelix (print 07) e com a silhueta do print deitado (05).

### M9. Empilhar: coluna verde fina (18 a 30 peças)

**Causa** (`StackGame.tsx`): a largura da pilha é `one.w × px`, e um item estreito dá uma coluna de 6 px com 30 peças.

**Solução:** largura mínima de 28 px para a pilha no celular (só a largura; a altura segue a escala honesta, para não mentir sobre a comparação). A peça continua `unit` (`Silhouette.tsx`), e o número "× n" fica no topo. Decisão P3 cobre o piso. **[suposição: largura distorcida para leitura]**

### M10. Espaço vazio e painel pobre

**Qual é maior? (celular):**
- O `slotOf` de `CompareGame.tsx` limita a silhueta a 340 px. Sem o teto no celular, a área da imagem ocupa o quadro (menos a ficha de cima e a folga de 16 px).
- Faixa grape: a faixa continua de 36 px. Antes da resposta, ela tem só marcas (M1.4), sem texto, sem placeholder.

**Cravar e Empilhar (painel da barra no celular):** a barra fica em 3 linhas dentro dos 124 px:
- linha 1: rótulo ("SEU PALPITE" ou "QUANTOS EMPILHADOS?") em 11 px;
- linha 2: valor grande (24 px) e, do lado, os botões − e + (44 × 44 px);
- linha 3: "Confirmar" em largura total, 44 px.
- No Empilhar, os atalhos 5, 10, 15 e 20 ficam na linha 2, do lado do valor, em 36 × 36 px **com área de toque de 44 px** (`after:`, como hoje no computador).

### M11. Alvos de toque pequenos

- "Apoiar o projeto" (105 × 17) e "MyAnimeList" (73 × 14) ganham área de toque de 44 px de altura, com padding invisível (`min-h-11 inline-flex items-center` e `-my-3` para o visual não mudar).
- Os mesmos 44 px valem para qualquer link ou botão do /scale e do /higher-lower.

### M12. Banners do /higher-lower (fora do /scale)

- A caixa no celular tem 300 × 136 (2,2:1), e a imagem tem 4,8:1. Com `cover`, a imagem é ampliada e borrada.
- **Solução:** a caixa segue a proporção de 2,4:1 (300 × 125 px) com `object-position: center 35%`, ou a caixa tem a proporção do arquivo (4,8:1, 300 × 63 px, pequeno demais). Recomendo a de 2,4:1.
- O arquivo servido tem que ser de 1200 px de largura. O Dev confere o `wide-1200` (seção 2).
- Sem imagem nova por IA.

### M13. Card da home do Tamanho e layout dos cards

- O card "Tamanho" mostra o Luffy (SVG de 74 × 88 px) ao lado do Kaido, com muito branco. Os cards "Mais ou Menos" e "Tamanho" têm layout diferente dos 3 diários.
- **Solução:** a prévia do Tamanho ocupa a mesma área dos cards diários (altura mínima igual, duas silhuetas com 60% da largura do card), com as duas do mesmo tamanho de altura. O layout dos 5 cards segue um só modelo.
- **[a localizar pelo Dev]:** o arquivo da home (`src/app/page.tsx`) e o componente do card.

### M14. Home deitada

- Os emojis ficam pequenos num card vazio, e a prévia do Mais ou Menos é cortada.
- **Solução:** altura mínima dos cards de 160 px no celular deitado; emojis com `clamp(32px, 8vh, 56px)`; a prévia do Mais ou Menos com `object-contain`, sem corte.
- **[a localizar pelo Dev]:** mesmo arquivo de M13.

### M15. Cartão de compartilhar (1080 × 1350): depois

- O cartão é um PNG gerado pelo servidor (`/api/scale-card`). Para ter silhueta, o servidor precisa desenhar o SVG do item (hoje ele não faz isso).
- **Recomendação:** fica para depois. É outra entrega (renderização no servidor), e não bloqueia a jogabilidade no celular. Decisão P5.

## 4. Estados

| Estado | Celular retrato | Deitado (844 × 390) |
|---|---|---|
| Carregando | Esqueleto com a mesma altura da tela pronta | Esqueleto em duas colunas |
| Palpite | Sem rolagem; quadro com a altura que sobra | Duas colunas (M4) |
| Resposta | Selo do meio, barra com veredito e "Próxima" (124 px) | Barra na coluna da direita, 120 px |
| Erro (sem rede) | Mensagem e botão "Tentar de novo" dentro da tela | Mesma regra, em duas colunas |
| Fim de partida | Sem quadro; conferir `docH` | Conferir `docH` |

## 5. Critérios de aceite (prefixo M)

Viewports: 360 × 780, 375 × 667, 390 × 844, 414 × 896 **[altura do 414 suposta; o QA confirma]**, e 844 × 390 deitado.

**Geral (/scale)**
- **M-C1.** Nos 3 modos, `docH` ≤ altura do viewport, em todos os viewports acima (retrato e deitado). Nada rola.
- **M-C2.** Nenhum texto do /scale tem `font-size` abaixo de 11 px.
- **M-C3.** Nenhum alvo de toque do /scale tem menos de 44 × 44 px.
- **M-C4.** Nenhum texto do /scale aparece com "…" (exceto a linha da pílula de 2 linhas, que não corta).
- **M-C5.** O desktop (1905 × 947, 1500 × 860, 1280 × 720) não muda. As mudanças valem só abaixo de `lg` ou na paisagem curta (`max-height: 500px`). Conferir com o QA.

**Régua e silhuetas**
- **M-C6.** Na revelação do Cravar com o palpite longe (ex.: 5.000 m contra 1,5 m), nenhum rótulo se sobrepõe a outro e nenhum rótulo corta (`scrollWidth` ≤ `clientWidth`).
- **M-C7.** Rótulos da régua no celular: até 4 caracteres. Acima de 1000 m, "k" (P1).
- **M-C8.** A referência nunca fica com menos de 24 px de altura no celular na revelação. Se estiver abaixo do piso, aparece "não à escala" embaixo dela (11 px, `muted`).
- **M-C9.** Silhueta com menos de 120 px de altura: sem tracejado, sem linhas internas (M2.1 e M2.2).
- **M-C10.** Qual é maior? resposta: a perdedora errada é sólida `danger`, sem tracejado, com piso de 72 px no celular (M3).
- **M-C11.** Empilhar com 18, 25 e 30 peças: a pilha tem pelo menos 28 px de largura no celular, e a altura do "× n" bate com a altura da pilha.
- **M-C12.** Steelix (print 07) e a silhueta do print 05 (deitado) são reconhecíveis em 375 e 844 × 390 (QA confirma por print).

**Layout deitado (844 × 390)**
- **M-C13.** Duas colunas: quadro à esquerda (≥ 500 × 340 px) e coluna da direita de 290 px (M4).
- **M-C14.** Cabeçalho do site escondido no /scale deitado, com o botão de menu visível (40 × 40 px) no canto superior direito.
- **M-C15.** Qual é maior? deitado: as duas cartas cabem no quadro, com silhuetas na área de imagem.

**Textos e nomes**
- **M-C16.** O título da rodada tem uma linha de letra de no mínimo 0,78, ou duas linhas de no mínimo 0,62. Nunca "…".
- **M-C17.** O nome da pílula cabe em até 2 linhas, em 12 px.

**Fora do /scale**
- **M-C18.** Banner do /higher-lower: proporção da caixa igual à do crop (2,4:1), sem ampliação acima de 1,5× do arquivo servido (M12).
- **M-C19.** Home: os 5 cards de modo têm o mesmo modelo de layout e a prévia do Tamanho tem duas silhuetas do mesmo tamanho de altura (M13).
- **M-C20.** Home deitada: emojis com tamanho de `clamp`, sem corte na prévia (M14).

**Acessibilidade**
- **M-C21.** Contraste de texto sem mudança de cor. Nenhum texto novo abaixo de 4,5:1. Razões de cor citadas nesta spec (muted 6,1:1 sobre paper, danger) são do código ou de conta minha, **[a conferir]** com ferramenta antes do aceite.
- **M-C22.** Teclado e leitor de tela do /scale não mudam (setas, 1 e 2, Enter; "Confirmar" lê o valor).

## 6. Decisões do dono (P)

**14/12, Safadinho:** P1 a P6 seguem as recomendações acima (P5 fica para depois). O dono pode mudar qualquer uma depois da implementação.

- **P1. Rótulo da régua no celular com "k"** (ex.: "10k"). [suposição; alternativa: notação científica, que o dono provavelmente não quer]
- **P2. Silhueta do palpite sem tracejado no celular** abaixo de 120 px. Troca o visual do palpite no celular, e mantém o tracejado no computador. [suposição]
- **P3. Piso de tamanho:** 24 px para a silhueta menor no Cravar, e 72 px para a perdedora do Qual é maior?, com o aviso "não à escala". Empilhar: largura mínima de 28 px. [suposição]
- **P4. Deitado:** duas colunas no /scale, e cabeçalho do site escondido só no /scale deitado, com botão de menu no canto. [suposição]
- **P5. Cartão de compartilhar com silhueta (M15): depois.** Precisa de renderização do SVG no servidor. Decisão do dono: entra agora ou depois?
- **P6. Título com 2 linhas e letra de no mínimo 0,62** (em vez de 0,45). [suposição]

## 7. Diferenças por arquivo

| Arquivo | O que muda (itens) |
|---|---|
| `src/lib/scaleRuler.ts` | `MARK_GAP.phone` com piso de 24 px; `nextStep` não troca o passo com a câmera andando (M1.2) |
| `src/lib/scaleTexts.ts` | Formato curto da régua no celular: até 4 caracteres, "k" acima de 1000 m (M1.1); textos "não à escala" (M1.3) |
| `src/components/scale/Ruler.tsx` | Rótulos em 11 px; formato curto; sem sobreposição (M1, M5) |
| `src/components/scale/boardKit.ts` | `MIN_PX` de 6 para 24 no celular (M1.3); aviso "não à escala" (M1.3) |
| `src/components/scale/Silhouette.tsx` | `dashed` sem tracejado abaixo de 120 px; linhas internas só acima de 120 px; `solid` vira `plain` abaixo de 120 px (M2, M8) |
| `src/components/scale/CompareGame.tsx` | `slotOf`: sem teto de 340 px no celular, piso de 72 px na perdedora (M3, M10); `Side`: perdedora errada sólida `danger` (M3.1) |
| `src/components/scale/CravarGame.tsx` | Etiqueta "Seu palpite" em 12 px (M5); piso de 24 px (M1.3); barra com 3 linhas no celular (M10) |
| `src/components/scale/StackGame.tsx` | Largura mínima de 28 px da pilha no celular (M9); etiqueta "× n" em 12 px (M5); atalhos em 44 px de toque (M10) |
| `src/components/scale/ScaleHud.tsx` | Rótulos em 11 px (M5); célula em 2 × 2 na paisagem (M4) |
| `src/components/scale/LabelPill.tsx` | 12 px; nome em até 2 linhas; valor na 2ª linha quando faltar espaço (M6, M7) |
| `src/components/scale/RoundTitle.tsx` | Fallback de 2 linhas com letra de 0,62; sem "…" (M6.1) |
| `src/components/scale/Board.tsx` | `PILLS_BOX` de 40 para 44 px no celular (M7); `frameOf`: `min-h-[21rem]` só no retrato; grade de duas colunas na paisagem curta (M4) |
| `src/components/scale/ControlBar.tsx` / `GuessSpin.tsx` | Barra em 3 linhas no celular (M10) |
| `src/components/scale/ScaleGame.tsx` | Layout de duas colunas na paisagem curta; `SiteHeader` escondido no /scale deitado, com botão de menu (M4, P4) |
| `src/components/scale/ScaleEnd.tsx` | Conferir `docH` no fim de partida deitado (M4) |
| `src/components/scale/ResultBar.tsx` | Conferir com a barra de 120 px na coluna da direita (M4) |
| Cabeçalho do site (`SiteHeader`) | Versão da paisagem curta: botão de menu fixo (M4, P4) **[a localizar pelo Dev]** |
| `src/app/higher-lower/page.tsx` | Proporção 2,4:1 e `object-position` nos banners (M12) **[arquivo do banner a localizar]** |
| `src/app/page.tsx` e componente do card | Prévia do Tamanho e layout dos 5 cards (M13); emojis e altura mínima deitada (M14) **[a localizar]** |
| Link "Apoiar o projeto" e "MyAnimeList" | Área de toque de 44 px (M11) **[a localizar]** |
| `/api/scale-card` (servidor) | Fora desta entrega (M15, P5) |

## 8. Medidas e limites

- Nada foi medido no navegador por mim. Os valores vêm do `mob-report.json` do QA e do código lido em `src/components/scale/` e `src/lib/`.
- Os cálculos de layout deitado (coluna de 520 px, painel de 290 px, soma de 372 px) são estimativas. O Dev mede a 844 × 390; se não couber, a ordem de corte é: tirar a linha "Fontes" do quadro e pô-la no HUD, depois reduzir o título para 1 linha.
- O 414 teve prints no QA, mas não extraí os números do relatório para ele. Assumo as mesmas regras de 375. **[o QA confirma]**
- A causa da régua (M1) é provável, não confirmada. O Dev confirma antes de mudar `nextStep`.
- Itens marcados **[a localizar]** não estão nos arquivos que li para esta spec.

## 9. Estado

- Spec escrita. Nenhum arquivo de código foi alterado.
- Próximo passo: o dono decide P1 a P6; o Dev implementa M1 a M10 (alta e média); o QA mede pelos critérios M-C1 a M-C22.

## QA

### 2º reteste (14/12/2026)

**Aprovada pelo QA em 14/12/2026**, com as notas abaixo (nenhuma bloqueia).

**O que foi testado:** cópia da árvore atual, `npm run build` completo com o prebuild (161 imagens `-wide-1900` baixadas), build de produção na porta 3100. `tsc --noEmit`, `npm test` (check-scale-modes 50 ok, check-metadata 4 ok) e build sem erro. Larguras 360, 375, 390 e 414, deitado 844 × 390, computador 1280 × 800 e 1440 × 900. Nos 3 modos: abertura, palpite grande e pequeno, resposta, fim de partida, pilha de 18, 25 e 30, Steelix (seed 21), teclado. Mais /, /higher-lower (seed 200, que mostra o pôster em pé 32182), /emoji, /opening, /clues e /duel. Prints e medidas em `C:\Users\cguifernandes\OpenBot\Shared\qa-mobile-1412\reteste2\`.

| Critério | Resultado | Medida |
|---|---|---|
| M-C1 | Passou (era falha) | Nenhuma tela passa da altura da janela. Fim de partida deitado: quadro de 524 × 277 (Cravar e Empilhar) e 524 × 311 (Maior), os 3 botões numa linha só |
| M-C2 | Passou | Nenhum texto abaixo de 11 px no /scale |
| M-C3 | Passou (era falha) | Atalhos 5/10/15/20 com 44 × 44 no celular e de volta no deitado; − e + na linha do Confirmar; abas do modo deitado com 44 px. Única área menor: o número do Empilhar (29 × 24), que é só o foco do campo, não um botão |
| M-C4 | Passou | Nenhum "…"; nome da medalha do /higher-lower inteiro em 360 |
| M-C5 | Passou | Computador sem regressão (página = janela, sem texto pequeno). Régua com palpite longe agora com 5 rótulos |
| M-C6 / M-C7 | Passou | Sem sobreposição nem corte; rótulos de até 4 caracteres ("1,2k", "0,50") |
| M-C8 | Passou (era falha) | Referência e resposta com no mínimo 24 px de altura em todos os celulares e no deitado (ex.: 375 Milotic 23 × 24, Cessna 76 × 24). "Não à escala" em 11 px, como selo no canto da pílula do próprio item |
| M-C9 | Passou (era ressalva) | Contorno do palpite abaixo de 120 px sólido também na revelação (Steelix 58 × 69 em 375); tracejado só acima de 120 px |
| M-C10 | Passou | Perdedor errado sólido danger, 72 px nos celulares; 89 px no deitado |
| M-C11 | Passou | Pilha com 28 px de largura em 18, 25 e 30, no celular e no deitado; etiqueta "× n" alinhada |
| M-C12 | Passou | Steelix reconhecível (61 × 72 em 375, 95 × 112 deitado) |
| M-C13 | Passou (era falha) | Quadro deitado 524 × 382; coluna da direita com 280 px; "Últimas jogadas" e "Fontes" na coluna da direita |
| M-C14 | Passou | Cabeçalho escondido no deitado; menu 40 × 40 fixo no canto |
| M-C15 | Passou | Maior deitado: cartas e barra de resultado cabem |
| M-C16 | Passou | Título em 1 linha com fator ≥ 0,78 ou 2 linhas; sem corte |
| M-C17 | Passou | Pílulas em até 2 linhas, 12 px |
| M-C18 | Passou (era falha) | Caixa 2,4:1 em todos os celulares e no deitado (480 × 200). Arquivo `-1900` em todas as larguras. Ampliação máxima 1,09× (deitado); pôster 32182 inteiro, sem ampliar (0,40× a 0,92×). O fundo desfocado do pôster fica ampliado até 3,4×, como o Dev avisou |
| M-C19 | Passou | 5 cards em coluna; prévia do Tamanho com 2 silhuetas de 120 px |
| M-C20 | Passou (era ressalva) | Emojis da home deitada com cerca de 42 px; prévia não corta |
| M-C21 | Passou | Menor contraste medido 5,64:1 (1º reteste); cores sem mudança nesta rodada |
| M-C22 | Passou | Setas mudam o valor e o leitor lê "x metros"; Enter em "Confirmar" revela e anuncia o resultado; 1/2/setas + Enter no Maior |

**Regressões:** nenhuma encontrada nas outras telas nem no computador.

**Notas (não bloqueiam):**
- /higher-lower no celular: as etiquetas dos fatos do anime ("2016 · Bones", "Ação · Comédia") seguem em 10 px (`HigherLowerFacts.tsx`, `text-[10px]`). HUD, placar e medalhas já estão em 11 px. Fora do M-C2, que vale só para o /scale.
- Atalhos 5/10/15/20 no computador seguem com 40 × 40 (escopo do computador não mudou).
- No deitado, o rótulo "Últimas jogadas" fica só para leitor de tela; aparecem apenas os quadradinhos ✓/✕.
- Botões fora do /scale com 40 px de altura: "Silenciar" (/opening), "Revelar" (/clues), "Duelos" (home). Já eram assim.
- Menu em pílula com foto: não testado (sem conta).

### 1º reteste (14/12/2026)

**Veredito: reprovada** (falhas e ressalvas abaixo, corrigidas no 2º reteste).

**O que foi testado:** cópia da árvore atual em build de produção na porta 3100. `tsc --noEmit`, `npm test` e build sem erro (testes de banco pulados, sem banco de dev). Larguras 360, 375, 390 e 414, deitado 844 × 390, computador 1280 × 800 e 1440 × 900. Nos 3 modos: abertura, resposta (longe, perto, pequena), fim de partida, pilha de 18, 25 e 30, Steelix (seed 21), teclado. Mais /, /higher-lower, /emoji, /opening, /clues e /duel. Prints e medidas em `C:\Users\cguifernandes\OpenBot\Shared\qa-mobile-1412\reteste\` (arquivos `FALHA-*` e `RESSALVA-*` para os problemas).

| Critério | Resultado | Medida |
|---|---|---|
| M-C1 | **Falhou** | Retrato e jogo deitado cabem. Fim de partida deitado não: docH 429 (Cravar), 469 (Maior), 429 (Empilhar) em 390. "Jogar de novo" e "Trocar de modo" quebram em 3 linhas e saem da tela |
| M-C2 | Passou | Nenhum texto abaixo de 11 px no /scale |
| M-C3 | **Falhou** | Atalhos 5/10/15/20 do Empilhar 40 × 40 (retrato); abas do modo 40 px de altura no deitado. Menu 40 × 40 segue a própria spec (M-C14) |
| M-C4 | Passou | Nenhum "…" em nenhuma tela |
| M-C5 | Passou com nota | Computador sem regressão. Régua do computador com palpite longe segue densa (17 rótulos, 170.000 m), como antes; fora do escopo |
| M-C6 / M-C7 | Passou | Sem sobreposição nem corte; rótulos de até 4 caracteres, "6k", "60k" |
| M-C8 | **Falhou** | Referência larga fica com 3 px de altura em 375 (Baleia-azul 24 × 3): o piso vale para a largura, não para a altura. Aviso "Não à escala" fica acima, não embaixo, e aparece junto do palpite tracejado gigante, o que confunde |
| M-C9 | Ressalva | Palpite abaixo de 120 px é sólido durante o jogo. Na revelação, o contorno do palpite continua tracejado abaixo de 120 px (6 × 24 em 390, Steelix 58 × 69 em 375) |
| M-C10 | Passou | Perdedor errado sólido danger, 72 px de altura em todos os celulares |
| M-C11 | Passou | Pilha com 28 px de largura em 18, 25 e 30; etiqueta "× n" alinhada |
| M-C12 | Passou | Steelix reconhecível em 375 e 844 × 390 (prints `375-steelix-*` e `land-steelix-*`) |
| M-C13 | **Falhou** | Duas colunas e painel de 290 px ok, mas o quadro mede 458 × 322 (pede ≥ 500 × 340) |
| M-C14 | Passou | Cabeçalho escondido; menu 40 × 40 no canto superior direito |
| M-C15 | Passou | Maior deitado: as 2 cartas cabem, silhuetas de 140 px na área da imagem |
| M-C16 | Passou | Título em 1 linha com fator ≥ 0,84 ou 2 linhas; sem corte |
| M-C17 | Passou | Pílulas em até 2 linhas, 12 px |
| M-C18 | **Falhou** | 375 e 414 ok (≤ 1,15×). 360: arquivo `-wide-1200` de um anime é um pôster em pé (460 × 649), ampliado 1,96×. 390: 1,61×. Deitado: caixa 748 × 176 (4,25:1, não 2,4:1), ampliação 2,09× e 1,86× |
| M-C19 | Passou | 5 cards no mesmo modelo; prévia do Tamanho com 2 silhuetas de 120 px |
| M-C20 | Ressalva | Prévia não corta. Emojis deitados com cerca de 32 px num quadro grande e vazio; continuam pequenos |
| M-C21 | Passou | Menor contraste medido 5,64:1 |
| M-C22 | Passou | Setas mudam o valor e o leitor lê "x metros"; Enter em "Confirmar" revela; 1/2/setas + Enter no Maior. Enter no campo não confirma (de propósito) |

**Itens da auditoria de 14/12:** resolvidos 1, 3, 6, 7, 8, 9, 12 (celular), 13 e 14. Parciais: 2 (contorno da revelação), 4 (só 375 e 414), 5 (fim de partida deitado), 10 (resolvido no /scale; /higher-lower ainda tem 9 a 10 px), 11 (quadro deitado menor que o pedido), 15 (emojis). Não testados nesta entrega: 16, 17 e 18 (fora do escopo, P5).

**Ressalvas do Dev:** silhueta sólida abaixo de 120 px no computador: aceita. "Não à escala" acima: não aceita como está (confunde com o palpite). Atalhos somem no Empilhar deitado: aceita (o seletor continua). Menu em pílula com foto: não testado (sem conta). Emojis de 32 px na home deitada: ressalva (pequenos).
