# 08 · Tamanho: tela nova dos três modos

Pedido do dono (02/12): a tela atual está feia, e as silhuetas, com qualidade ruim. Ele mandou o desenho dos três modos, para implementar e ver no computador dele. Vale sobre as telas do 04, 06 e 07. Só local, na branch `prototipo/tamanho`: sem commit, push ou deploy.

**Desenho do dono (5 páginas):** `C:\Users\cguifernandes\OpenBot\Shared\Transfers\2930e3ed-7016-46c1-aeb2-e756a3f8c49d\aknewme - Jogos de Anime-selection -1-.pdf`
1 = Cravar no palpite · 2 = Qual é maior? antes · 3 = Qual é maior? depois · 4 = Empilhar no palpite · 5 = Empilhar depois. As formas arredondadas são o lugar das silhuetas.

## O que o desenho pede
- N1. **Abas dos modos** em cima do título, numa pílula lavanda: "Cravar · diga o tamanho", "Qual é maior? · escolha um", "Empilhar · quantos cabem". A ativa fica em ink.
- N2. **Título com a pergunta da rodada**, com a parte importante em grape: "Qual é o tamanho do **Kyogre**?", "Qual dos dois é **maior**?", "Quantos **Pikachus** empilhados dão um Kyogre?". Artigos certos.
- N3. **Placar** à direita: Sequência, **Pontos** (da partida) e Vidas. O recorde sai daqui e fica no fim de jogo.
- N4. **Um quadro só, largo**, de fundo quase branco com grade fina lavanda e borda clara. À esquerda, uma **faixa ink com a régua** (marcas e números em lime), com linhas tracejadas atravessando o quadro. Chão em ink.
- N5. **Etiquetas em pílula** embaixo do chão: referência em grape com o número em lime; alvo em branco com borda e "?".
- N6. **Barra de controle** em pílula branca, dentro do quadro, embaixo. Na revelação, a mesma barra vira o resultado, na cor do resultado (lime = "Isso!", amarelo = "Quase", vermelho = errou), com a frase no meio, os pontos e "Próxima →" em ink.
- N7. **Cravar:** referência em grape cheio; alvo em lavanda com **contorno tracejado** grape e a etiqueta "seu palpite 0,85 m" em cima. Barra: palpite grande, −, controle com "12× menor / igual ao Lucario / 12× maior", + e "Cravar". Os atalhos ÷4 a ×8 saem.
- N8. **Qual é maior?:** antes, as duas com contorno tracejado, do mesmo tamanho, sem régua; dois botões grandes ("Snorlax é maior" em lime, "Lucario é maior" em ink). Depois, escala real, a maior em lime, a outra em grape, e a régua aparece.
- N9. **Empilhar:** o alvo cheio e **uma** unidade na escala real, com a etiqueta "× 6"; sem régua e sem pilha até cravar. Barra: número, −, +, atalhos 5, 10, 15, 20 e "Cravar 6". Depois, a pilha do palpite em lime, a linha tracejada no topo do alvo, a régua e a frase "Precisa de 11,3 Pikachus para um Kyogre · você empilhou 10".

## Regras que mudam por causa do desenho (orquestrador; o dono ajusta ao ver)
- R1. **Empilhar:** respostas de 3 a 30 (os atalhos vão até 20, e a unidade precisa ser visível). Número certo (arredondado) = "Isso!", +100. Diferença de até 2 = "Quase", +50. As duas contam sequência. Mais que isso = errou, −1 vida.
- R2. **Qual é maior?:** acerto = +100.
- R3. **Cravar:** erro de até 1,1× = "Isso!"; até 1,5× = "Quase"; acima, errou e −1 vida. Os pontos seguem a fórmula atual.
- R4. **Qual é maior? antes da resposta:** o desenho mostra a mesma forma com "?". Leitura do orquestrador: usar a **silhueta de cada um**, do mesmo tamanho, com contorno tracejado, porque reconhecer o personagem é parte da graça. [o dono confirma]
- R5. Seguem: **sempre anime × vida real** (o desenho usa dois Pokémon só de exemplo), selo do mundo, fontes na revelação, frases, não repetir, pré-carga, teclado, leitor de tela, movimento reduzido, `?video=1`, nada que entregue a resposta e nenhuma silhueta abaixo do chão.

## Silhuetas em SVG
- Vetor, para não perder qualidade e permitir o contorno tracejado. Cada SVG tem **só formas, sem cor fixa**: um caminho do **contorno externo** (preenchimento e tracejado) e, se houver, um das **linhas internas** (recorte).
- Origem e estado: ver "Estado do SVG" no fim, escrito pelo orquestrador.

## UI (Burrinho)

**Lido:** as 5 páginas do PDF (página de 1080 × 585 pt; medidas do texto e da geometria). Tela atual em `localhost:3000/scale?modo=cravar`, 1905 × 947, depois de recarregar (a 1ª abertura ficou no esqueleto com erro de script no console; o reload resolveu). **Não medi 375 e 390:** a ferramenta do navegador não muda o tamanho da janela. As medidas de celular são cálculo, a medir no QA.

**Conversão:** o quadro do PDF tem 936 pt de largura. No computador ele tem **1200 px**, que já é a largura atual (`max-w-7xl` menos `px-10`). Logo, **1 pt = 1,28 px**.

### 1. Medidas do computador (quadro de 1200 px)

| Elemento | No PDF | No computador | Token / classe |
|---|---|---|---|
| Abas (trilho) | 404 × 28 pt, topo 26 pt | ~518 × 36 px | trilho `track`; aba ativa `ink` com texto branco; nome 14 px bold, subtítulo 11 px |
| Título | 30 pt, topo 69 pt (15 pt abaixo das abas) | 38 px, leading 1,1 | `ink`; a palavra da pergunta em `grape` |
| Placar | 200 × 52 pt, topo 46 pt, borda direita do quadro | **256 × 67 px** (hoje 352 px, `lg:w-88`) | fundo `grape`, células `grape-deep`; rótulo 11 px; valor 25 px (sequência 18 px); corações 19 px |
| Quadro | 936 × 448 pt | **1200 × 574 px**, raio 24 px, borda 2 px | fundo `paper`; grade 20 px, linha 1 px `lavender` a 50% |
| Faixa da régua | 65 pt de largura, altura toda do quadro | **83 px**, fundo `ink` | números 12 px `lime`; marcas 10 px `lime` |
| Chão | linha 2 pt em y = 449 pt (334 pt do topo do quadro) | linha 2 px `ink`, da faixa até a borda direita | |
| Maior item | 212 a 215 pt | **272 px = 47% do quadro**, nas três telas | régua, seção 4 |
| Centro das silhuetas | 363 pt e 711 pt | **31% e 68% da largura do quadro** | igual nos 3 modos: esquerda = referência ou 1ª; direita = alvo ou pilha |
| Pílulas sob o chão | texto 11,6 pt, altura 25 pt, topo 10 pt abaixo do chão | texto 15 px, altura 32 px, 13 px abaixo do chão | referência: `grape`, nome branco, número `lime`. Alvo: branco, borda `track`, texto `ink`, "?" |
| Barra de controle | x 155 a 989 pt, y 492 a 553 pt | **1067 × 78 px**, 23 px da faixa, 24 px da borda direita, 13 px do fundo | fundo branco, borda `track` 2 px, `shadow-pop`, raio total |
| "SEU PALPITE" | 9 pt, 20 px de margem | 12 px, `grape` | |
| Valor do palpite | 25 pt | 33 px, `ink`, fonte display | |
| − e + | círculos de 32 pt (Cravar) e 39 pt (Empilhar) | **44 px nos dois** (o PDF varia; 44 px é o alvo de toque) | fundo `paper`, borda `track` |
| Trilho | 447 pt (573 px), 5 pt de espessura | 573 × 6 px; preenchido em `grape` até o botão, resto `track` | botão 18 px, `grape`, borda branca 2 px |
| Rótulos do trilho | 9 pt, sob o trilho | 12 px: "12× menor" (esq.), "igual ao {ref}" (centro, em 1×), "12× maior" (dir.) | `ink` |
| Botão Cravar | 91 × 45 pt | **117 × 58 px**, texto 17 px bold | `LIME_DARKEN`. Texto "Cravar" (Cravar) e "Cravar 6" (Empilhar) |
| Atalhos do Empilhar (5, 10, 15, 20) | 28 pt de círculo | 36 px, intervalo 8 px | borda `track`, texto `ink` |
| Resultado (revelação) | mesma caixa da barra | 1067 × 78 px | fundo `lime` (Isso!), `sun` (Quase), `danger` com texto branco (errou). "Isso!" 29 px extrabold; apoio 13 px; frase 14 px `ink` no meio; pontos "+100" 29 px; "sequência +1" 12 px. "Próxima →": 138 × 58 px, `ink` |
| Botões do Qual é maior? | 412 × 49 pt, intervalo 9 pt | **528 × 63 px** cada, intervalo 12 px, alinhados às bordas da barra | esquerdo `lime`, direito `ink` (texto 22 px bold) |

**Silhuetas, por modo** (o desenho usa formas arredondadas no lugar delas; o conteúdo é o SVG do "Estado do SVG"):
- **Cravar:** referência no tamanho real, ~272 px, em `grape`. Alvo no tamanho do palpite, em `lavender`, com contorno tracejado `grape`.
- **Qual é maior?, antes:** as duas no mesmo tamanho, 210 px de altura e 161 px de largura. Só o contorno tracejado `grape`, fundo `lavender` a 40%, "?" em `grape` (40 px bold). Sem régua.
- **Qual é maior?, depois:** escala real. A maior, ~272 px, em `lime`; a outra em `grape`. A régua aparece.
- **Empilhar, antes:** alvo ~272 px em `grape`, com "Kyogre ?". Uma unidade de 0,40 m, ~24 px de altura e 18 px de largura, em `lavender` com contorno `grape`, e a etiqueta "× 6" em `ink` com texto `lime` acima.
- **Empilhar, depois:** pilha do palpite em `lime` com contorno `grape` de 2 px. Linha tracejada `ink` no topo do alvo. Etiqueta "10 empilhados" em `ink`. Régua.

### 2. Celular (375 × 667 e 390 × 844): cálculo, a medir

**Regra:** uma coluna, 12 px de margem lateral. Quadro de 351 px (375) e 366 px (390).

**Orçamento vertical em 375 × 667** (de cima para baixo): cabeçalho do site 56 px, abas 44 px, título de 2 linhas de 26 px (56 px), placar 48 px, intervalos de 8 px. Sobram **~431 px para o quadro**, sem rolagem. Abaixo do chão ficam as pílulas (32 px + 8) e a barra (124 px) e 8 px de folga: **~180 px**. Sobram ~250 px acima do chão, e o maior item tem **238 px** (250 menos 12 px de folga).

**Em 390 × 844**, o quadro chega a ~600 px. Limite: **560 px** de quadro. A silhueta maior fica em no máximo ~368 px.

**O que muda no celular:**
- **Abas:** trilho `track` com 3 pílulas de 44 px de altura e só o nome (13 px bold). Os subtítulos somem (abaixo de `sm`). Cabem em ~300 px.
- **Título:** 22 px, no máximo 2 linhas (`line-clamp-2`). Hoje ele está `sr-only` no celular (`ScaleGame.tsx:176`); a pergunta da rodada fica visível.
- **Placar:** 3 células de ~110 × 48 px, em uma linha, sob o título. Rótulo 9 px, valor 18 px, corações 16 px.
- **Faixa da régua:** 36 px. Os números saem **sem "m"** ("0,20"), em 10 px `lime`. A unidade fica no rótulo sr ("em metros").
- **Pílulas:** 11 px, no máximo 45% da vaga, nome em uma linha com reticências. A origem ("vida real", "anime") só aparece na revelação.
- **Barra do Cravar (2 linhas, 124 px):**
  - Linha 1: "SEU PALPITE" 10 px e o valor 26 px à esquerda; botão "Cravar" de 112 × 44 px à direita.
  - Linha 2: − (44 px), trilho (flexível), + (44 px). Rótulos de 10 px sob o trilho: "12× menor" / "igual" / "12× maior".
- **Barra do Empilhar (2 linhas, ~112 px):**
  - Linha 1: "QUANTOS EMPILHADOS?" 10 px (texto curto no celular [suposição]) e o valor 26 px; botão "Cravar 6" de 112 × 44 px.
  - Linha 2: − 44 px, + 44 px, e os atalhos 5, 10, 15, 20 de 44 px com intervalo de 6 px. Soma ~298 px, dentro dos 319 px úteis.
- **Qual é maior?:** dois botões lado a lado de 165 × 56 px, com nome em até 2 linhas (15 px bold).
- **Revelação:** a barra vira o resultado, em 2 linhas. Linha 1: "Isso!" 22 px e "+100" 22 px. Linha 2: a frase 12 px (no máximo 2 linhas) e "Próxima →" de 44 px.
- **Sem rolagem:** em 375 × 667, a barra do Empilhar não encosta no rodapé. Se a conta falhar, o rótulo ganha 1 linha a menos antes de qualquer silhueta encolher.

### 3. Estados que o PDF não mostra

| Estado | Quadro | Barra (resultado) | Texto [suposição; o dono confirma] |
|---|---|---|---|
| Cravar, Isso! | silhuetas em escala real, régua, rótulos do palpite e do real | `lime` | "Isso!" · "a menos de 1,1× do tamanho" · "+pontos" (fórmula atual) |
| Cravar, Quase | igual | `sun` | "Quase" · "a menos de 1,5×" · "+pontos" |
| Cravar, errou | igual, com o palpite em contorno `danger` de 2 px | `danger`, texto branco | "Errou" · "passou de 1,5×" · "−1 vida" · "+0" |
| Qual é maior?, errou | a maior em `lime`; a escolhida em contorno `danger` | `danger` | "Errou" · "{nome} é o maior · 1,8×" · "−1 vida" |
| Empilhar, errou | pilha em `lime`, alvo, régua | `danger` | "Errou" · "Precisa de 11,3 · você empilhou 3" · "−1 vida" |
| Fim de partida | no lugar do quadro, cartão `paper` com borda `track` | — | "Fim de partida" · pontos · **recorde deste modo** (sai do placar). "Jogar de novo" (`lime`) e "Trocar de modo" (`ink`) |
| Carregando | esqueleto com a mesma geometria: faixa, duas caixas tracejadas, barra em `track`. Sem texto | — | — |
| Erro / sem rede | `Alert` dentro do quadro, com "Tentar de novo" e "Início" | — | texto atual de `SCALE_TEXT.error` |

**Nomes longos:** a pílula corta em 1 linha com reticências (300 px no computador; 45% da vaga no celular). O nome completo fica no `aria-label`. No botão do Qual é maior?, o nome ocupa até 2 linhas.

**Item deitado (baleia, ônibus, violão):** é medido pelo comprimento, na horizontal. A régua vertical não mede isso.
- *Proposta (o dono decide):* uma régua horizontal de 24 px sobre o chão, com as mesmas marcas, só para o item deitado. A alternativa é ficar só com a pílula ("↔ 25 m") e sem marcas.

**Alvo muito alto (12× da referência ou mais):** a escala cai (`k = 272 ÷ maior`) e a referência encolhe junto. Silhueta com menos de 6 px vira um traço (`MIN_PX`, `ScaleBoard.tsx:20`).

**30 unidades (Empilhar):** até 30 peças individuais. Acima de 30, uma silhueta esticada com "× n" (07, T). A câmera entra na conta: `k = 272 ÷ max(alvo, palpite)`. Com 30 unidades de 0,40 m (12 m), `k` cai para ~23 px/m e cada unidade fica com ~9 px.

### 4. A régua

1. **Escala:** `k = 272 px ÷ maior altura em metros`. O maior é:
   - Cravar: `max(referência, palpite)`.
   - Qual é maior?, depois: `max(alvo, palpite)`. Antes da resposta, não há régua.
   - Empilhar: `max(alvo, pilha)`. Antes da resposta, a unidade e o alvo ficam na escala, sem régua.
2. **Passo:** o menor da lista (0,01 · 0,02 · 0,05 · 0,10 · 0,20 · 0,50 · 1 · 2 · 5 · 10 · 20 · 50 · 100 · 200 · 500 · 1000 m) em que `passo × k ≥ 44 px` (computador) ou `≥ 32 px` (celular).
   - Confere com o PDF: Cravar (k = 227 px/m) dá 0,20 m; Qual é maior?, depois (k = 129), dá 0,50 m; Empilhar (k = 60), dá 1 m.
3. **Marcas:** múltiplos do passo, de 0 até o maior múltiplo ≤ altura do maior item. Quantidade: 4 a 6 no computador.
   - **Exceção do desenho:** no Empilhar, a régua vai a 5 m com o alvo em 4,5 m. A regra dá 4 m. Recomendo a regra; a marca de folga é decisão do dono.
4. **Desenho:** faixa `ink` à esquerda. Cada marca é um traço de 8 a 10 px `lime` com rótulo `lime`. Uma linha tracejada `lavender` atravessa o quadro em cada marca (1 px).
5. **Câmera:** quando `k` muda, silhuetas, marcas e linhas andam juntas: 400 ms no palpite (`CAMERA_MS`) e 1200 ms na revelação (`GROW_MS`). O passo troca no fim do movimento, com fade de 150 ms. Com movimento reduzido, a troca é direta (`useLogAnim` já faz isso).

### 5. O que fica feio hoje e o desenho não resolve

Medido no `/scale` de hoje (1905 × 947):

1. **Silhuetas com traços internos e contorno irregular** (`Silhouette.tsx`, máscara de imagem). O Pikachu e a caixa d'água têm linhas brancas internas no print. *Proposta:* usar o SVG do "Estado do SVG" (`o` = contorno, `i` = linhas internas, campo `svg` de `silhuetas.json`). Na pré-revelação do Qual é maior?, só `o` tracejado, para o desenho. Se o SVG não carregar, a forma arredondada (`ShapeSvg`, `Silhouette.tsx:69`).
2. **Dois focos:** o palpite fica num painel branco à direita e o alvo, num cartão roxo à esquerda. O desenho resolve com uma barra dentro do quadro.
3. **Origem no palpite** ("VIDA REAL", "ANIME", `boardKit.tsx:115`), contra 07 T8 e contra o desenho. O desenho resolve: origem só na revelação.
4. **Título fixo** ("Qual é o tamanho?") em vez da pergunta da rodada (N2). O desenho resolve, com o artigo certo.
5. **Sem régua:** o número existe só como texto grande. O desenho resolve com a régua.
6. **Linhas repetidas:** "1,2× a caixa d'água" e "Comparado à caixa…" dizem o que a régua já mostra. O desenho remove.
7. **Não resolvido pelo desenho:**
   - Celular (o PDF não tem).
   - Estado de erro (o PDF só mostra acerto).
   - Nome longo no botão do Qual é maior?.
   - Cor do trilho: o PDF usa o azul padrão do navegador. Usar `grape`, como você pediu.

**Sugestões à parte (não implementar sem o dono):**
- (a) Centralizar a silhueta da direita sobre o botão da direita. No PDF, a silhueta fica em 711 pt e o botão, em 782 pt.
- (b) A marca de 5 m de folga no Empilhar.
- (c) Cor dos botões do Qual é maior? sem vincular à posição (lime à esquerda, ink à direita).

### 6. Diferenças por arquivo (`src/components/scale/`)

Feita a partir da leitura de `ScaleGame`, `ScaleHud`, `ScalePanel`, `ScaleBoard`, `CravarGame` e `boardKit`, e de um grep em `CompareGame`, `StackGame`, `Pile`, `ModeSwitch`, `ScaleSlider`, `ScaleStepper`, `ScaleConfirm` e `Silhouette`. **`ScaleEnd` não foi lido nesta rodada.**

| Arquivo | Sai | Muda | Novo |
|---|---|---|---|
| `ScaleGame.tsx` | — | l.173–181: placar à direita do título. L.176: `h1` com `MODE_TITLE` → pergunta da rodada (N2), palavra-chave em `grape`. L.178: `ModeSwitch` abaixo do título → acima (N1). L.181: `best` sai do placar | — |
| `ScaleHud.tsx` | recorde (l.20–22) | `lg:w-88` → `lg:w-64` (l.14). Valor `md:text-3xl` → `md:text-2xl` (l.10) | Célula "Pontos" (texto novo em `scaleTexts`) |
| `boardKit.tsx` | — | l.12 `SCALE_GRID`: 2 colunas no `lg` → 1 coluna. L.14 `BOARD`: `bg-grape text-white` → `bg-paper text-ink`, grade, raio 24 px. L.20–24 `AREA` e `AREA_BOX`: altura do quadro (574 px máx.). L.78–84 `OriginTag`: só na revelação | — |
| `ScaleBoard.tsx` | rótulos "Referência / Alvo" (l.103–106); colisão de rótulos (l.63–66); rodapé `ItemFooter` (l.126–133) | Guia só no topo da referência (l.113) → marcas atravessando o quadro. Silhuetas (l.114–118): referência `grape`; alvo `lavender` com contorno tracejado `grape`. Etiqueta "seu palpite" (l.82) acima do alvo | `Ruler` (faixa, marcas, passo) |
| `Silhouette.tsx` | máscara de imagem (l.60–71) [confirmar se é o PNG de reserva] | Lê o SVG do contrato (`o` + `i`). Palpite tracejado: `o` em `lavender`, traço `grape` tracejado com `vector-effect="non-scaling-stroke"`, `i` em `grape` fraco | — |
| `ScalePanel.tsx` | `GuessPanel` (l.29–106); `GuessHeading` no palpite (l.16–27); comparação "1,2× a caixa" (l.60–67); presets ÷4 … ×8 (l.69–82); `SourceRow` na revelação (l.147) | `RevealPanel` (l.109–152) → resultado dentro do quadro | `ControlBar` (barra de palpite e de resultado) |
| `ScaleSlider.tsx` | cor padrão do navegador no botão | Trilho 6 px, botão 18 px, em `grape`, com borda branca | Rótulos "12× menor / igual ao X / 12× maior" sob o trilho |
| `ScaleStepper.tsx` | — | − e +: 44 px (celular) e 41 px (computador) | — |
| `ScaleConfirm.tsx` | — | Texto "Cravar 1,18 m" → "Cravar" (Cravar) e "Cravar 6" (Empilhar). 117 × 58 px no computador | — |
| `CravarGame.tsx` (l.40–71) | `SCALE_GRID` com painéis lado a lado | A revelação usa a barra no quadro, não um card. A frase vai para a barra | — |
| `CompareGame.tsx` (l.116–151) | card de comparação (l.119) | Dois botões de 63 px (l.140). `ItemFooter` (l.72) → pílula | — |
| `StackGame.tsx` (l.130–183) | `SCALE_GRID` e painel (l.130–132) | Slider e atalhos (l.136–152) → `ControlBar`. `RevealPanel` (l.164) → resultado no quadro. `ScaleConfirm` (l.160): "Cravar 6" | — |
| `Pile.tsx` (l.10–31) | — | Unidade 18 × 24 px. Palpite `lime` com contorno `grape` de 2 px. Acima de 30, "× n" | — |
| `ModeSwitch.tsx` (l.19) | grade de 3 botões soltos | Trilho `track`, pílulas, ativa em `ink`. Subtítulos a partir de `sm` | — |
| `ScaleEnd.tsx` | — | Recorde do modo entra aqui (estado "Fim de partida") | — |
| **Novos** | — | — | `LabelPill.tsx` (pílula de nome e número), `Ruler.tsx` (faixa, marcas e passo), `ControlBar.tsx` (barra de palpite e de resultado) |

### 7. Acessibilidade

- **Abas:** `radiogroup` com setas, como hoje.
- **Trilho:** `role="slider"` com `aria-valuetext` em metros (já existe). Setas mudam 1 passo; Enter não confirma.
- **Resultado:** `role="status"` (polite) com "Isso!", "Quase" ou "Errou". No Empilhar, a pilha tem `aria-label` com o palpite e, depois da revelação, o número real.
- **Movimento reduzido:** sem animação de câmera (`useLogAnim` já faz isso).
- **Contraste (pelos tokens, não medido no navegador):** `ink` sobre `lime` ~15:1; branco sobre `danger` 5,7:1; `lavender` sobre `grape` ~5,5:1. `danger` sobre `grape` fica em ~1,4:1: não usar.
- **Alvos:** 44 px no celular e no computador para − e +, atalhos e abas.

### 8. Critérios de aceite (U-T1 a U-T10)

- **U-T1** Computador (1280 × 800 e 1905 × 947): quadro de 1200 px de largura, até 574 px de altura, sem rolagem.
- **U-T2** Celular (375 × 667 e 390 × 844): sem rolagem, barra em 2 linhas, alvos de 44 px.
- **U-T3** Cravar: um quadro com faixa de régua, sem painel lateral, sem presets (÷4 … ×8), botão "Cravar".
- **U-T4** Qual é maior?, antes: silhuetas do mesmo tamanho, sem régua, dois botões. Depois: régua e escala real.
- **U-T5** Empilhar: alvo ~272 px; unidade ~24 px com "× 6"; sem régua antes; pilha `lime` e régua depois.
- **U-T6** Origem ("vida real", "anime") só na revelação.
- **U-T7** Pergunta da rodada no título, com o artigo certo.
- **U-T8** Resultado na barra do quadro, com a cor do resultado e "Próxima →" em `ink`.
- **U-T9** Nomes longos e itens deitados não quebram o quadro.
- **U-T10** Com 30 unidades, o quadro não trava. Acima de 30, silhueta esticada com "× n".

### 9. Pendências (o dono confirma)

- Textos de "Isso!", "Quase" e "Errou" no Cravar (seção 3) [suposição].
- Frase do Empilhar (M6, da 07).
- Marca de folga de 5 m no Empilhar (seção 4).
- Régua horizontal para item deitado, ou só a pílula (seção 3).
- Silhueta no estado "antes" do Qual é maior?: o desenho mostra forma genérica; a R4 pede a silhueta de cada um. Confirmar.
- Texto curto no celular: "QUANTOS EMPILHADOS?" e pílulas sem "m" [suposição].
- Medidas de celular: cálculo; o QA mede em 375 × 667 e 390 × 844.
- Medidas do computador: a conversão é pela largura do quadro (1,28 px/pt). Se o dono quiser outra escala, a régua, os passos e a proporção de 47% continuam valendo.

### 10. Estado

- Nenhum código alterado. A única escrita foi esta seção na spec 08. Os temporários de leitura do PDF (`tmp-render.py`, `tmp-geo.py`, `tmp-08-pdf/`) foram apagados.
- O dev em `localhost:3000` não foi tocado.

## Estado do SVG (orquestrador, 02/12)
- **70 de 70 em vetor:** `specs/tamanho/silhuetas/svg/tam-XXX.svg`, com o campo `svg` em `silhuetas.json` (o PNG fica só de reserva). Sem perda de qualidade em qualquer tamanho.
- **Contrato:** `viewBox` rente à forma. Caminho `id="o"` = contorno externo (preenchimento e tracejado). Caminho `id="i"` = linhas e recortes internos, sempre dentro do `o`. A cor vem do jogo.
  - Forma cheia: um só `<path>` com `d` = o + i e `fill-rule="evenodd"`, para os recortes deixarem ver a grade.
  - Palpite tracejado: `o` em lavanda com traço grape tracejado (`vector-effect="non-scaling-stroke"`, para o traço ter sempre a mesma espessura) e `i` por cima, em grape fraco, para continuar reconhecível.
- **Peso:** ~3 MB os 70; a maioria de 10 a 60 KB, e 14 entre 60 e 155 KB, antes da compressão do servidor. Reduzir antes de publicar.
- **Feitos como:** vetor traçado das imagens (Potrace, fora do projeto). Um Pikachu desenhado à mão por Claude em SVG ficou reconhecível, mas genérico, e não entrou.

## Pendências fechadas para o protótipo (orquestrador, 02/12; valem sobre as seções acima, o dono ajusta ao ver)
- F1. Textos de "Isso!", "Quase" e "Errou" (seção 3): como propostos.
- F2. **Item deitado:** a régua vertical continua valendo, porque a escala é a mesma nos dois eixos. O item medido pelo comprimento ganha uma **cota horizontal** (linha com as duas pontas, em ink) logo acima dele e o ↔ na pílula. Sem régua horizontal.
- F3. **Marca de folga:** sim, como no desenho: a régua vai até a primeira marca acima do maior item, se couber no quadro.
- F4. **Qual é maior?, antes:** silhueta de cada um (R4), só contorno tracejado e linhas internas fracas, sem "?" em cima; o "?" fica na pílula. As duas na mesma **altura**, se couberem em 161 px de largura; as largas cabem pela largura. Nada ali pode indicar o tamanho.
- F5. **Selo anime / vida real:** só na revelação, como no desenho. Isso troca a W6.
- F6. **Empilhar antes:** como no desenho, alvo e uma unidade na mesma escala real, sem número em nenhum dos dois. Faixa de 3 a 30; a regra de "acima de 30" não se aplica.
- F7. **Fontes na revelação:** a barra não tem espaço para elas. Um botão pequeno "Fontes" (ícone de link, 44 px de toque) abre a lista num balão. No celular, ele fica na linha da frase.
- F8. **Botões do Qual é maior?:** esquerda lime e direita ink, sempre, como no desenho. A silhueta também é clicável.
- F9. As medidas em px são guia. Se algo não couber sem rolar, o que encolhe é a área vazia do quadro, nunca o toque de 44 px.

## Dev: tela nova (02/12)
- **Pronto:** os 3 modos no quadro único (N1 a N9, R1 a R5, F1 a F9), silhuetas em vetor, celular em 2 linhas. Nada visto no navegador.
- **SVG:** `npm run silhouettes` lê só o viewBox e o `d` de `o` e `i`, confere e monta o SVG copiado, com 1 casa decimal (~3 MB → 2,3 MB). O jogo baixa o arquivo como texto (`src/lib/silhouette.ts`), só os da rodada e da próxima, e desenha `<path>` em React.
- **Onde fugi do desenho ou da spec:**
  - Empilhar só usa itens medidos em pé: a pilha sobe e a régua é vertical. Kyogre, Wailord, carros e baleias saem deste modo (o exemplo do desenho, Pikachu × Kyogre, também é anime × anime).
  - Cravar errado vale 0 ponto (seção 3, F1), e não a fórmula.
  - O maior item ocupa 64% da área acima do chão no computador (272 de 428 px). No celular sobram 44 px em cima para a etiqueta, então ele fica menor que os 238 px da seção 2.
  - Barra do resultado no celular: 3 linhas na mesma altura (124 px); "Fontes" fica na linha de "Próxima", e não na da frase.
  - Cravar, revelação: alvo real em lime, com o palpite em contorno tracejado por cima (grape; danger quando errou). O desenho não mostra este estado.
  - "Trocar de modo", no fim, abre o modo seguinte. "Compartilhar" continua ao lado.
  - O botão − e o + têm fundo lavanda, como no PDF, e não branco com borda.
- **Medido:** Empilhar com 49 alvos (33 de anime) e 268 pares vistos; respostas divididas por igual em 5 faixas; melhor número fixo: 6, perde vida em 72% a 73%. Cravar com 68 alvos (as 7 torres voltaram) e 1.252 pares; melhor valor fixo perde em 78% a 79%; "igual", 85%. Qual é maior?: 68 alvos, 278 pares.

### Ajustes antes do QA (02/12)
- Qual é maior?, antes: caixa de 340 × 260 px no computador e a vaga inteira no celular, igual para as duas.
- Empilhar: linhas internas na unidade e na pilha a partir de 40 px por peça. A pessoa de 1,70 m fica sem o "?".
- Escolha errada com menos de 120 px: grape liso e etiqueta danger "sua escolha"; acima disso, contorno danger tracejado.
- Título inteiro em até 2 linhas (`RoundTitle`): a fonte cai até 78% (17 px no celular) e, se faltar, entram os nomes curtos (`SHORT` e `SHORT_PLURAL`, em articles.ts). Nunca corta; se ainda faltar, abre a 3ª linha.
- Não conferido no navegador.

## QA: tela nova (02/12)

**Reprovada por 4 falhas: 3 só no celular e 1 no celular e no computador (a cor da pilha).** Regras, régua e pontos passaram. Build de produção numa cópia igual ao projeto (`src` e `public/scale` comparados), porta 3100, Chrome sem janela a 375×667, 390×844, 1280×800 e 1905×947. tsc, build e `npm test` passam. Prints: `C:\Users\cguifernandes\OpenBot\Shared\aknewme-prints\tamanho-tela-nova\`.

### Falhas
1. **O nome some nas pílulas do resultado (celular, 3 modos).** Passo: responder qualquer rodada a 375 ou 390. Com valor e origem na pílula, sobra pouco para o nome: "iP…", "To…", "9 …", e às vezes nada ("0,15 m cada · VIDA REAL", sem o item).
   - Nome cortado: 207 de 240 pílulas a 375 e 178 de 240 a 390. Menos da metade do nome visível: 158 e 117. Menos de 8 px de nome: 24 e 27, quase todas no Empilhar.
   - A spec aceita reticências, mas não dá para ler quem é quem. Antes da resposta só cortam os nomes longos. No computador, nenhum corte.
   - Sugestão, não testada: no celular, a origem em outro lugar (ou só um ícone) e os nomes curtos na pílula.
2. **A pilha do Empilhar não fica lima quando a peça é fina ou pequena (375 e 1280).** Passo: empilhar Evangelion, Mazinger Z ou pessoa de 1,70 m e cravar. O contorno grape de até 2 px cobre a cor. Parte lima da peça (lima ÷ lima + grape): Evangelion 1% a 2%, Mazinger Z 8%, pessoa 14%, Titã Fêmea 17%, girafa 18% a 25%. Bola, geladeira e piano: 68% a 79%. N9 pede a pilha em lima. Antes da resposta, a unidade lavanda sofre o mesmo. Ver `pilhas-ampliadas.png`.
3. **Botão do Qual é maior? perde o "é maior" (celular).** Dos 70 itens, passam de 2 linhas: Estátua da Liberdade (sem pedestal) a 375 e 390; Elefante-africano (no ombro) e Evangelion Unidade 01 a 375. A Estátua vira "Estátua da Liberdade (sem…". Nomes postos no botão um a um.
4. **Fim de partida com recorde novo rola 39 px a 375×667** e corta o "Compartilhar", nos 3 modos. Sem recorde novo não rola; a 390, 1280 e 1905 também não.

### Pontos menores
- "seu palpite 0,4 m" ao lado da pílula "0,40 m": formatos diferentes para o mesmo número.
- Palpite a 1,12×: dá "Quase" (certo), mas a frase diz "Seu palpite ficou 1,1× acima do real", que parece o limite do "Isso!".
- Empilhar 1 unidade mostra "1 empilhados".
- Etiqueta "26 empilhadas" por cima da linha tracejada do topo do alvo, no celular.

### Empilhar: quanto dá para acertar medindo
- A razão das alturas na tela é a resposta: nas 88 rodadas jogadas, a medida arredondada deu o número certo ou ficou a 1 dele.
- Simulação com todos os pares, errando até 1 px na unidade: número certo em 52% (375) e 55% (1280), e dentro de 2 (sem perder vida) em 92% e 94%. Com régua na mão, quase não se perde vida. A olho, não medi.

### Passou
- **Régua:** passo (44 px no computador, 32 no celular), marcas até a 1ª acima do maior, linhas atravessando o quadro e silhueta batendo com a régua (até 1,2 px), no palpite e no resultado dos 3 modos. Cota horizontal com a largura exata dos deitados e ↔ na pílula.
- **Regras:** Cravar a 1,1× e 1,5× nos dois sentidos, 0 ponto no erro; Qual é maior? +100; Empilhar 100, 50 (±1 e ±2) e −1 vida (±3), respostas de 3 a 30. Placar, sequência, recorde no fim e no navegador certos.
- **Sem pista:** origem e número só no resultado; no Qual é maior?, as duas na mesma caixa, sem régua nem cota. As alturas só são iguais quando cabem na largura (F4): 26 de 36 rodadas no computador e 3 de 36 no celular.
- **Anime × vida real:** 32.400 sorteios e todas as rodadas de tela.
- **Títulos:** os 336 possíveis cabem em 2 linhas, sem corte e sem precisar do nome curto (menor fonte: 17 px a 375).
- **Layout:** sem rolagem no palpite e no resultado, toque de 44 px, chão parado entre palpite e resultado, quadro de 1200 px. A 1280×800, o título de 2 linhas reduz o quadro de 574 para 541 px (F9).
- **Acesso:** foco visível, ordem do Tab, jogo só no teclado, foco na Próxima, leitor de tela com a rodada e o resultado, movimento reduzido, Fontes (Esc fecha), console limpo.
- **Geral:** troca de modo (18 seguidas), compartilhar com imagem e sem nomes, `?video=1`, "Trocar de modo" no fim.
- **Fluidez (CPU 4×), com Unicorn, Kaido e Titã Bestial nas duas silhuetas:** 95% dos quadros em até 17 ms; pior 33 ms ao arrastar e 67 ms na revelação.
- **Rede lenta (375):** média de 13 a 14 KB por silhueta (a maior que baixou, 36 KB, com gzip). Na tela em 4,1 s a 1,6 Mbps e 8,8 s a 750 kbps, com a página toda. As da rodada seguinte estavam prontas em 8 de 8 nas duas: a ressalva antiga da pré-carga não se repetiu.
- **PDF:** abas, título, placar, quadro, faixa, pílulas, barras e cores iguais nos 3 modos. Só vi diferenças fora dos desvios aprovados nas falhas acima e nas peças da pilha encostadas (no PDF há um respiro).

### Silhuetas para rever (minha leitura, a ~200 e 50 px)
- **Erradas ou difíceis:** Taipei 101 (sem os degraus), Burj Khalifa (degraus demais simples), Shanghai Tower (riscos soltos), São Bernardo (parece urso ou ovelha), iPhone 15 (parece celular antigo), Charizard (rosto e chama confusos), Rayquaza (blocos soltos), Kyogre (difícil em pequeno).
- **Pobres perto das outras:** Luffy e Pessoa de 1,70 m (sem rosto), Pinguim (liso), Zaku II e Evangelion (quase sem linhas).
- **Confundem em pequeno:** Unicorn, Barbatos, Exia e Lancelot; os Titãs Colossal, Blindado, de Ataque e Fêmea.
- **Proporção:** geladeira larga.

### Não testado
- Celular real, Safari e Firefox. Tracejado e nitidez só em prints, não em movimento. Erro de sorteio e silhueta que não baixa (forma de reserva).

### Dev: correções do QA da tela nova (02/12)
- 1. Pílulas no celular: nome curto; com o número, 2 linhas (nome em cima; medida e "· anime" ou "· vida real" embaixo).
- 2. Pilha: contorno grape por baixo da cor (`paint-order: stroke`), de 0,75 a 2 px conforme a largura da peça, e respiro de 1 px (2 px a partir de 40 px de altura) tirado das peças: a altura total é a mesma. Não tirei o contorno abaixo de 30 px: lima sem borda quase some no fundo claro.
- 3. Botões do Qual é maior? no celular: nome curto, 14 px, sem corte (3 linhas cabem).
- 4. Fim de partida no celular: "Trocar de modo" e "Compartilhar" na mesma linha (58 px a menos) e menos margem.
- 5. Palpite abaixo de 1 m sempre com 2 casas. 6. Logo acima de 1,1× e de 1,5×, a frase usa 2 casas, para cima. 7. "1 empilhado", "1 empilhada"; o palpite começa entre 3 e 30. 8. A etiqueta da pilha sobe para cima da linha do alvo.
- Não conferido no navegador.

## QA: reteste da tela nova (02/12)

**Aprovada pelo QA em 02/12, com 2 ressalvas pequenas.** Build de produção numa cópia igual ao projeto (`src` e `public/scale` comparados), porta 3100, Chrome a 375×667, 390×844 e 1280×800. tsc, build e `npm test` passam.

### Ressalvas
1. **Antes da resposta, 2 nomes ainda ganham reticências no celular:** "Mesa de pingue-pongue ?" a 375 e 390 (faltam 12 a 23 px) e "Baleia-azul (máximo) ?" a 375 (faltam 3 a 7 px). Só nessa etapa; no resultado aparecem inteiros.
2. **Pilha com peças de 8 a 10 px (375, mais de 20 unidades):** é verde, mas escurecida pelo contorno, um verde-oliva fino. Com 12 px ou mais, parece lima.

### Passou
- **1. Pílulas do resultado:** os 70 itens, dos 2 lados, postos na tela um a um, e 90 rodadas reais por tela: nome inteiro em todos os que podem sair naquele lugar; no celular, medida e "anime" ou "vida real" na 2ª linha. Folga mínima no celular: 2 px do chão, 2 px da barra, 5,7 px entre as duas.
- **2. Pilha:** parte lima (lima ÷ lima + grape), a 375, 390 e 1280: Evangelion 43%, 63% e 73%; Mazinger Z 52%, 61% e 66%; pessoa 51%, 65% e 90%; Titã Fêmea 76%, 80% e 80%. Antes, eram de 1% a 17%. O tamanho da peça muda em cada rodada. Respiro de 1 a 2 px entre as peças e altura na régua (±1 px) em 21 pilhas.
- **3. Botões do Qual é maior?:** 70 nomes, "é maior" sempre inteiro, e 40 rodadas reais por tela.
- **4. Fim de partida:** 3 modos, com e sem recorde novo, nas 3 telas: sem rolagem, Compartilhar inteiro, botões de 48 px.
- **5. Menores:** 2 casas abaixo de 1 m (40 rodadas por tela); 1,12× vira "1,12×"; "1 empilhado" e "1 empilhada"; palpite inicial entre 3 e 29 em 127 sorteios; etiqueta fora da linha do alvo em 21 pilhas.
- **6. Passada geral nos 3 modos:** 290 de 291 verificações certas (a outra é a ressalva 1): sem rolagem, régua, regras, pontos, 44 px, silhuetas grandes do Qual é maior? e console limpo. "sua escolha" conferida em print.

### Não testado
- Celular real, Safari e Firefox.

## Ajustes do dono depois de jogar (02/12; valem sobre tudo acima)
Pedidos diretos:
- G1. **Cravar sem a faixa da régua** (nem marcas nem linhas tracejadas), no palpite e na revelação. O quadro com grade ocupa a largura toda.
- G2. **Cravar sem o tamanho da referência** até a revelação: a pílula mostra só o nome e "?". Vale para rótulo, barra, textos e leitor de tela. O palpite em metros continua ao vivo. [leitura do orquestrador: igualar as silhuetas ainda dá uma ideia do tamanho; o dono confirma ao jogar]
- G3. **Saem os textos embaixo do controle** ("12× menor", "igual ao…", "12× maior").
- G4. **Botão de cravar no padrão do site:** 48 px no computador e 44 no celular, `LIME_DARKEN`, sem a sombra 3D. O texto vira **"Confirmar"** nos modos Cravar e Empilhar (sem número). O "Próxima" segue a mesma altura. O nome da aba "Cravar" fica.
- G5. **Abas:** a ativa em **grape** (não ink), **sem o segundo texto**, e mais espaço entre elas (8 a 12 px).
- G6. **Faixa da esquerda em grape** nos modos que a mantêm (Qual é maior? e Empilhar).
- G7. **Resultado inteiro de uma vez:** veredito, frase, pontos e "Próxima" aparecem juntos (hoje o botão só vem em `NEXT_AT` = 2200 ms). No máximo ~1,2 s depois de confirmar, com a animação ainda podendo terminar. O foco vai para "Próxima".
- G8. **Cor do erro igual à dos outros modos:** área cheia de erro é `blush` com texto `ink` (Opening, Mais ou Menos), e `danger` só para texto e contorno. Conferir também o tamanho da letra contra os outros modos.
- G9. **Empilhar volta a empilhar ao vivo:** a pilha cresce e diminui a cada − / + / atalho. Para o desenho não entregar a resposta, o alvo acompanha a altura da pilha, como na V9 da 07, e só vai ao tamanho real na revelação. Troca a N9 (uma unidade só) e a F6.

Com outros agentes:
- G10. **Qual é maior?** tem pouca coisa na tela: desenho novo, com mais informação (Burrinho).
- G11. **Textos do resultado** dos 3 modos, no acerto e no erro: o dono não gostou de "a menos de 1,5×" nem de "O Cristo Redentor é 1,7× maior" (Fofinho).

## Qual é maior? com mais conteúdo (Burrinho)

Base: G10 e os dados que já existem em `specs/tamanho/itens.json` (82 itens: `serie`, `categoria`, `medida`; `confianca` já aparece na fonte). Nada novo é inventado. Textos novos são [suposição]; os do veredito e da frase são do Fofinho (G11).

**Dado que existe e onde entra**
- `categoria` (14 valores: criatura, mecha, titã, bichos, personagem, veículos, prédio, casa, objeto…): antes da resposta, em cada lado. Não diz o tamanho.
- `medida` (altura, comprimento ou maior lado; com "no ombro", "máximo", "sem pedestal" quando couber): antes da resposta, em cada lado. Já existe em `measureLabel`.
- `serie` (obra): **só na revelação**. Antes, mostrar a obra diria o mundo (anime ou vida real), e F5 proíbe. "Mundo real" nunca aparece como obra.
- Origem (anime, vida real): na revelação, na pílula, como hoje (`LabelPill.tsx:37–42`).
- Recorde de sequência (`best`, histórico do modo) e sequência atual: na faixa grape. Não é pontos nem recorde de pontos.

### 1. Antes da resposta (o que entra)
- Em cada lado, acima da silhueta: **categoria** (linha 1) e **medida** (linha 2). Sem obra, sem origem, sem número.
- Faixa grape (G6, desktop 83 px; celular 36 px):
  - Desktop: "RECORDE" (10 px, lavanda), o recorde em 24 px `lime`, e "faltam N para bater" (11 px, branco). Quando a sequência atual já passou do recorde: "recorde!" em `lime`.
  - Celular: só o número `N` (faltam) em 14 px `lime`, com o texto completo para o leitor de tela. O celular não tem espaço para o rótulo.
  - Cálculo: N = recorde − sequência + 1, sempre ≥ 1 (sem recorde ainda, N = 1).
- Sem régua, sem cota, sem "?" em cima das silhuetas (F4). As duas na mesma caixa.

### 2. Resultado (o que entra)
- Barra (N6, G7): veredito, linha de apoio, frase, pontos, sequência +1 e "Próxima →", tudo junto, no máximo 1,2 s depois de confirmar (hoje 2,2 s).
- Régua e escala real; a maior em `lime`, a outra em `grape` (N8). Silhueta escolhida errada: contorno `danger` (ou `grape` liso com etiqueta "sua escolha" abaixo de 120 px, como hoje).
- Em cada lado, acima: **obra** (`serie`) no lugar da categoria, só se for anime. Vida real: fica só a categoria, sem obra.
- A faixa grape atualiza: sequência +1; se passou do recorde, "recorde!".
- A razão (ex.: "1,8× maior") fica na linha de apoio, sem texto novo: é o `compareLine` que já existe.

### 3. Composição (proposta principal)

Mantidos: grade, chão, pílulas, botões. O espaço vazio em cima some porque a silhueta cresce até o limite e a ficha ocupa só a faixa de cima.

| | 1280 × 800 | 1905 × 947 | 390 × 844 | 375 × 667 |
|---|---|---|---|---|
| Quadro | 541 px (F9) | 574 px | 560 px | 431 px |
| Abaixo do chão (pílulas + barra) | 147 px | 147 px | 172 px | 172 px |
| Ficha em cima | 56 px | 56 px | 40 px | 40 px |
| Silhueta, altura máxima | **320 px** | **340 px** | **340 px** | **210 px** |
| Faixa grape | 83 px | 83 px | 36 px | 36 px |
| Botões | 63 px | 63 px | 56 px | 56 px |

- Silhueta máx. = quadro − abaixo do chão − ficha − 8 px, com teto de 340 px (cálculo; o QA mede).
- Hoje a caixa antes é 340 × 260 no computador e a vaga inteira no celular (`CompareGame.tsx:19`). A proposta sobe a altura do computador para 320–340 px e mantém a largura.
- Celular 375 × 667: a ficha come 40 px, e a silhueta fica em 210 px (hoje ~240). Se não couber sem rolar, a ficha passa a uma linha só: categoria e medida na mesma linha, 32 px. Isso é o ajuste, não o padrão.
- Os botões ficam 56 px (ou 63 no computador) no centro da caixa de 124 px do celular, como hoje, para o chão não mexer entre palpite e resultado (regra do `BAR_BOX`).
- Toque de 44 px: os botões têm 56 px e a faixa não recebe toque.

### 4. Estados

| Estado | O que aparece |
|---|---|
| **Antes** | Ficha (categoria, medida) nos dois lados. Silhuetas do mesmo tamanho, contorno tracejado `grape` (R4, F4), sem régua. Pílula "Nome ?". Faixa grape com recorde e faltam. Botões lime (esquerda) e ink (direita). |
| **Acerto** | Escala real, a maior `lime`, a outra `grape`, régua. Ficha com obra (se anime). Pílula com valor e origem. Barra `lime`: "Isso!", apoio, frase, +100, sequência +1, "Próxima →" em `ink`. Faixa atualizada. |
| **Erro** | Barra em **`blush` com texto `ink`** (G8); `danger` só no contorno da escolha errada (ou etiqueta "sua escolha" abaixo de 120 px). "Próxima →" com foco visível em `ink`. |
| **Item deitado** (baleia, ônibus, violão) | Ficha diz "comprimento". Cota horizontal acima do item no resultado (F2, `WidthMark`). Silhueta cabe pela largura, então a altura pode ser pequena. |
| **Nome longo** | Pílula corta em 1 linha (já é assim). Botão no computador: nome inteiro (cabe em 528 px). Botão no celular: nome curto (`shortName`, já existe). Ficha: categoria é curta, nunca corta. |

### 5. Diferenças por arquivo (`src/components/scale/`)

| Arquivo | O que sai | O que muda | O que é novo |
|---|---|---|---|
| `CompareGame.tsx` | nada | `beforeBox` (l.19): altura = slot − 48 px, teto 340 px (desktop). Ficha acima de cada `Side` (l.141–146). Passa `record` para a faixa | `Ficha` por lado |
| `Board.tsx` | faixa `ink` fixa (l.6) | `STRIP` vira `bg-grape` no modo Qual é maior? e Empilhar; prop `band` (faixa com conteúdo) e `strip` (Cravar sem faixa, G1) | `RecordBand` dentro da faixa |
| `ResultBar.tsx` | cor `danger` no erro (l.17) e `outline-white` no foco (l.48) | erro vira `bg-blush text-ink` (G8); foco volta para `outline-ink` | nada |
| `ScaleGame.tsx` | nada | `NEXT_AT` (l.36) 2200 → 1200 ms (G7); `ModeProps` (l.41–50) ganha `record` e `streak`; `props` (l.162–167) passa `record: best` e `streak: streakOf(counted)` | nada |
| `LabelPill.tsx` | nada | nada: no antes, o valor é "?" e não tem medida (medida vai para a ficha, para a pílula caber em 1 linha no celular); no resultado, mantém a origem | nada |
| `Ficha.tsx` (novo) | — | — | categoria, medida (antes) e obra (resultado); 56 px no computador e 40 no celular |
| `RecordBand.tsx` (novo) | — | — | texto do recorde e faltam; no celular, só o número |
| `lib/scaleTexts.ts` | — | — | textos novos: "RECORDE", "faltam N para bater", "recorde!", "sua escolha" (já existe) [suposição] |

### 6. Pendências (o dono confirma)
- Textos da faixa ("faltam N para bater", "recorde!") [suposição].
- Obra só na revelação (F5): se o dono quiser a obra antes, vira pista de origem. Recomendo não.
- Fofinho escreve o veredito e a frase do resultado (G11); esta seção não define texto.
- Medidas são cálculo; o QA mede em 375 × 667, 390 × 844 e 1280 × 800.
- Dev está em G1–G9; esta seção não mexe nelas, e ela assume G1 (Cravar sem faixa) e G7 (resultado de uma vez) como feitos.

### Ajustes do orquestrador no desenho acima (02/12; valem sobre ele)
- H1. **A obra aparece desde antes da resposta:** "Naruto", "Attack on Titan" no item de anime e "Vida real" no outro. O nome já diz o mundo, e a obra não diz o tamanho. Troca a F5 só neste modo. Na revelação, o selo da pílula sai, para não repetir.
- H2. **Ficha de cada lado:** linha 1 = obra ou "Vida real"; linha 2 = categoria e medida ("Criatura · altura"). Os valores internos viram palavra de gente: "bichos" = "Bicho", "veículos" = "Veículo", "casa" = "Objeto de casa"; "referência" e "lugar" não aparecem.
- H3. **A razão em "1,8×" sai** (G11). O texto do resultado é o do Fofinho.
- H4. O recorde da faixa é o de **sequência** deste modo. Sem recorde ainda, "faça seu primeiro recorde", no lugar de "faltam 1".

## Textos do resultado (Fofinho)

Vale para o resultado dos 3 modos (G11), no acerto, no quase e no erro. Troca as frases M1 a M7 da 07 e os textos de comparação de `scaleTexts.ts` (`cravarSupport`, `compareSupport`, `stackSupport`) e de `scalePhrases.ts`. O veredito ("Isso!", "Quase", "Errou") não muda. Leitor de tela: o mesmo texto. Contagens de letras feitas à mão; o QA confere com os 70 itens.

### Regras de escrita
1. **Metros como na tela.** Tamanho real: `formatSize`. Palpite e diferença: `formatGuess`. Diferença abaixo de 1 m: em cm (`diffText`). Nenhum número a mais que a tela.
2. **Proporção só em palavra, e só numa faixa.** r = maior ÷ menor, com o valor exato, sem arredondar:

| r | Palpite (em relação ao real) | Comparação (só Qual é maior?, que é sempre ≥ 2×) |
|---|---|---|
| de 1,8 a menos de 2,0 | acima: "quase o dobro do real" · abaixo: "quase a metade do real" | "quase o dobro do/da {B}" |
| de 2,0 a menos de 2,2 | acima: "pelo menos o dobro do real" · abaixo: "no máximo a metade do real" | "pelo menos o dobro do/da {B}" |
| de 2,8 a menos de 3,2 | acima: "cerca de 3 vezes o real" · abaixo: "cerca de um terço do real" | "cerca de 3 vezes o/a {B}" |

   Fora dessas faixas, só metros. "Quase", "pelo menos", "no máximo" e "cerca de" são obrigatórios: a palavra nunca afirma mais que o número.
3. **Contagem (Empilhar).** n = B ÷ A arredondado para o inteiro mais próximo (é a resposta do jogo). Palpite p é inteiro. Nunca "11,3". n é sempre ≥ 2, então o plural é sempre o de `PLURAL` ("cabem").
4. **Acima e abaixo.** Palpite maior que o real: "acima". Menor: "abaixo".
5. **Sem percentual.** O acerto vai até 1,1× do real: acima, até 10%; abaixo, até 9,1%. "Até 10%" contradiria um palpite 9,5% abaixo, que dá "Quase". Ver pendência 1.
6. **Nomes.** Artigo e preposição vêm de `withArticle`. Início de frase com maiúscula; no meio, nome comum em minúscula (`COMMON`). "(máximo)" fica no nome. "(no ombro)" sai do nome, e a comparação termina com "no ombro". "(sem pedestal)" sai do nome.
7. **Limites.** Apoio até **28** letras; frase até **70**. Se a frase passar de 70, tira a oração do palpite (Empilhar: "Você empilhou N"; Cravar: F3). A resposta (real, n, diferença) nunca sai.
8. **Variedade.** Sorteia um apoio e uma frase por resultado. Não repete o mesmo apoio nem a mesma frase na rodada seguinte.

### Cravar (palpite contra o real)
**Isso!** (até 1,1×)
- Apoio: "quase igual ao real" · "praticamente o mesmo" · "bem perto do real"
- Frase:
  - F1 "Você ficou a {D} do real." (se D for menor que 1 cm: "Você acertou o tamanho exato.")
  - F2 "{REF} e {ALVO} diferem em {D}."
  - F3 "O real é {R}, e você chutou {P}."

**Quase** (de 1,1× a 1,5×)
- Apoio: "perto, mas não cravou" · "quase lá" · "um pouco longe"
- Frase:
  - F1 "Você chutou {D} {acima|abaixo} do real."
  - F2 "{REF} e {ALVO} diferem em {D}."
  - F3 "O real é {R}, e você chutou {P}."

**Errou** (mais de 1,5×; −1 vida)
- Apoio: "longe do tamanho real" · "bem longe do real" · "errou por bastante"
- Frase:
  - F1 "Você chutou quase o dobro do real." (na faixa da tabela; "quase a metade" se abaixo, "pelo menos o dobro" ou "no máximo a metade" na faixa de 2,0). Fora da faixa: "Você chutou {D} {acima|abaixo} do real."
  - F2 "{REF} e {ALVO} diferem em {D}."
  - F3 "O real é {R}, e você chutou {P}."

### Qual é maior? (escolha contra a outra)
**Acerto** (sem "Quase")
- Apoio: "você acertou o maior" · "essa era a maior" · "olho bom!"
- Frase:
  - F1 "{MAIOR} é {D} maior que {menor}." (na faixa de 2,0, "é pelo menos o dobro do/da {menor}")
  - F2 "{menor} e {MAIOR} diferem em {D}."
  - F3 "Quem é maior: {MAIOR}, com {R_maior} contra {R_menor}."

**Erro** (−1 vida)
- Apoio: "você escolheu o menor" · "era o outro, o maior" · "dessa vez, não"
- Frase:
  - F1 "Era {MAIOR}: {D} a mais que {menor}." (na faixa de 2,0, "Era {MAIOR}, pelo menos o dobro do/da {menor}.")
  - F2 "{menor} e {MAIOR} diferem em {D}."
  - F3 "Quem é maior: {MAIOR}, com {R_maior} contra {R_menor}."

### Empilhar (quantos cabem)
Diferença = |p − n|.

**Isso!** (p = n)
- Apoio: "número certo" · "acertou em cheio" · "exatamente isso"
- Frase:
  - F1 "Cabem {n} {plural A} {em} {ALVO}."
  - F2 "Sua pilha de {n} chegou ao topo {do|da} {ALVO}."
  - F3 "{ALVO} equivale a cerca de {n} {plural A}."

**Quase** (diferença de 1 ou 2)
- Apoio: "faltou {d}" (p menor que n) · "sobrou {d}" (p maior) · "{d} de diferença"
- Frase:
  - F1 "Você empilhou {p}; cabem {n} {plural A} {em} {ALVO}."
  - F2 "{ALVO} cabe {n} {plural A}, e você fez {p}."
  - F3 "Por pouco: cabem {n} {plural A} {em} {ALVO}."

**Errou** (diferença maior que 2; −1 vida)
- Apoio: "longe da conta" · "errou por {d}" · "longe de {n}"
- Frase:
  - F1 "Cabem {n} {plural A} {em} {ALVO}. Você empilhou {p}."
  - F2 "{ALVO} equivale a cerca de {n} {plural A}."
  - F3 p menor que n: "Sua pilha de {p} ficou abaixo do topo {do|da} {ALVO}." · p maior que n: "Sua pilha de {p} passou do topo {do|da} {ALVO}."

### Casos
- **Valores iguais:** Cravar com palpite igual ao real: F1 "Você acertou o tamanho exato.". Qual é maior? não tem empate (diferença mínima de 2×). Empilhar com p = n: "Isso!".
- **Acima e abaixo:** metros ("acima"/"abaixo") ou palavra da tabela (quase o dobro × quase a metade). Veja regras 2 e 4.
- **Máximo e no ombro:** "Baleia-azul (máximo)" fica como está. "Elefante-africano (no ombro)" vira "O Elefante-africano é 1,5 m maior que o Cavalo no ombro."
- **Plural:** só para itens de `PLURAL`. "Cabem 11 Pikachus", "Cabem 55 pessoas de 1,70 m". Nunca 1 (n ≥ 2 e palpite ≥ 3).
- **Nome longo:** "Estátua da Liberdade" (20 letras) e "Elefante-africano" (17). "Era a Estátua da Liberdade: 91,3 m a mais que a pessoa de 1,70 m." tem 65 letras. "Cabem 55 pessoas de 1,70 m na Estátua da Liberdade. Você empilhou 30." tem 69; sem a segunda oração, 51.

### Exemplos prontos (medidas do arquivo; o QA confere a medida de cada um)
1. **Cravar, Isso!** Ref. Pessoa de 1,70 m; alvo Kyogre 4,5 m; palpite 4,2 m. Apoio: "quase igual ao real". Frase: "Você ficou a 30 cm do real."
2. **Cravar, Errou.** Ref. Lucario 1,2 m; alvo Dragonite 2,2 m; palpite 1,2 m. Apoio: "longe do tamanho real". Frase: "Você chutou quase a metade do real." (F2: "O Lucario e o Dragonite diferem em 1 m.")
3. **Qual é maior?, acerto.** Kyogre 4,5 m contra Pikachu 0,40 m. Apoio: "você acertou o maior". Frase: "O Kyogre é 4,1 m maior que o Pikachu."
4. **Empilhar, Quase.** Pikachu contra Kyogre: n = 11; palpite 10. Apoio: "faltou 1". Frase: "Você empilhou 10; cabem 11 Pikachus no Kyogre."
5. **Qual é maior?, erro, nome longo.** Estátua da Liberdade 93 m contra pessoa de 1,70 m; escolheu a pessoa. Apoio: "era o outro, o maior". Frase: "Era a Estátua da Liberdade: 91,3 m a mais que a pessoa de 1,70 m."

### Pendências (o dono confirma)
1. **Acerto por percentual.** Hoje o acerto é assimétrico (acima, 10%; abaixo, 9,1%). Se o dono quiser "até 10%" no texto, a R3 precisa virar simétrica (0,9× a 1,1× do real). Até lá, o texto não usa percentual.
2. **Medida dos pares de exemplo.** Confirmar que Lucario × Dragonite e Kyogre × Pikachu têm a mesma medida no arquivo, senão a frase não entra no jogo (regra das medidas iguais, 07).
3. **Substituição da 07.** M1 a M7 e "Precisa de 11,3 ..." (M6) saem. Este texto vale no lugar deles, se o dono aprovar.

### Textos finais para o Dev (orquestrador, 02/12; valem sobre a seção do Fofinho onde houver diferença)
Ficam dele: regras 1, 2, 4, 6, 7 e 8, e os vereditos. Trocas:
- T1. **Qual é maior? não é sempre ≥ 2×:** a diferença aperta até 1,3× com a sequência (V4 da 07). As palavras de proporção só entram na faixa certa.
- T2. **Faixas a mais** (r exato): de 2,2 a menos de 2,8, "mais que o dobro"; a partir de 3,2, "mais de N vezes" com N = parte inteira de r (3,2 a 3,99 = "mais de 3 vezes"). Vale para Qual é maior?. Abaixo de 1,8, só metros.
- T3. **Saem:** "{X} e {Y} diferem em {D}", "Quem é maior: …", "{ALVO} cabe {n}…", "{ALVO} equivale a…", "essa era a maior", "era o outro, o maior".
- T4. **Cravar**, frases: "Você ficou a {D} do tamanho real." · "{ALVO} tem {R}. Você disse {P}." · em Quase e Errou, "Você passou {D} do tamanho real." ou "Faltaram {D} para o tamanho real." No Errou, também a palavra de proporção, se houver faixa. Exato: "Você acertou o tamanho exato."
- T5. **Qual é maior?**, apoio no acerto: "olho bom!" · "boa escolha" · "na mosca"; no erro: "dessa vez não deu" · "essa engana" · "era o outro lado". Frases: "{MAIOR} é {D} maior que {menor}." · "{MAIOR} tem {R}; {menor}, {r}." · com faixa, "{MAIOR} tem {proporção} do tamanho {do/da menor}." ("quase o dobro", "mais que o dobro", "cerca de 3 vezes o tamanho", com a concordância certa).
- T6. **Empilhar**, frases: "São {n} {plural} para dar {um/uma} {ALVO}." · "{n} {plural} dão {um/uma} {ALVO}. Você empilhou {p}." · Quase: "Por pouco: eram {n} {plural}." · Errou: "Sua pilha passou do topo." ou "Sua pilha ficou baixa.", sempre seguido de "Eram {n} {plural}."
- T7. Testes: em todos os itens e pares possíveis, nenhuma frase contradiz os números, passa do limite, erra artigo ou plural, ou repete na rodada seguinte.
- T8. Regra de acerto do Cravar continua em razão (1,1×). Sem percentual.

### Dev: G1 a G10 e H1 a H4 (02/12)
- G1: Cravar sem faixa nem régua; silhuetas em 26% e 74% do quadro. G2: sem o tamanho da referência até a revelação, nem no nome ("Pessoa", "Ônibus urbano"), no texto do quadro e no leitor de tela.
- G7: a barra inteira, o placar e o foco em "Próxima" chegam em 1,1 s; as silhuetas terminam em 1,4 s.
- G8: erro em blush com ink (8,4:1; "Fontes" herda o ink; "Próxima" é branco no ink, 16:1), também nos quadradinhos do fim e do cartão. Texto pequeno da barra de 11 e 13 px para 12 e 14.
- G9: `stackFit`: a pilha vai de ~36% (1) a 100% (30) do limite, e o alvo, tracejado, tem a altura dela. Só depende do palpite e da proporção dos desenhos.
- G10: ficha (`ItemFacts`) e recorde (`RecordBand`). O recorde fica na faixa abaixo do chão: acima, os números da régua passariam por cima. No celular, troféu e quantas faltam.
- No itens.json, Torre Eiffel, Tokyo Tower, Skytree, Big Ben e Cristo são "objeto"; a ficha diz "Torre" e "Monumento" (`KIND`, em articles.ts).
- G11: as frases estão em `RESULT_TEXT` e os apoios em `SCALE_TEXT` (scaleTexts.ts).
- Não conferido no navegador.

### Dev: G11 com T1 a T8 (02/12; troca a linha do G11 acima)
- Palavras em `RESULT_TEXT` (scaleTexts.ts); contas, escolha e limites em scalePhrases.ts. M1 a M7 saíram. A diferença sai dos dois números como estão na tela.
- "Quase a metade" virou "pouco mais da metade": com r de 1,8 a 2, o palpite é de 50% a 56% do real.
- Múltiplo exato (4,0×): "4 vezes o tamanho", e não "mais de 4 vezes". Palpite exato: apoio "na mosca" ou "acertou em cheio" ("quase igual" contradiria).
- Frase com mais de 70 letras: entram os nomes curtos; se ainda passar, o modelo não é sorteado. Medidas diferentes: "(no ombro)" fica no nome.
- Itens com confiança "estimativa" voltam a ter frase: ela só repete os números da tela.

## Consertos depois da conferência no navegador (orquestrador, 02/12; valem sobre tudo acima)
Visto em 1500×860 e 390×844. G1 a G6, G8 e G9 estão na tela como pedido. Falta:
- I1. **Empilhar, pilha pequena:** no computador há ~420 px acima do chão e 20 unidades usam só 239 px, com 3 a 9 px de largura. A pilha e o alvo devem usar quase toda a altura livre, descontada a pílula "× N" (30 unidades = limite; 1 unidade = ~55% dele), sem cortar o alvo largo. A altura continua dependendo só do palpite e da proporção dos desenhos (G9).
- I2. **Empilhar, vãos na pilha:** nos Gyarados as unidades parecem soltas no ar. Cada uma encosta na de baixo pela caixa real do contorno (`o`). Em unidade pequena (menos de ~14 px de largura), sem contorno escuro em volta.
- I3. **Qual é maior? e Empilhar, coluna da direita torta:** no computador ela está em x = 958 e o centro do botão da direita em 1053. As duas colunas ficam simétricas na área com grade (no Qual é maior?, cada uma no centro do seu botão), com ficha, silhueta, pílula e marcas juntas.
- I4. **Régua:** a linha tracejada passa por cima dos números da faixa ("-100 m-"). Ela começa depois da faixa.
- I5. **Recorde no celular:** o troféu mostra "1" quando o recorde é 0, e depois da resposta fica sem número. Mostrar sempre o recorde atual (0, 1, 2…).
- I6. **Parênteses:** nas frases do resultado, no título e nos botões, o nome entra sem o parêntese ("A girafa tem 5,7 m", "Big Ben", "Estátua da Liberdade é maior"). O parêntese fica só na pílula. Troca a regra do "(no ombro)" acima.
- I7. **Pílula da pessoa na revelação:** "Pessoa de 1,70 m" + "1,7 m" repete o número. Fica "Pessoa" + "1,70 m".
- I8. **Leitor de tela:** "Errou errou por 5" e "Errou bem longe" precisam de pontuação ("Errou. Faltaram 5." ou equivalente, sem repetir).
- I9. **Qual é maior?, antes da resposta:** as duas silhuetas têm a mesma altura. No celular a girafa saiu com metade da altura do Gojo, o que engana. Se o desenho largo não couber, os dois diminuem juntos.
- Testes em `check-scale*` para I1, I5, I6, I7 e I9.

### Dev: I1 a I9 (02/12)
- I1: `stackSlot`: altura acima do chão − 40 px (etiqueta) e 46% da largura; 1 unidade = 55%, 30 = 100%. O alvo largo é limitado pela largura.
- I2: sem respiro entre as peças; cada uma ocupa a caixa real do contorno `o`. A caixa já era quase a do viewBox (folga de até 0,8%): nos Gyarados, o vão vinha de o pé da de cima (à direita) não cair sobre a cabeça da de baixo (à esquerda). Nesses 16 itens as peças alternam espelhadas, com um passo para o lado, e encostam (`stackOf`, silhouette.ts). Contorno só a partir de 14 px de largura.
- I3: colunas em w/4 e 3w/4 (± 9 px no computador, 2 no celular), iguais aos centros dos botões. No celular, os botões do Qual é maior? começam depois da faixa.
- I6: "no ombro" fica ao lado do número ("tem 3,2 m no ombro"), sem parêntese.
- I8: `saidOf`. Saíram "errou por N" (agora "faltaram N" ou "sobraram N"), "errou por bastante", "quase lá" e "exatamente isso", que repetiam o veredito.
- I9: `sameHeight`: a mais larga que não couber diminui as duas.
- Regras que caíram: respiro de 1 a 2 px e contorno em toda peça (QA 2); ~36% com 1 unidade (G9); "faltam N" e só o troféu no celular (G10 e H4); parêntese nas frases (regra 6 do G11); mesma caixa antes da resposta, até 340 px de largura (F4 e G10, seção 3); pílula com o tamanho no nome na revelação.
- Não conferido no navegador.

## Clique duplo em "Próxima" (orquestrador, 03/12; vale sobre tudo acima)
Falha do QA antes da parada do teste (1500×860 e 1280×720, 3 modos, 23 de 24 tentativas): clicar duas vezes em "Próxima" também responde a rodada seguinte, porque o segundo clique cai no botão de responder.
- J1. Ao abrir uma rodada pelo "Próxima", qualquer ação que responde ("Confirmar" e os dois botões do Qual é maior?) é ignorada por ~400 ms, por mouse, toque ou teclado (Enter/Espaço repetido ou segurado). O bloqueio fica na função que responde, não só no visual, e vale nos 3 modos.
- J2. Durante o bloqueio nada muda na aparência do botão nem no foco. Mexer no controle (slider, −/+, atalhos) continua livre. "Próxima" clicada duas vezes avança uma rodada só.
- J3. Vale também no começo da partida nova ("Jogar de novo") e na troca de modo.
- Teste em `check-scale*` para a regra do tempo.

### Dev: J1 a J3 (03/12)
- `canAnswer` (scaleModes.ts): 400 ms desde que a rodada aparece, conferido na primeira linha de quem responde, nos 3 modos. Vale para toda rodada nova: "Próxima", "Jogar de novo", troca de modo e a primeira da visita.
- Enter segurado: a repetição do teclado pode começar depois dos 400 ms, então resposta vinda de tecla em repetição também é ignorada, até soltar.
- Aparência, foco, slider, −/+ e atalhos não mudam. Não conferido no navegador.

## QA: ajustes do dono e clique duplo (03/12)

**Reprovada por 1 falha média, fora do texto de J1 a J3.** G1 a G11, H1 a H4, T1 a T8, I1 a I9 e J1 a J3 passaram. Build de produção numa cópia, porta 3100, em 1500×860, 1280×720, 390×844 e 375×667; tsc, build e `npm test` passam.

### Falhas
1. **Média: Enter duplo em "Ver resultado" pula a tela de fim** (3 modos, 4 telas). Na última vida, apertar Enter 2 vezes (120 ms) ou segurar 0,9 s: o foco vai para "Jogar de novo" e a partida nova começa. Esperado: a tela de fim fica. O recorde é salvo; os pontos e o "Compartilhar" não são vistos.
2. **Baixa: toque duplo em "Ver resultado" pode cair em "Compartilhar"** (abre o menu de compartilhar ou copia o texto). Só no celular pequeno e com recorde novo: 360×640 (40 dos 44 px do botão) e 375×667 (13 px de cima). Nas outras 10 telas medidas, nada embaixo.
3. **Baixa: segurar Enter ao responder (2,5 s) pula o resultado** (3 modos). Não responde a rodada nova.
4. **Baixa: depois de "Jogar de novo" pelo teclado, o foco se perde** (vai para o começo da página).
5. **Baixa: leitor de tela no celular lê o botão sem espaço** ("Zaku IIé maior", "Pikachué maior").
6. **Baixa: a pílula "Mesa de pingue-pongue ?" ainda é cortada a 375**, antes da resposta.

### Observações
- **Qual é maior? no celular, silhuetas baixas** (420 rodadas por tela): menos de 120 px em 30% (390) e 32% (375); menos de 60 px em 7% e 6%. A menor é Baleia-azul × Rayquaza, com 20 px; Charizard × São Bernardo, 94 e 89 px.
- **Empilhar no celular, alvo largo:** com 30 unidades, 90 dos 268 pares usam menos de 60% da altura a 390 (15 a 375). A peça fica com menos de 5 px de largura, no número certo, em 21 pares (390) e 49 (375).
- **Rayquaza não sai no Empilhar** (é medido na horizontal). O print dele foi forçado só no navegador.
- `/api/scale-card` não tem limite de uso, e mudar um número gera imagem nova (60 pedidos juntos: todos 200, até 2 s).

### Passou
- **J1 a J3:** clique e toque duplo (60 a 300 ms), Enter e Espaço duplo e segurado, "Jogar de novo", troca de modo e silhueta. Aos 330 ms a resposta é ignorada; aos 480 ms, vale. A rodada aparece em 5 a 11 ms e o slider e o − e + ficam livres.
- **Pilhas:** 18 itens com 1, 5, 10, 20 e 30 unidades nas 4 telas, − e + ao vivo, nada cortado; a altura só depende do palpite e da proporção. Machamp, Gyarados e Pikachu encostam e parecem pilha.
- **Textos:** 35.404 frases contra os números, sem erro; nenhuma repetição em 18.000 rodadas.
- **Fim, recorde, troca de modo, teclado, nomes para leitor de tela, movimento reduzido e console.**
- **Segurança:** entrada inválida dá 400, outros métodos 405, nada refletido na página e nenhum dado sensível.

### Não testado
- Celular real, Safari, Firefox, leitor de tela de verdade, o menu de compartilhar do aparelho e o que depende de conta.

## Consertos depois do QA de 03/12 (orquestrador, 03/12; valem sobre tudo acima)
Base: seção "QA: ajustes do dono e clique duplo (03/12)".
- K1 (média). **"Ver resultado" e a tela de fim:** apertar Enter/Espaço duas vezes, segurar a tecla, clicar ou tocar duas vezes em "Ver resultado" abre a tela de fim e ela fica. Nenhuma ação da tela de fim ("Jogar de novo", "Compartilhar" e as outras) aceita clique, toque ou tecla por ~400 ms depois de aparecer, nem tecla em repetição até soltar. Resolve também a falha 2 (toque que cai em "Compartilhar" a 375×667 e 360×640).
- K2. **Enter segurado ao responder:** "Próxima" e "Ver resultado" ignoram tecla em repetição até soltar. O resultado não é pulado.
- K3. **"Jogar de novo" pelo teclado:** o foco vai para o mesmo lugar de uma rodada aberta por "Próxima"; não se perde no body.
- K4. **Nome dos botões no leitor de tela, no celular:** com espaço ("Zaku II é maior").
- K5. **Pílula longa a 375** ("Mesa de pingue-pongue ?"): não corta, nem antes nem depois da resposta, a 360, 375 e 390.
- K6. **Toque duplo em "Próxima" no Cravar, no celular:** o segundo toque não mexe no palpite. O bloqueio de ~400 ms vale também para − / + / slider e atalhos quando a rodada abre (troca a parte da J2 que deixava o controle livre).
- Testes em `check-scale*` para as regras de tempo e de tecla em repetição.
- Fora deste pacote, espera o dono: pares do Qual é maior? com silhueta muito pequena no celular. Antes de publicar: limite de uso em `/api/scale-card`.

### Dev: K1 a K6 (03/12)
- K1: a tela de fim conta os 400 ms de quando aparece; "Jogar de novo", "Trocar de modo" e "Compartilhar" passam pela mesma regra da resposta (`canAnswer`). Toque, clique ou tecla que desceu no bloqueio também não vale se soltar depois dele.
- K2: "Próxima" e "Ver resultado" ignoram tecla em repetição até soltar.
- K3: `grabFocus`: "Próxima", "Jogar de novo", "Trocar de modo" (do fim) e "Tentar de novo" levam o foco ao controle da rodada. Nas abas, o foco fica na aba.
- K4: a frase inteira em cada versão do nome do botão.
- K5: no celular, nome com mais de 14 letras usa 10 px e quebra em até 2 linhas, na mesma altura da faixa de pílulas (cálculo a 360, 375 e 390).
- K6: slider, − e +, atalhos e teclas do palpite só respondem depois dos 400 ms (`isOpen`), no Cravar e no Empilhar. Troca a parte da J2 que os deixava livres.
- Não conferido no navegador.

### K7 (orquestrador, 03/12; vale sobre tudo acima)
- K7. **Clique duplo em "Confirmar" com movimento reduzido:** o resultado aparece na hora e o 2º clique, toque ou tecla aciona "Próxima" ou "Ver resultado". Os dois ignoram ações por ~400 ms contados **da resposta**, e não de quando a barra aparece: com movimento normal (barra em ~1,1 s) o botão não fica mais lento (G7). Vale também para os dois botões e o toque na silhueta do Qual é maior?. Teste em `check-scale*`.

### Dev: K7 (03/12)
- `answer()` marca a hora da resposta e "Próxima"/"Ver resultado" (`next()`) só agem 400 ms depois dela, pela mesma regra `canAnswer`. Vale nos 3 modos, incluindo os dois botões e o toque na silhueta do Qual é maior?. Com a barra em ~1,1 s, nada fica mais lento (G7).
- Como na K1, o toque, clique ou tecla que desceu no bloqueio não vale se soltar depois dele.
- Teste "K7" em `check-scale-modes.mjs`. `tsc` e `npm test` passam. Não conferido no navegador.

## QA: reteste K1 a K7 (03/12)

**Aprovada pelo QA em 03/12/2026** (K1 a K7). Cópia em outra porta, build de produção, 3 modos, 1500×860, 390×844 e 375×667 (360×640 no K1 e no K5). `tsc`, `npm test` e `npm run build` passam; console limpo.

- K1 ✓ Enter e Espaço duplos, tecla segurada, clique, toque duplo e triplo em "Ver resultado", com e sem recorde: o fim fica e nada é acionado. Os botões ignoram até 340 ms e funcionam a 520 ms.
- K2 ✓ Enter e Espaço segurados 2,5 s ao responder, também com 1 vida.
- K3 ✓ o foco vai ao controle da rodada, com contorno, e ele responde às teclas.
- K4 ✓ todos os nomes lidos com espaço ("Mesa de pingue-pongue é maior").
- K5 ✓ nenhuma pílula cortada, fora do quadro ou encostada na outra, antes e depois (70 nomes antes da resposta). A letra de 10 px dá para ler e cabe no padrão: o site já usa 10 px em cerca de 30 lugares.
- K6 ✓ 2º clique ou toque em 5 pontos de "Próxima" não muda o palpite. Slider, − e +, atalhos, teclas e arrasto funcionam depois. O arrasto que começa no bloqueio não vale, e o seguinte funciona.
- K7 ✓ com movimento reduzido, duplo em "Confirmar", nos botões, na silhueta e no Enter não pula o resultado. Com movimento normal, "Próxima" em 1,105 a 1,111 s, e vale na hora.
- Regressão ✓ partidas inteiras nos 3 modos, recorde, troca de modo, teclado e nomes para o leitor de tela (47 de 47 por tela).
- Cosmético, não barra: antes da resposta, no celular, a pílula de nome com 15 letras ou mais fica mais alta que a vizinha mesmo em 1 linha ("Cristo Redentor ?").
- Não testado: aparelho real, Safari e Firefox, leitor de tela falando.
- Prints: `Shared\aknewme-prints\tamanho-ajustes\k-*`.

## Ajustes do dono depois de jogar (04/12; valem sobre tudo acima)
- L1. **Contorno tracejado mais fino** na silhueta do palpite (o alvo antes da resposta, nos 3 modos): uns 2/3 da espessura de hoje, com traço e espaço proporcionais, ainda legível no celular.
- L2. **"Seu palpite"** com S maiúsculo na etiqueta em cima da silhueta (hoje "seu palpite 3,98 m"). Mesma regra em qualquer etiqueta pequena que comece com minúscula nesse lugar ("sua escolha" → "Sua escolha").
- L3. **Cravar sem alvo de tamanho de gente:** "Caminhão leve × Satoru Gojo" ficou fácil demais, porque todo mundo sabe a altura de uma pessoa. Personagens de categoria `personagem` com 1,4 a 2,2 m (hoje Levi, Saitama, Luffy, Gojo e Vegeta) não são sorteados como alvo do Cravar. Continuam no Qual é maior? e no Empilhar. [leitura do orquestrador; o dono confirma jogando]
- L4. Silhueta nova do Titã Bestial (`tam-002`): troca só a arte (orquestrador).
- L5. **Recorde na faixa roxa:** sai o texto "faça seu primeiro recorde" embaixo do número (no computador e no celular). Fica "RECORDE" e o número, também com 0. Leitor de tela: "Recorde de sequência: 0". Troca a H4.

### Dev: L1 a L3 e L5 (04/12)
- L1: a silhueta do palpite (look `dashed`, nos 3 modos) ficou com contorno de 1,7 px em vez de 2,5 px, e o tracejado passou de "6 4" para "4 2,7". O contorno do resultado (`outline`) não mudou.
- L2: "Seu palpite 3,98 m" (Cravar) e "Sua escolha" (Qual é maior?) agora começam com maiúscula. Nas outras etiquetas desse lugar, o texto já começa por número ou "×".
- L3: `humanSized`/`cravarTargets` (scaleModes.ts): personagem de 1,4 a 2,2 m não é sorteado como alvo do Cravar (Levi, Saitama, Luffy, Gojo e Vegeta). Ele ainda pode aparecer como referência e continua no Qual é maior? e no Empilhar. Teste "L3" em `check-scale-modes.mjs`, e o teste "sem repetir alvo" passou a contar os 63 alvos do Cravar.
- L5: sem recorde, a faixa mostra só "RECORDE" e o 0, e o leitor de tela diz "Recorde de sequência: 0." "faltam N para bater" e "recorde!" continuam.
- `tsc` e `npm test` passam. Não conferido no navegador. L4 não foi mexido (fica com o orquestrador).

## Resultado com festa no meio da tela (dono, 04/12; vale sobre tudo acima)
Pedido do dono, nas palavras dele: "Em vez de você mostrar os pontos ali, quando ele acabar, mais ponto, menos uma vida, faz aparecer igual quando você vence: um confete ou, no caso, só uma mensagem quando ele errar. Quando ele acertar, um confete, mas aparecendo no meio da tela, falando: 'Ah, mais 50 pontos.' Aí vai somando ali em cima os pontos." / "As fontes, você deixa lá embaixo mesmo, embaixo do quadriculado. O texto sempre aparece [...] alinhado no meio." / "No texto do empilhar, tira o título ali em cima [...] um texto mais genérico." / "Deixa a fonte sempre aparecendo lá embaixo, não só quando ele acertar."

- P1. **Pontos e vidas saem da barra do resultado** ("+100", "+0", "−1 vida", "sequência +1"), nos 3 modos.
- P2. **Acerto:** confete (o que o site já usa ao vencer, `Confetti.tsx`) e uma mensagem grande no meio da tela, "+N pontos" com o número real da rodada. Os pontos do placar lá em cima sobem contando até o novo total.
- P3. **Erro:** sem confete; só uma mensagem no meio da tela (perdeu uma vida). A vida some lá em cima, como hoje.
- P4. **A frase do resultado** ("A girafa tem 5,7 m; o Gojo, 1,9 m.") sempre aparece, centralizada, no acerto, no quase e no erro.
- P5. **"Fontes" sai da barra** e fica embaixo do quadro quadriculado, sempre visível depois de responder, no acerto e no erro. [leitura do orquestrador: antes da resposta não aparece, porque a fonte entrega o tamanho]
- P6. **Empilhar:** o título da página continua dinâmico ("Quantas caixas d'água empilhadas dão um Zaku II?"). O rótulo pequeno em cima do número, no controle ("QUANTOS GYARADOS EMPILHADOS?"), vira um texto genérico e curto. [leitura do orquestrador]
- Burrinho: definir o desenho de P2, P3, P4, P5 e P6 (abaixo).

## UI do resultado (Burrinho, 04/12; vale sobre tudo acima)
Base: P1 a P6 deste pedido; G7 (resultado inteiro, foco em "Próxima"); K1 a K7 (400 ms de bloqueio). Medido no `/scale?modo=maior` a 1905 × 947, depois de uma rodada de acerto (Girafa × Mewtwo). Celular e 1280 × 800: cálculo, o QA mede. Não consigo trocar o tamanho da janela pela ferramenta do navegador.

### 1. O que sai e o que entra

| Onde | Hoje (medido) | Passa a ser |
|---|---|---|
| Barra do resultado | "+100" e "sequência +1" à direita; "Fontes" dentro da barra (`ResultBar.tsx:33–40`) | veredito, frase centralizada e "Próxima" (P1, P4, P5) |
| Meio do quadro | nada | selo com "+N pontos" (acerto e quase) ou "−1 vida" (erro) (P2, P3) |
| Placar de cima | "Pontos" muda de uma vez no passo 3 | "Pontos" conta do total antigo ao novo (P2) |
| Embaixo do quadro | nada | "Fontes" (P5) |
| Rótulo do Empilhar | "QUANTOS … EMPILHADOS?" com o nome do item (`StackGame.tsx:107–108`) | "QUANTOS EMPILHADOS?" (P6) |

### 2. Linha do tempo, depois de confirmar
- **0 ms:** palpite travado (passo 1), como hoje. "Fontes" aparece já aqui.
- **200 ms:** silhuetas vão ao tamanho real (passo 2), como hoje.
- **1100 ms (passo 3):** barra com veredito, frase e "Próxima" (G7). Ao mesmo tempo: selo no meio do quadro; confete se for "Isso!"; começa a contagem do placar.
- **1100 ms a 2000 ms:** contagem de "Pontos" (900 ms, ease-out, inteiros).
- **1100 ms a 2900 ms:** selo visível. Depois, 300 ms de fade.
- **Até 3500 ms:** confete (`DURATION`, `Confetti.tsx:9`). Não bloqueia clique.
- **"Próxima" antes do selo sumir:** funciona (já funciona no passo 3). O selo some na hora, a contagem pula para o total e o confete segue caindo sem bloquear.

### 3. Selo do meio (P2, P3)
- **Texto exato:**
  - Acerto: "+N pontos". Com 1 ponto: "+1 ponto". Com 0: não aparece (não acontece no acerto).
  - Quase: "+N pontos" (mesma regra).
  - Erro: "−1 vida" (já existe como `SCALE_TEXT.missLife`).
  - [suposição] O dono confirma.
- **Cores:** acerto `lime` com texto `ink`; quase `sun` com texto `ink`; erro `blush` com texto `ink` (G8: área cheia de erro é blush, nunca danger). Sombra `shadow-pop-lg`.
- **Tamanho:**
  - Computador: pílula de 64 px de altura, texto 40 px `font-display` extrabold, 28 px de padding lateral.
  - Celular (390 e 375): 52 px de altura, texto 28 px, 20 px de padding lateral.
- **Posição:** centro horizontal do quadro; centro vertical a 45% da altura do quadro, dentro da área das silhuetas. `pointer-events-none`. Pode cobrir parte da silhueta por 1,8 s: aceito. O QA confere que não cobre nome, pílula nem valor.
- **Movimento:** entra com `animate-celebrate` (1,5 s, já existe em `globals.css`). Com movimento reduzido, aparece sem escala: o CSS global já corta a animação.
- **Confete:** só no acerto "Isso!", com `Confetti` (`shot` contando os acertos, sem `label`). O `label` do `Confetti.tsx` fica fixo na tela inteira, por isso o selo é um componente do quadro (`ResultMessage`). Com movimento reduzido, não há confete (`disableForReducedMotion`, `Confetti.tsx:63`).
- **Erro e quase:** sem confete (P3). Quase é acerto para a sequência e os pontos, mas o confete fica só no "Isso!" [decisão, ver 9].
- **Fim de partida:** a tela de fim não dispara confete (`ScaleEnd` não usa `Confetti` hoje). Acerto nunca encerra a partida, então o confete não conflita com a tela de fim. O erro que zera as vidas mostra "−1 vida", e a tela de fim espera "Ver resultado", como hoje.
- **Leitor de tela:** uma frase só, no `aria-live` polite do quadro, com o veredito uma vez:
  - "Isso! +50 pontos." · "Quase. +50 pontos." · "Errou. −1 vida."
  - O selo fica `aria-hidden`. A frase da barra segue na leitura normal, sem ser anunciada de novo.

### 4. Barra do resultado (P1, P4)
Mesma altura do palpite, para nada pular. Mesmos botões: "Próxima →" no lugar do botão de palpite.

- **Computador (1067 × 78 px, `BAR_SHAPE`):** grade `1fr auto 1fr`.
  - Esquerda: veredito (29 px extrabold) e apoio (14 px) embaixo.
  - Centro: frase de 14 px semibold, centrada, no máximo 2 linhas (`line-clamp-2`), largura máxima de 520 px. Centro da frase = centro da barra.
  - Direita: "Próxima →" de 138 × 58 px, alinhado à direita.
- **Celular (caixa de 124 px, `BAR_BOX`; cálculo):**
  - Linha 1 (44 px): veredito 22 px à esquerda; "Próxima →" de 44 px à direita.
  - Linha 2: apoio 12 px, centrado, 1 linha.
  - Linha 3: frase 12 px, centrada, no máximo 2 linhas.
  - Altura somada com o padding: ~114 px, cabe em 124 px.

### 5. "Fontes" embaixo do quadro (P5)
- **Lugar:** linha de 44 px abaixo da borda do quadro, com 8 px de folga, alinhada à direita. Sai de `ResultBar.tsx:37`.
- **Estilo:** o mesmo de hoje (`Sources.tsx`): ícone de link e "Fontes" em 13 px bold, `ink`, sublinhado ao passar o mouse. Sem fundo.
- **Quando aparece:** a partir do palpite travado (passo 1), nos 3 modos, no acerto e no erro. Antes da resposta, a linha fica no lugar mas invisível (`invisible`), para a tela não pular. A fonte antes da resposta entregaria o tamanho, por isso fica oculta [decisão, ver 9].
- **O que abre:** o balão de hoje, para cima, sobre o quadro (`Sources.tsx`). Esc e clique fora fecham.
- **Custo de altura:** 52 px a menos no quadro (44 + 8). A 1905 × 947 o quadro não muda (cap de 574 px). A 1280 × 800 e 375 × 667 o quadro encolhe (cálculo), e a silhueta cai na mesma conta. Ver a alternativa em 9.

### 6. Placar de cima contando (P2)
- "Pontos" conta do valor antigo ao novo em 900 ms, a partir do passo 3, ease-out, inteiros.
- "Sequência" e vidas mudam no passo 3, sem contagem, como hoje.
- Movimento reduzido: sem contagem; o total aparece de uma vez.
- Clique em "Próxima" antes do fim da contagem: o número vai direto ao total.
- O total não é `aria-live`: o selo já anuncia o resultado.

### 7. Estados e celular
- **Acerto ("Isso!"):** selo lime "+N pontos" por 1,8 s, confete, contagem, "Fontes" visível, barra lime.
- **Quase:** selo sun "+N pontos", sem confete, contagem, barra sun.
- **Erro:** selo blush "−1 vida", sem confete, sem contagem de pontos (não há pontos), vida some no placar no passo 3, barra blush.
- **Erro que zera as vidas:** o mesmo selo; depois, "Ver resultado" (K1 a K7 valem).
- **Celular 390 × 844 e 375 × 667:** selo de 52 px; barra de 3 linhas; "Fontes" na linha de 44 px abaixo do quadro; sem rolagem.

### 8. Critérios para o QA
- **C1.** A barra do resultado não tem "+N", "sequência +1" nem "Fontes", nos 3 modos e nos 3 resultados.
- **C2.** O selo aparece no passo 3 com o texto exato da seção 3, na cor certa, e some em ~2,2 s (1,8 s + 0,3 s de fade).
- **C3.** Confete só no "Isso!". Não aparece no erro, no quase, na tela de fim, nem com movimento reduzido.
- **C4.** A frase da barra está centrada (centro da frase a ±4 px do centro da barra) em 1905, 1280, 390 e 375.
- **C5.** Nada pula: altura do quadro e da barra iguais no palpite e no resultado, medidas antes e depois da resposta.
- **C6.** "Pontos" conta até o total em ~900 ms; "Próxima" durante a contagem vai ao total; leitor de tela não lê o número a cada passo.
- **C7.** "Fontes" abaixo do quadro, fora da barra; invisível antes da resposta; visível a partir do palpite travado; mesma altura nos dois estados; abre o balão; Esc fecha.
- **C8.** Sem rolagem: 1500 × 860 (pedido do dono), 1280 × 800, 390 × 844 e 375 × 667, com o balão de "Fontes" aberto.
- **C9.** Leitor de tela: uma frase por resultado, com o veredito uma vez ("Isso! +50 pontos.").
- **C10.** Empilhar: o rótulo do controle é "QUANTOS EMPILHADOS?" em todas as telas, sem o nome do item.
- **C11.** "Próxima" avança no passo 3, sem ser bloqueado pelo selo nem pelo confete. K1 a K7 continuam valendo.

### 9. Decisões do dono
1. **Quase:** selo "+N pontos" em `sun`, sem confete (proposta).
2. **Erro:** "−1 vida" [suposição]. Alternativa: "Errou: −1 vida".
3. **Fontes antes da resposta:** oculta (proposta, porque a lista mostra o link e pode entregar o tamanho). O dono pediu "sempre"; se ele quiser visível antes, a fonte precisa ser só o nome da obra.
4. **Custo de altura do "Fontes":** linha abaixo do quadro (proposta; custa 52 px de quadro em altura curta). Alternativa: ícone de 44 px na linha das pílulas, à direita, sem custo de altura.
5. **Selo:** some em 1,8 s (proposta). Alternativa: fica até "Próxima".
6. **Rótulo do Empilhar:** "QUANTOS EMPILHADOS?" (proposta). Alternativa: "QUANTAS PEÇAS?".

### 10. Diferenças por arquivo (`src/components/scale/`)

| Arquivo | O que sai | O que muda | O que é novo |
|---|---|---|---|
| `ResultBar.tsx` | "+N" (l.33, l.39–40), "sequência +1" (l.40), `Sources` (l.37) | grade `1fr auto 1fr`; frase centrada (l.35); "Próxima" fica | — |
| `Sources.tsx` | — | nada no conteúdo; quem monta muda de lugar | — |
| `Board.tsx` | — | nova prop `footer` renderizada abaixo do `FRAME` (l.26–37); `FRAME` segue com `max-h-[574px]` | — |
| `ResultMessage.tsx` | — | — | selo do quadro (tom lime, sun ou blush), 1,8 s, `animate-celebrate` |
| `ScaleHud.tsx` (l.11–21) | — | "Pontos" com contagem (900 ms); movimento reduzido sem contagem | hook `useCountUp` (no mesmo arquivo) |
| `ScaleGame.tsx` | — | `STEPS` (l.32–35) ficam; no passo 3, o `setSaid` passa a usar o novo texto; monta `<Confetti shot={…} />` sem `label`, com `shot` contando os acertos | — |
| `CompareGame.tsx` (l.104) | — | `saidEnd` vira "Veredito. +N pontos."; passa `footer` ao `Board` | — |
| `CravarGame.tsx` (l.37) | — | `saidEnd` igual; passa `footer` | — |
| `StackGame.tsx` (l.107–108) | "com o nome do item" no rótulo | rótulo vira "QUANTOS EMPILHADOS?"; `saidEnd` igual; passa `footer` | — |
| `Confetti.tsx` | — | nada (usado sem `label`) | — |
| `lib/scaleTexts.ts` | — | `missLife` (l.44) fica; `verdict` (l.18) fica | textos "+N pontos" e "+1 ponto"; rótulo genérico do Empilhar [suposição] |

Burrinho entrega o desenho. Os textos do veredito e da frase são do Fofinho (G11), e a linha do tempo do passo 3 é a da G7. Não edito código.

### Decisões da UI do resultado (orquestrador, 04/12; o dono pode trocar jogando)
1. Quase: selo no meio, sem confete. 2. Erro: "−1 vida". 3. "Fontes" escondida antes da resposta. 4. "Fontes" numa linha embaixo do quadro, como o dono pediu ("embaixo do quadriculado"), mesmo custando altura do quadro. 5. O selo some sozinho em 1,8 s; clicar em "Próxima" antes faz sumir na hora. 6. Rótulo do Empilhar: "QUANTOS EMPILHADOS?".

### Dev: P1 a P6 e C1 a C11 (04/12)
- P1, P4 e C1: a barra do resultado (`ResultBar`) mostra o veredito e o apoio à esquerda, a frase no centro (até 520 px, 2 linhas) e "Próxima" à direita. Não tem mais pontos, "sequência +1" nem "Fontes". No celular, o veredito e "Próxima" ficam na 1ª linha, e o apoio e a frase, centrados embaixo.
- P2, P3 e C2: `ResultMessage` é o selo no meio do quadro (a 45% da altura). "+N pontos" aparece em lime no acerto e em sun no quase; "−1 vida", em blush no erro. Ele fica 1,8 s e sai em 0,3 s, com a animação nova `seal` (2,1 s).
- C3: o confete (`Confetti`, sem `label`) dispara só no "Isso!" e não aparece com movimento reduzido.
- C6: os pontos do placar contam até o novo total em 900 ms (`countAt`, ease-out). "Próxima" pula para o total, e com movimento reduzido o total aparece de uma vez.
- P5 e C7: "Fontes" fica numa linha de 44 px embaixo do quadro, alinhada à direita. Antes da resposta a linha fica vazia, inclusive no esqueleto, e aparece a partir do palpite travado.
- P6 e C10: o rótulo do Empilhar é "Quantos empilhados?" (em maiúsculas na tela).
- C9: o leitor de tela ouve uma frase só ("Isso! +100 pontos.", "Quase. +50 pontos.", "Errou. −1 vida."). Por isso não ouve mais o tamanho real, a fonte e as vidas que restam. O quadro continua com os tamanhos na descrição dele.
- G7 e K1 a K7 não mudaram. Os momentos da revelação estão em `REVEAL_STEPS` (scaleModes.ts).
- Desvio: a `animate-celebrate` termina invisível e, com movimento reduzido, o selo nem apareceria. Por isso criei a `seal`, e o selo fica parado com movimento reduzido (`motion-reduce:animate-none`).
- Teste "P1 a P6 e C1 a C11" em `check-scale-modes.mjs`. `tsc` e `npm test` passam. Não conferido no navegador: C4, C5, C8, C11 e as medidas ficam com o QA.

## QA: reteste L1, L2, L3 e L5 (04/12)

**Aprovada pelo QA em 04/12/2026 (L1, L2, L3 e L5; L4 fora).** Cópia em outra porta, build de produção, 3 modos, 1500×860, 390×844 e 375×667. `tsc`, `npm test` e `npm run build` passam; console limpo.

- L1 ✓ silhueta do palpite com contorno de 1,7 px e tracejado "4 2,7" nos 3 modos; legível no celular também em silhueta pequena (22 a 59 px de altura).
- L2 ✓ "Seu palpite" (Cravar) e "Sua escolha" (Qual é maior?) com maiúscula. Observação, não barra: na barra do resultado, o complemento do veredito ("Errou bem longe do real", "Isso! na mosca") e "sequência +1" começam com minúscula; essa barra muda com P1 a P4.
- L3 ✓ em 260 rodadas do Cravar, Levi, Saitama, Luffy, Gojo e Vegeta nunca foram alvo (Luffy, Gojo e Levi apareceram como referência). Os 5 aparecem no Qual é maior? e no Empilhar. No código, só eles têm de 1,4 a 2,2 m.
- L5 ✓ sem recorde: "RECORDE" e 0 (celular: troféu e 0); leitor: "Recorde de sequência: 0." Com recorde: "faltam 2 para bater" e, depois, "recorde!".
- Regressão ✓ K1 a K7 em 1500 e 375 e partida inteira nos 3 modos a 390 (47 de 47).
- Não testado: aparelho real, Safari e Firefox, leitor de tela falando.
- Prints: `Shared\aknewme-prints\tamanho-ajustes\l-*`.
- L6 (orquestrador, 04/12). **Maiúscula no começo de todo texto visível do modo:** o apoio embaixo do veredito ("Na mosca", "Bem longe do real", "Era o outro lado", "Longe de 15") e qualquer outra etiqueta ou linha que comece com minúscula. Exceções: unidades e números ("m", "× 10"). O leitor de tela não muda de sentido.

### Dev: L6 (04/12)
- Agora começam com maiúscula: o apoio do resultado nos 3 modos ("Na mosca", "Bem longe do real", "Era o outro lado", "Faltaram 3", "Longe de 15"), a faixa do recorde ("Faltam 3 para bater", "Recorde!"), "Referência do projeto" nas fontes e a linha da ficha quando ela começa pela medida. O leitor de tela continua ouvindo "faltam 3" no meio da frase.
- Ficaram com minúscula: os pedaços que entram no meio de uma frase ou depois de "·" (medida, "anime", "vida real", "é maior", as vezes do tamanho) e a marca "iPhone".
- Teste "L6" em `check-scale-modes.mjs`: confere a primeira letra dos rótulos, de todos os apoios e frases nos 3 modos, da faixa do recorde, do selo, das perguntas, das fichas e dos nomes. `tsc` e `npm test` passam. Não conferido no navegador.

## QA: novo resultado (04/12)

**Reprovada pelo QA em 04/12/2026, por 2 falhas pequenas (C4 e selo no celular).** O resto passou. Testei numa cópia em outra porta, com build de produção, nos 3 modos, em 1500×860, 1280×720, 390×844 e 375×667, no acerto, no quase e no erro, e também com movimento reduzido. `tsc`, `npm test` e `npm run build` passam. Console limpo.

### Falhas
- **C4: frase 5 px fora do centro no computador.**
  - Passos: responda qualquer rodada a 1500 ou a 1280 e meça o centro da frase e o centro da barra.
  - Esperado: até 4 px de diferença.
  - Visto: 5 px à direita, em todos os modos e resultados.
  - Causa provável: a barra tem 24 px de padding à esquerda e 14 px à direita. A grade é simétrica (275 / 437 / 275).
  - No celular passa.
- **Selo cobre etiqueta no celular.**
  - Passos: a 375 ou a 390, jogue 15 rodadas por modo e veja o selo 1,5 s depois de responder.
  - Esperado: o selo não cobre nome, pílula nem valor.
  - Visto:
    - Qual é maior? a 375: cobre "Sua escolha" em 1 de 15 rodadas.
    - Empilhar: cobre a etiqueta "N empilhados" em 1 de 15 rodadas, a 375 e a 390.
  - No computador, 0 de 45 por tamanho.
  - Prints: `p-375-selo-cobre-*` e `p-390-selo-cobre-*`.

### Passou
- **Prioridade 1 (selo e contagem), a 1500, quadro a quadro:**
  - O selo aparece aos 1,11 s, já com o resultado.
  - Fica com opacidade 1 de ~1,15 s a ~2,95 s, apaga e sai da tela aos ~3,2 s (2,1 s de vida).
  - Fica legível com o confete. Observação: alguns papéis do confete passam por cima do selo, mas não atrapalham a leitura.
  - "Próxima" aos 1,35 s tira o selo na hora e leva o placar ao total.
  - O placar conta de 0 ao total entre 1,12 s e ~1,86 s (ease-out).
  - Gravação: `p-1500-selo-acerto.gif` e `p-1500-selo-acerto-0500ms` a `-3400ms`.
- **C1:** a barra não tem "+N", "sequência" nem "Fontes".
- **C2:** texto, cor e tamanho do selo certos:
  - Textos: "+N pontos" e "−1 vida".
  - Cores: lime no acerto, sun no quase e blush no erro.
  - Tamanhos: 64 px, texto 40, padding 28 no computador; 52 px, texto 28, padding 20 no celular.
- **C3:** confete só no "Isso!". Não aparece com movimento reduzido, no erro, no quase nem no fim.
- **C5:** o quadro e a barra não pulam.
- **C6:** o placar conta até o total. Com movimento reduzido, o total aparece de uma vez.
- **C7:** "Fontes":
  - Some antes da resposta e aparece ao travar o palpite.
  - Fica fora da barra, 8 px abaixo do quadro.
  - Abre o balão dentro da tela. Esc fecha.
- **C8:** sem rolagem nas 4 telas, também com o balão aberto.
- **C9:** o leitor de tela recebe uma frase só ("Isso! +100 pontos.", "Quase. +76 pontos.", "Errou. −1 vida."). Não ouvi um leitor de tela falando.
- **C10:** "QUANTOS EMPILHADOS?".
- **C11:** "Próxima" funciona durante o selo e o confete.
- **L6:** nenhum texto visível começa com minúscula. A exceção são as unidades da régua ("m").
- **Último erro:** mostra "−1 vida" e depois "Ver resultado", que abre o fim sem confete.
- **Movimento reduzido:** o selo fica parado por 2,1 s, sem confete. O resultado sai na hora, como antes.
- **G7:** o resultado aparece em 1,10 a 1,12 s, com foco em "Próxima".
- **Regressão:**
  - K1 a K7 a 1500 e 375. O que meu teste marcou como falha eram erros do próprio teste:
    - Enter com foco no body e Space segurado: já vistos antes.
    - Empilhar com "Enter segurado" e "duplo de 60 ms": refeitos à mão, 0 de 6 a 375 e 0 de 6 a 1500 com movimento reduzido.
  - Partida inteira: 47 de 47 a 1280. A 390, 46 de 47, e a 1 que falhou é o mesmo erro do teste.
  - L1 a L5: "Faltam 2 para bater" e "Recorde!" agora começam com maiúscula.

### Não testado
- Aparelho real.
- Safari e Firefox.
- Um leitor de tela falando de verdade.
- 1905×947 e 1280×800 (fiz 1280×720).

### Prints
- Pasta: `Shared\aknewme-prints\tamanho-ajustes\p-*`.
- Selo de acerto: `p-1500-selo-acerto*` e `p-390-selo-maior-acerto`.
- Selo de quase: `p-1500-selo-cravar-quase` e `p-1500-selo-empilhar-quase`.
- Selo de erro: `p-1500-selo-cravar-erro` e `p-1500-selo-empilhar-erro`.
## Consertos depois do QA do novo resultado (orquestrador, 04/12)
- Q1. **Frase centralizada de verdade (C4):** a 1500 e 1280 a frase está 5 px à direita do centro da barra (padding 24 px à esquerda e 14 px à direita). O centro da frase fica a até 2 px do centro da barra em todos os tamanhos.
- Q2. **Selo não cobre etiqueta no celular:** a 375 e 390, o selo às vezes cobre "Sua escolha" (Qual é maior?) e "N empilhados" (Empilhar). O selo nunca encosta em nome, pílula, valor ou etiqueta: escolha a posição livre (por exemplo, acima da etiqueta mais alta ou no meio entre as colunas, medindo a caixa das etiquetas) ou suba as etiquetas para cima dele durante o selo. Vale nos 3 modos e nos 4 tamanhos testados.

### Dev: Q1 e Q2 (04/12)
- Q1: no computador, a barra do resultado tem o mesmo padding dos dois lados (`lg:px-5`, antes 24 à esquerda e 14 à direita). Com a grade `1fr auto 1fr` simétrica, o centro da frase fica no centro da barra. Por isso o veredito andou 4 px para a esquerda e "Próxima", 6 px para a esquerda.
- Q2: o selo continua centrado na horizontal, mas agora mede as etiquetas ("Seu palpite", "Sua escolha", "N empilhados") e as fichas do Qual é maior?, marcadas com `data-seal-avoid`. Quando alguma delas fica embaixo dele, ele vai para o lugar livre mais perto dos 45%, com 8 px de folga (`sealTop`, scaleModes.ts). A medida se repete a cada quadro nos primeiros 0,45 s, enquanto as silhuetas terminam de crescer; nesse tempo o selo pode andar alguns px. Sem lugar livre no quadro, ele fica nos 45%.
- Teste "Q1 e Q2" em `check-scale-modes.mjs`. `tsc` e `npm test` passam. Não conferido no navegador.

## QA: reteste Q1 e Q2 (04/12)

**Aprovada pelo QA em 04/12/2026 (Q1 e Q2).** Testei numa cópia em outra porta, com build de produção. `tsc`, `npm test` e `npm run build` passam. Console limpo.

- **Q1 ✓** O centro da frase fica a 0 px do centro da barra em 1500×860, 1280×720, 390×844 e 375×667, nos 3 modos.
- **Q2 ✓** A 375 e a 390, medindo ~1,6 s depois de responder:
  - O selo não cobriu nome, pílula, valor, ficha, "Sua escolha" nem "N empilhados" em nenhuma rodada.
  - Total de 15 a 20 rodadas por modo e tela, também com movimento reduzido.
  - No Empilhar, forcei pilhas de 30% a 75% da altura do alvo. O selo saiu dos 45% quando precisou (entre 23% e 67% da altura do quadro).
  - O selo ficou sempre inteiro dentro do quadro.
- **Movimento do selo:**
  - Com animação normal, ele anda no máximo 1 px e só nos primeiros 0,45 s. Não se nota.
  - Com movimento reduzido, no primeiro quadro visível (~17 ms) ele pode aparecer 30 a 50 px fora do lugar e logo se ajeita. A gravação de tela não mostrou isso. Observação, não falha.
- **Regressão ✓**
  - Selo e placar como no teste anterior: aparece aos 1,11 s, some aos ~3,2 s, o placar conta até o total e "Próxima" tira o selo na hora.
  - G7 (1,11 a 1,13 s, foco em "Próxima") e último erro ("−1 vida", depois "Ver resultado").
  - Movimento reduzido: o selo fica parado e não há confete.
  - K1 a K7 a 375: só deram os falsos alarmes já conhecidos do teste. Refiz o Empilhar com Enter segurado e duplo de 60 ms: 0 de 6.
- **Não testado:** aparelho real, Safari e Firefox, leitor de tela falando, K1 a K7 a 1500 e partida inteira por modo neste reteste.
- **Prints:** `Shared\aknewme-prints\tamanho-ajustes\q-*`.

## Ajustes do dono depois de jogar (04/12, noite; valem sobre tudo acima)
Pedido do dono: "Você tirou a barra lateral roxa que tinha no cravar? Acho que não precisava ter tirado. [...] tire esse detalhe roxo que tem no título. Nenhum outro site tem esse detalhe desse roxo [...] deixa todos com o nome dinâmico [...] Ali na barra da esquerda, no qual é maior, coloca mais coisas. Acho que coloca toda essa régua que tinha na barra da esquerda, a roxa da esquerda."

- S1. **Título sem o destaque roxo**, nos 3 modos: a palavra-chave ("Barba Branca", "maior", "Pikachus") fica na mesma cor `ink` do resto. Nenhuma parte do título em `grape` (`RoundTitle.tsx`). Vale também para o nome curto do celular.
- S2. **Título com os nomes da rodada nos 3 modos.**
  - Cravar e Empilhar já são assim ("Qual é o tamanho do Barba Branca?", "Quantos Pikachus empilhados dão um Kyogre?"). Ficam como estão.
  - Qual é maior? passa a dizer os dois nomes, com artigo certo e sem parêntese: "Qual é maior, o Gamabunta ou a Estátua da Liberdade?". A ordem é a mesma das colunas (esquerda, depois direita).
  - No celular, com os nomes curtos (`SHORT`), pela mesma regra de caber em 2 linhas que já existe.
  - Fora da rodada (carregando, fim), segue o `MODE_TITLE` de hoje.
  - [decisão do orquestrador: o texto exato; o dono troca jogando]
- S3. **Cravar volta a ter a faixa roxa da esquerda** (desfaz o G1), igual à do Qual é maior? e do Empilhar: `grape`, 83 px no computador e 36 px no celular, com o recorde embaixo (L5).
  - Na revelação: a régua com números e as linhas tracejadas atravessando o quadro, como no Qual é maior? depois da resposta.
  - Antes da resposta: as marcas da régua **sem números** (S4). Números antes entregariam o tamanho da referência, e o G2 continua valendo.
- S4. **Faixa do Qual é maior? com a régua também antes da resposta**, e o mesmo no Cravar (S3).
  - Antes de responder: as marcas da régua na faixa e as linhas tracejadas atravessando o quadro, no mesmo passo de hoje, **sem os números**, porque as silhuetas estão no mesmo tamanho e números enganariam ou entregariam a resposta.
  - Depois de responder: os números aparecem, com a régua na escala real, como hoje.
  - A troca não pode pular: a faixa tem a mesma largura e o recorde fica no mesmo lugar antes e depois.
  - O leitor de tela não ouve as marcas sem número.
  - Empilhar: fica como está.
  - [decisão do orquestrador: números só depois da resposta; o dono troca jogando]
- S5. **Nada pula e nada rola:**
  (ver W5 abaixo: o S2 foi cancelado)

### Cravar sem barra de arrastar (dono, 07/12; vale sobre tudo)
Pedido: "no jogo de cravar pode tirar o limite de metros [...] tira o progress bar em baixo deixe so ele poder aumentar e diminuir e tira o m do lado do seu palpite". Sem QA nem prints (como os W), o dono confere jogando.
- X1. **Sai a barra de arrastar (slider) do controle do Cravar.** Ficam o número, "−", "+" e "Confirmar". O espaço da barra não fica vazio: o número e os botões se ajustam na mesma barra, sem mudar a altura dela (nada pula).
- X2. **Sem limite de metros:** o palpite sobe sem teto. Embaixo, nunca chega a 0 (mínimo de 0,01 m). "−" e "+" seguem mudando 10% por clique. Segurar o botão repete e vai acelerando (decisão do orquestrador, para chegar a números grandes sem dezenas de cliques). Setas do teclado continuam funcionando no controle, e o leitor de tela continua ouvindo o valor.
- X3. **Sem o "m"** ao lado do número do palpite: no controle ("Seu palpite 1,58") e na etiqueta em cima da silhueta. A unidade fica só para o leitor de tela ("1,58 metros"). No resultado, os tamanhos reais seguem com "m".
- O desenho do palpite acompanha qualquer valor (se ficar maior que o quadro, a escala se ajusta como já faz com o maior item).
- X4. (dono, 07/12: "Seu palpite 14,8 tire o valor, não era só para tirar o metros") A **etiqueta em cima da silhueta** fica só "Seu palpite", sem número. O número continua só no controle de baixo. O leitor de tela continua ouvindo o valor pelo controle.
  - Dev: X4 (07/12). A etiqueta em cima da silhueta mostra só "Seu palpite", sem o número (`CravarGame.tsx`). O número fica só no controle de baixo (`GuessSpin`), e o leitor de tela continua ouvindo o valor por ele. Coberto no teste do `check-scale-modes`. O `tsc` e o `npm test` passam. Não conferido no navegador.
Sem QA nem prints nestes ajustes (decisão do dono): Dev, depois o dono confere jogando.
- W1. **Botões do Qual é maior? no tamanho normal de botão do site** (o mesmo do "Confirmar": 48 px no computador, 44 no celular, texto do tamanho dos outros botões). Hoje são 63 px com texto 22 px.
- W2. **Ficha de cima de cada lado no Qual é maior?:** só o tipo ("Bicho", "Criatura", "Monumento"), em uma linha. Saem a obra/"Vida real" e a medida ("altura máxima"), porque hoje fica confuso ("Girafa (máximo)" + "altura máxima"). Alinhamento: a distância da ficha ao topo do quadro é igual à distância dos botões à borda de baixo do quadro. As duas fichas na mesma altura.
- W3. **Sai o "faltam N para bater"** da faixa da esquerda (o dono já tinha pedido no L5).
- W4. **Recorde sai da faixa da esquerda e vai para baixo do quadro**, nos 3 modos. Na linha embaixo do quadro:
  - À esquerda: o recorde e os quadradinhos das rodadas desta partida, na ordem: verde (lime) acerto, amarelo (sun) quase, vermelho (blush) erro, as mesmas cores dos quadradinhos da tela de fim. Cresce a cada rodada. Leitor de tela: "Rodadas: acerto, erro, …".
  - À direita: "Fontes" (como hoje; continua só depois de responder).
  - A faixa da esquerda fica só com a régua (S3/S4).
  - A linha tem a mesma altura antes e depois de responder (nada pula), e no celular não cria rolagem.
- W5. **Título em uma linha só, sem quebrar.** O S2 está **cancelado**: o Qual é maior? continua "Qual dos dois é maior?" (pergunta curta). Nos 3 modos, o título nunca quebra linha: se não couber, a letra diminui e depois usa o nome curto (a regra de hoje passa de "caber em 2 linhas" para "caber em 1 linha"), em 1500, 1280, 390 e 375. S1 (sem roxo) continua. com a faixa de volta no Cravar, as silhuetas, as pílulas e o selo continuam inteiros no quadro (Q2), sem rolagem a 1500×860, 1280×720, 390×844 e 375×667. Atualizar os testes `check-scale*` que conferem o G1 (Cravar sem faixa).
### Dev: X1 a X3 (07/12)
- **X1:** a barra de arrastar saiu do controle do Cravar (`ScaleSlider.tsx` foi apagado). Na barra ficam o número, "−", "+" e "Confirmar". Os botões − e + estão no lugar da barra, com a mesma altura de 44 px: centralizados no celular e logo depois do número no computador.
- **X2:**
  - O palpite agora fica em metros, sem teto, e nunca abaixo de 0,01 m (`stepGuess` e `GUESS_MIN` em `scale.ts`). Cada toque em − ou + muda 10%.
  - Segurar o botão repete: o primeiro passo vem na hora, a repetição começa depois de 400 ms, a cada 160 ms, e vai acelerando até 35 ms (`ScaleStepper` com `hold`, só no Cravar; o Empilhar não mudou).
  - O começo da rodada continua sorteado entre 1/3 e 3× da referência.
- **Teclado e leitor de tela:**
  - O número virou um `spinbutton` com foco (`GuessSpin.tsx`). As setas dão 1 passo; Shift com as setas, ou Page Up/Down, dão 10; + e − dão 1. Enter e Espaço não confirmam.
  - O leitor de tela ouve "1,58 metros", e o texto de ajuda fala dos 10% e do Shift.
- **X3:** o número aparece sem "m" (`guessNumber`) no controle e na etiqueta "Seu palpite". O resultado e os textos continuam com "m".
- O desenho acompanha qualquer valor: a escala do quadro já se ajusta ao maior item, e o tamanho mínimo do desenho (`MIN_PX`) mantém um palpite pequeno visível.
- O estilo `slider-lg` do `globals.css` ficou sem uso. Não apaguei.
- Testes: os de X2 e X3 entraram em `check-scale.mjs`. O `tsc` passa.
- O `npm test` falha por outro motivo, no `check-live`: hoje é o #212, o corte provisório do catálogo (`CATALOG_V3_FROM`), e o código no ar ainda não tem o catálogo novo. O corte precisa ir para um dia que ainda não começou. Os demais testes passam, inclusive `check-scale` (27) e `check-scale-modes` (37).
- Não conferido no navegador (sem QA nem prints, por decisão do dono).

### Dev: S1 a S5 e W1 a W5 (04/12, noite)
- **S1:** o título não tem mais a parte em `grape` (`RoundTitle.tsx`); fica todo em `ink`, também com o nome curto.
- **S2:** fiz e desfiz, porque foi cancelado no W5. O Qual é maior? continua com "Qual dos dois é maior?" (`questionOf`), e o teste voltou ao texto antigo.
- **S3:** a faixa `grape` do Cravar voltou (sem `strip={false}`), e o esqueleto agora sempre tem a faixa. Pelo W4, a faixa só tem a régua: o recorde foi para baixo do quadro.
- **S4:**
  - `Ruler` ganhou `numbers`. Sem número, a marca e a linha tracejada ficam; o número só fica transparente, então ocupa o mesmo espaço e nada pula quando aparece.
  - No Qual é maior?, a régua aparece desde o palpite, já na escala real, e os números entram quando a pessoa responde (passo 2).
  - No Cravar, a régua segue a câmera, e os números entram na revelação.
  - O Empilhar não mudou.
- **W1:** os botões do Qual é maior? têm agora o tamanho do "Confirmar": 44 px no celular, 48 no computador, texto de 16 px em negrito, no lugar de 63 px com 22 px.
- **W2:** a ficha mostra só o tipo (`kindOf`, "Criatura", "Bicho"), numa linha e sem quebra. Ela fica a `BAR_GAP` do topo: 48 px no celular e 28 no computador, a mesma distância dos botões até a borda de baixo, calculada pelos tamanhos da barra. O espaço reservado em cima das silhuetas (`FACTS_H`) passou a 78/67 px. O leitor de tela continua ouvindo a obra e a medida.
- **W3:** saiu o "faltam N para bater" (`toBeat`). Fica só "Recorde!" quando a pessoa bate o recorde.
- **W4:**
  - Componente novo `RecordLine.tsx`, na linha embaixo do quadro nos 3 modos.
  - À esquerda, "RECORDE" e o número, seguidos dos quadradinhos desta partida, nas cores da tela de fim (`TILE_BG`, agora exportado de `ScaleEnd`). O leitor de tela ouve "Rodadas: acerto, erro, …".
  - À direita fica "Fontes", que só aparece depois de responder.
  - A linha tem 44 px fixos, antes e depois de responder. Quando os quadradinhos não cabem, os mais antigos somem pela esquerda.
  - `RecordBand.tsx` foi apagado.
  - O quadradinho da rodada nova entra junto com o resultado (passo 3), como o recorde.
- **W5:**
  - O título fica numa linha só (`whitespace-nowrap`): o componente mede a largura e diminui a letra na medida certa.
  - Se, com os nomes inteiros, a letra ficaria abaixo de 0,78, entram os nomes curtos. O menor tamanho é 0,45, cerca de 10 px no celular.
  - Pela estimativa do teste, a pergunta mais longa com nomes curtos tem 64 letras, e cabem ~65 a 375 px. Isso é justo demais e a letra fica pequena.
  - [o dono confere jogando; se ficar pequeno demais, é preciso encurtar os nomes curtos mais longos.]
- **S5:** atualizei o `check-scale`, onde o S2 foi desfeito, e o `check-scale-modes`: o teste do título agora exige 1 linha, e há um teste novo dos S1/S3/S4/W1–W5, com 37 testes no total. Os testes não conferiam o G1 diretamente. Nada pula nem rola nos 4 tamanhos de tela: não conferi no navegador (sem QA nem prints, por decisão do dono).
- `tsc` e `npm test` passam.

## Arrastar e redimensionar o palpite (Burrinho, 07/12)
Pedido do dono (07/12): "no modo de cravar e empilhar dar para o usuário poder criar e arrastar o palpite dele onde ele quiser e poder aumentar o tamanho dele pelo mouse".
Leitura usada: o palpite já aparece pronto ao abrir a rodada (Cravar: a silhueta no tamanho do chute; Empilhar: a pilha), e o jogador o posiciona e muda o tamanho. Outra leitura, "clicar no quadro e criar um palpite novo", fica como P0 para o dono.
Hoje: o palpite fica fixo no centro da metade direita (`plot.centers[1]`) e muda só por − e +, e pelo teclado (X1–X2).

### Y1. O que se arrasta
- **Cravar:** a silhueta do palpite (lavanda tracejada). Ela é a silhueta do próprio alvo no tamanho do chute. A referência (grape, à esquerda) não se arrasta.
- **Empilhar:** a pilha do palpite (lime). O alvo (grape, à esquerda) não se arrasta.
- Começa onde está hoje: centro da metade direita. Toda rodada nova começa aí.

### Y2. Mover (só na horizontal, no chão)
- Arrasta-se o corpo do desenho para a esquerda ou a direita, dentro da área acima do chão. O palpite não sobe nem desce (P1): a comparação de altura é feita pela base, no chão e na régua.
- O palpite segue o ponteiro com o ponto em que foi pego, sem pular para o centro.
- Limite: o centro fica entre `m` e `largura da área − m`. `m` é a metade da maior entre a largura do desenho e a da etiqueta ("Seu palpite" ou "× n") [a medir no Dev]. A faixa da régua fica de fora, porque a área já começa depois dela.
- Pode passar por cima da referência e não empurra nada (P7).
- Sem atraso: o palpite segue o ponteiro no mesmo quadro, sem a animação de 150 ms (`LIVE_MS`).

### Y3. Mudar o tamanho no Cravar (alça no topo)
- **Alça:** círculo de 28 px centrado na borda de cima do palpite (metade dentro, metade fora). Ícone de duas setas verticais, fundo `paper`, borda `ink` de 2 px. Com o ponteiro em cima: borda `grape`. Arrastando: fundo `ink`, ícone `paper`.
- **Área de toque da alça:** 44 × 44 px no celular e no computador, mesmo que o círculo seja menor.
- Arrastar para cima aumenta, para baixo diminui. A cada 12 px de arrasto o palpite muda 10%, o mesmo passo do − e do + (P5): `m = m0 × 1,1^(−dy/12)`, com `m0` no começo do arrasto e `dy` em px (positivo para baixo).
- Sem teto (X2). Mínimo 0,01 m (`GUESS_MIN`).
- O número de baixo ("1,58", sem "m") muda a cada passo, junto com o desenho. Um estado só (o palpite em metros) alimenta desenho, número e etiqueta.
- Um toque na alça sem mexer não muda nada.

### Y4. Empilhar: a alça muda a quantidade
- Alça no topo da pilha, igual à do Y3. Arrastar para cima põe peças; para baixo, tira.
- Cada 14 px de arrasto = 1 peça, contado desde o começo do arrasto: `n = clamp(n0 + round(−dy/14), 1, 30)`. O passo é fixo em px, para não mudar quando a escala da pilha muda.
- Na borda (1 ou 30), o arrasto para de contar: não passa do limite e não "volta" ao soltar.
- O desenho segue a escala de hoje (`stackFit`). O número `n` e a etiqueta "× n" acompanham o topo.
- Os atalhos 5/10/15/20 e os botões − e + ficam como estão.
- O teto de 30 é regra do jogo (`MAX_COPIES`); se o dono quiser tirá-lo, é P4.

### Y5. Revelação
- O palpite **não volta**: fica onde o jogador deixou, em posição e tamanho (P2). Ele é a jogada dele.
- **Cravar:** o alvo real (sólido, lime) aparece na posição x do palpite. O contorno do palpite (`outline`) fica por cima dele, como hoje. Só a posição muda.
- **Empilhar:** o alvo (grape) fica à esquerda, onde está. A pilha fica onde o jogador a deixou. A linha tracejada do topo do alvo vai da referência até a pilha (`right` vira o x dela).
- A pílula do palpite (rótulo embaixo do quadro) acompanha o x dele (Y8).
- Depois de confirmar: não arrasta, a alça some, e o número e o desenho ficam como estão.

### Y6. Limites: quadro, barra e faixa
- **Não sai do quadro na horizontal:** pela regra do Y2.
- **Não sai do quadro na vertical:** a escala garante. A maior silhueta sempre cabe na vaga (`slot`: 64% da altura no computador; no celular, a altura menos a faixa de cima, ver Y8). O topo nunca passa da borda de cima.
- **Não cobre a barra:** o chão é a borda de baixo da área. A barra e as pílulas ficam fora dela.
- **Não cobre a faixa da régua:** a área começa à direita dela.
- Se o palpite crescer muito, a referência encolhe junto, como hoje com − e + (escala única) (P8).

### Y7. Celular (375 × 667 e 390 × 844; cálculo, a medir)
- **Toque:** a silhueta e a alça têm `touch-action: none`, para a página não rolar nem dar zoom ao arrastar. O resto da página segue sem rolagem.
- **Alvos:** alça de 44 × 44 px. A área do palpite tem no mínimo 44 px de largura, do chão até o topo, mesmo quando o desenho é um traço de 6 px (`MIN_PX`).
- **Sem hover:** a alça fica visível o tempo todo, no celular e no computador.
- **Nada pula:** o arrasto só muda desenho e número dentro da área, que é absoluta. Faixa, quadro, barra e pílulas têm a mesma altura antes e depois.

### Y8. Alça, etiquetas e cota (cálculo)
- **Etiqueta "Seu palpite" (Cravar):** fica 20 px acima do topo do palpite (a alça ocupa 14 px acima dele, e 6 px de folga). Hoje são 10 px (16 px quando é comprimento).
- **Cota de largura (`WidthMark`, comprimento):** sobe de 4 px para 22 px acima do topo, para não cobrir a alça. A etiqueta, então, sobe para 36 px.
- **"× n" (Empilhar):** sobe de topo + 8 px para topo + 20 px.
- **Cravar no celular:** a vaga do palpite desce de `h − 44` para `h − 80`, para a etiqueta e a alça caberem acima do desenho maior. Cálculo; o QA mede a 375 × 667. A mudança fica só no Cravar, para não mexer no Qual é maior?.
- **Empilhar:** `TAG_ROOM` sobe de 40 para 48 px, porque a etiqueta agora fica 12 px mais alta.
- **Pílula:** segue o x, com a largura máxima de hoje (`plot.w × 0,39` no computador, `0,48` no celular).

### Y9. Teclado e leitor de tela
- O controle (spinbutton) segue como hoje: setas, Shift ou Page Up/Down, + e −. Nada novo no teclado.
- **A posição não tem atalho de teclado:** ela não muda o palpite nem a pontuação, então o jogo inteiro segue jogável só com o teclado.
- A alça e a área do palpite são `aria-hidden` e `tabIndex` −1. Não recebem foco.
- O arrasto não tira o foco do controle (o `pointerdown` na alça não muda o foco).
- O leitor de tela segue ouvindo "1,58 metros" pelo controle. Nada do arrasto é anunciado.

### Y10. Sincronia e movimento
- Um estado só alimenta desenho, número de baixo e pílula, no mesmo render.
- Durante o arrasto, nada anima com atraso (`LIVE_MS` = 0 no palpite e na pilha, `useLogAnim`). Número e desenho mudam no mesmo quadro.
- Quando a escala reajusta (`CAMERA_MS`, 400 ms, como hoje), a régua e o desenho andam juntos.
- Ao soltar, o que sobra segue as animações de hoje. Com movimento reduzido, tudo é direto.

### Y11. Estados
- **Carregando:** sem palpite, sem alça (o esqueleto).
- **Pronto:** alça visível e arrastável; o número mostra o valor de partida.
- **Arrastando:** alça em `ink`; número e desenho mudam ao vivo.
- **Confirmado (revelação):** travado. Sem alça, sem arrasto. Desenho e número ficam como estão.
- **Palpite pequeno (traço de 6 px):** a área de 44 px continua valendo.
- **Palpite grande (escala reajustada):** a alça e a etiqueta ficam dentro da área.
- **Fim de partida e erro:** sem quadro, sem arrasto.

### Y12. Critérios para o QA
- **Y-C1** (Cravar, 1905 × 947): arrasta o palpite para a esquerda; a silhueta segue o ponteiro, o número muda, e ao soltar ele fica lá.
- **Y-C2:** o centro do palpite nunca sai de `[m, área − m]`. Nada cobre a barra nem a faixa.
- **Y-C3:** arrastar 12 px para cima sobe o palpite cerca de 10% (± 1 px de erro). Para baixo, desce.
- **Y-C4:** sem teto. Passa de 100 m com a referência de 1 m, sem parar. Não vai abaixo de 0,01 m.
- **Y-C5** (Empilhar): cada 14 px muda 1 peça; para em 1 e em 30; a pilha e o `n` batem em cada passo.
- **Y-C6:** na revelação, o palpite não volta. No Cravar, o alvo real aparece na posição dele. No Empilhar, o alvo fica à esquerda.
- **Y-C7:** depois de confirmar, arrastar, alça e teclado não mudam nada.
- **Y-C8:** o arrasto não mostra nenhum número da referência nem do alvo antes da confirmação (G2).
- **Y-C9:** − , + e setas funcionam com ou sem arrasto. Nenhum foco vai para a alça.
- **Y-C10** (celular, 375 × 667 e 390 × 844): o arrasto não rola nem dá zoom; alça e área ≥ 44 px; o layout é igual antes e depois.
- **Y-C11:** o arrasto não conta como resposta e não trava nem libera o "Confirmar" (`pressedAt` na `ScaleGame`).
- **Y-C12:** o Qual é maior? não muda.
- **Y-C13:** o leitor de tela não lê a alça; o controle lê "1,58 metros".

### Y13. Decisões e pendências (o dono confirma)
- **P0:** "criar o palpite". Lemos como "o palpite aparece e o jogador o posiciona". Se for "clicar no quadro para criar um palpite novo", muda o fluxo.
- **P1:** o palpite só anda na horizontal, no chão. Recomendado. Subir quebra a comparação de altura.
- **P2:** na revelação, o palpite fica onde foi deixado. Recomendado.
- **P3:** "perto do alvo" no Cravar. Antes da revelação, o alvo é o próprio palpite, então só dá para aproximá-lo da referência.
- **P4:** o Empilhar mantém o teto de 30 peças (regra do jogo), ou ele sai como no Cravar?
- **P5:** os passos são 12 px por 10% (Cravar) e 14 px por peça (Empilhar). [suposição; ajustar jogando]
- **P6:** a alça é o único sinal de que dá para arrastar. Quer um texto "Arraste" no quadro? [suposição: sem texto, para não gastar altura]
- **P7:** o palpite pode passar por cima da referência. Recomendado.
- **P8:** quando o palpite cresce, a referência encolhe junto (escala única, como hoje). [suposição: o dono aceita]

### Y14. Diferenças por arquivo (`src/components/scale/`)
| Arquivo | O que muda |
|---|---|
| `boardKit.ts` | Hook novo para o arrasto: captura o ponteiro, `touch-action: none`, devolve o `dx`/`dy` desde o começo. Constantes: `GRAB_PX = 28`, `HIT_PX = 44`, `DRAG_PX_CRAVAR = 12`, `DRAG_PX_PIECE = 14`, `GRAB_ROOM = 36` (Y8). |
| `GrabHandle.tsx` (novo) | A alça: 28 px visível, área de 44 px, ícone de setas, `aria-hidden`, `tabIndex` −1, `cursor-ns-resize`. |
| `CravarGame.tsx` | Estado `x` (começa em `plot.centers[1]`). Os `right` das linhas 128–140 (`At`, `WidthMark`, reveal e `Tag`) viram `x`. Arrasto no corpo e na alça (`dragGuess`). `Tag` em `guessed.height + 20` (l.137), `WidthMark` em 22 px quando `isWide`. Vaga `h − 36` no celular (`to`, `fitScale`). Revelação: o alvo usa `x`. `LIVE_MS` = 0 durante o arrasto (l.49). |
| `StackGame.tsx` | Estado `x`. `At x={right}` (l.153), a linha tracejada (l.156) e a `Tag` (l.157) usam `x`. `above` (l.49) em `pile.h × px + 20`. Alça no topo da pilha, com `dragCopies`. `LIVE_MS` = 0 durante o arrasto (l.44). Pílulas (l.85–87) seguem `x`. |
| `LabelPill.tsx` | Prop `x?`, com `plot.centers[side]` como padrão, em `style.left` (l.34). |
| `scale.ts` | Função nova `dragGuess(m0, dy)` = `max(GUESS_MIN, m0 × 1,1^(−dy/12))`, ao lado de `stepGuess` (l.193). |
| `scaleModes.ts` | Função nova `dragCopies(n0, dy)`, com 1 a 30 (`MAX_COPIES`). `TAG_ROOM` de 40 para 48 (l.153). |
| `Board.tsx` | Sem mudança obrigatória. O `plotRef` já dá o limite da área. |
| `GuessSpin.tsx` | Sem mudança. O número segue o estado; o teclado é igual. |
| `ScaleStepper.tsx`, `Silhouette.tsx`, `Ruler.tsx`, `ScaleHud.tsx` | Sem mudança. |
| `ScaleGame.tsx` | Sem mudança. O arrasto não conta como resposta: `pressedAt` (l.162) só afeta o bloqueio de 400 ms, e o Y-C11 confere isso. |
| `CompareGame.tsx` | Fora do pedido. Sem mudança. |
| Testes (`check-scale.mjs`, `check-scale-modes`) | Novos: limites de `x`, `dragGuess` (mínimo e proporção 10% por 12 px), `dragCopies` (1 e 30) e a regra de que o arrasto não muda a resposta. |

### Estado
- Seção escrita, sem código e sem medida no navegador. Os números de celular (Y7 e Y8) são cálculo e o QA mede a 375 × 667 e 390 × 844. A 1500 × 860, 1280 × 720 e 1905 × 947, o QA também mede.
- Nenhum arquivo de código foi alterado.

### Decisões do orquestrador (07/12; o dono troca jogando)
- P0: o palpite aparece pronto e o jogador posiciona e muda o tamanho. P1: só na horizontal, no chão. P2: fica onde foi deixado na revelação. P4: Empilhar mantém o teto de 30. P5: 12 px por 10% e 14 px por peça. P6: sem texto "Arraste", só a alça. P7: pode passar por cima da referência. P8: escala única (a referência encolhe junto).
- Vaga do Cravar no celular: vale o Y8 (`h − 80`); a tabela do Y14 diz `h − 36` por engano.
- Sem QA nem prints neste pedido (decisão do dono para os ajustes do Tamanho); o dono confere jogando.

### Dev: Y1 a Y11 (07/12)
- Feito: `dragGuess`, `DRAG_PX_CRAVAR` e `dragX` (limite do x) em `scale.ts`; `dragCopies`, `DRAG_PX_PIECE` e `TAG_ROOM` 48 em `scaleModes.ts`; `useDrag` e as constantes do Y8 em `boardKit.ts`; `GrabHandle.tsx` (alça e área do corpo); `CravarGame`, `StackGame` e `LabelPill` (`x?`). Testes do Y14 em `check-scale.mjs` e `check-scale-modes.mjs`.
- Desvios: `DRAG_PX_CRAVAR` e `DRAG_PX_PIECE` ficam em `lib` (junto das funções, para os testes), não em `boardKit`. A largura da etiqueta no limite do Y2 é estimada (Cravar 104/80 px, Empilhar 60/46 px), sem medida no navegador. `dragCopies` recebe uma âncora (`{ n, dy }`) para a borda não guardar o que passou dela. O I1 do teste aceita a vaga do Empilhar em 88% da altura (era 90%), por causa do `TAG_ROOM` 48. A área do corpo tem a altura do desenho (no traço de 6 px, a alça de 44 px cobre o toque).
- `tsc` e `npm test` passam. Não testado no navegador.

## Ajustes do dono depois de jogar (07/12, tarde; valem sobre tudo acima, inclusive Y1–Y14)
Sem QA nem prints (decisão do dono para os ajustes do Tamanho); o dono confere jogando.
- Z1. **Carregando com o loading padrão do site** (`src/components/Loading.tsx`, o mesmo das outras telas), centrado no lugar do quadro, nos 3 modos. Sai o `ScaleSkeleton` (o quadro pulsando parecia esquisito). O espaço do quadro continua reservado, para nada pular quando a rodada chega.
- Z2. **Qual é maior?: hover nas silhuetas clicáveis.** Antes de responder, passar o mouse numa silhueta (que já responde ao toque) mostra que dá para escolher: contorno mais forte e leve aumento (~1,03) ou fundo lavanda na caixa, com `cursor-pointer`. Some no celular (sem hover) e com movimento reduzido fica só o contorno. O botão de baixo do mesmo lado acende junto (o mesmo estado de hover).
- Z3. **Qual é maior?: pares menos óbvios** (o dono: "Snorlax contra uma garrafa, é óbvio"). As faixas de razão por sequência passam a ser: sequência 0–4: 1,5 a 4×; 5–9: 1,25 a 2,5×; 10+: 1,1 a 1,6×. Se não houver par na faixa, alarga aos poucos (como hoje). `MAX_RATIO` do Cravar/Empilhar não muda. [decisão do orquestrador; o dono ajusta jogando]
- Z4. **Botões do Qual é maior? no padrão dos botões do site:** os dois iguais aos botões de escolha que o site já usa (ex.: os do Mais ou Menos ou o padrão `LIME_DARKEN`/secundário do site), mesma altura (W1), mesma fonte, mesmo raio e mesmos estados (hover, foco, desativado). Hoje o da direita (ink escuro) destoa. Sem estilo novo: usar o que já existe.
- Z5. **Cravar: sai o número e o "Seu palpite" do controle de baixo.** O valor sem unidade não faz sentido para o jogador. No lugar deles, à esquerda da barra, ficam os botões "−" e "+". À direita, "Confirmar". A etiqueta "Seu palpite" em cima da silhutea também sai. O leitor de tela continua ouvindo o valor ("1,58 metros") pelo controle (spinbutton sr-only ou nos próprios botões).
- Z6. **Cravar e Empilhar: caixa de arrastar em volta do palpite** (troca a alça redonda do topo do Y3/Y4):
  - Uma caixa com borda fina (tracejada `grape`, 1,5 px, cantos 8 px) em volta do desenho do palpite, com ~6 px de folga. A caixa inteira é a área de arrastar (horizontal, Y2).
  - **Alça de tamanho no canto de cima à direita da caixa**, em cima da borda: quadrado/círculo de 24 px visível (44 px de toque), ícone de redimensionar (↗/↕). Puxar para cima/direita aumenta, para baixo/esquerda diminui, com o mesmo passo do Y3/Y4 (usar o `dy`; o `dx` pode somar).
  - Fora do arrasto a caixa fica discreta (borda a ~40%); com o mouse em cima ou arrastando, borda cheia. Some ao confirmar.
- Z7. **Perder a última vida mostra "Perdeu"** no selo do meio, em vez de "−1 vida" (que continua nos erros que não terminam a partida). Leitor de tela: "Errou. Perdeu." → "Perdeu." Nos 3 modos. [leitura do orquestrador do pedido "em vez de menos uma vida, apareça perdeu"; se o dono quiser "Perdeu" em todo erro, troca]
- Z8. **Cravar: sai a frase do meio da barra do resultado** ("Faltaram 2,5 m para o tamanho real" e as outras do Cravar). Ficam o veredito à esquerda e "Próxima" à direita. Qual é maior? e Empilhar continuam com a frase.
- Z9. **Mais imagens:** depende do dono (créditos de IA e quantidade). Fica fora deste pedido ao Dev até a resposta.

### Dev: Z1 a Z8 (07/12)
- Z1: `ScaleSkeleton.tsx` saiu; o `Loading` padrão fica no meio de uma caixa do tamanho do quadro (`LOADING_BOX` em `Board.tsx`), com a linha de baixo reservada.
- Z2: hover só com mouse: a silhueta ganha fundo lavanda e escala 1,03 (sem escala com movimento reduzido) e `cursor-pointer`; o botão do mesmo lado acende com o mesmo preenchimento do hover (`sweep-*`), e o hover no botão acende a silhueta.
- Z3: `gapOf` com as faixas novas; sem par, `widenGap` alarga (piso −5% e teto +25% por vez, até 1,05× e `MAX_RATIO`). Antes não alargava: a rodada falhava; a spec dizia "como hoje", mas não havia.
- Z4: os botões usam as cores dos botões "Mais"/"Menos" do Mais ou Menos: `LIME_DARKEN` e `bg-grape text-white sweep-ink`, sem as sombras próprias (`LIME_EDGE` saiu). Formato (W1) igual.
- Z5: o controle (spinbutton, que o leitor de tela ouve em metros) agora envolve o − e o + à esquerda; "Confirmar" à direita. Os − e + ficam fora do Tab e o clique neles não tira o foco do controle. Sem a etiqueta "Seu palpite" em cima.
- Z6: `DragBox.tsx` (no lugar de `GrabHandle.tsx`): caixa tracejada grape 1,5 px, cantos 8 px, 6 px de folga, 40% parada e cheia com hover ou arrasto; alça de 24 px (44 de toque) no canto de cima à direita, com o passo do Y3/Y4 sobre `dy − dx`. O limite do x conta a alça.
- Z7: `sealOf`/`resultSaid` com `over`: "Perdeu" no selo e "Perdeu." no leitor de tela na última vida, nos 3 modos.
- Z8: `ResultBar` com `phrase={false}` no Cravar.
- Testes em `check-scale-modes.mjs` (faixas e alargamento, Z1 a Z8). `tsc` e `npm test` passam. Não testado no navegador.

### Dev: Z9 (07/12)
- Os 15 itens de `itens-novos-07-12.json` entraram no `specs/tamanho/itens.json` (sem `prompt_silhueta_en`; 142 e 144 fora) e o `npm run silhouettes` copiou 85 silhuetas. No jogo: 85 itens, 82 alvos, 77 alvos do Cravar, 59 do Empilhar.
- Textos em `src/data/tamanho/articles.ts`: plural (Empilhar) para os 12 que medem em pé; curtos (roda, tubarão-branco (máximo), Obelisco, pastor-alemão (ombro), Kaiju No. 9/10); tipo "Torre" na Torre de Pisa; nomes comuns em minúscula (pastor-alemão, roda, trave, tubarão).
- Ajustes nos dados e nas regras:
  - Pastor-alemão: a altura é na cernelha, então o nome virou "Pastor-alemão macho (no ombro)" (rótulo "altura no ombro", fora do Empilhar, como o São Bernardo).
  - Tubarão-branco "(máximo estimado)": conta como "máximo" (rótulo "comprimento máximo").
  - Roda de bicicleta "de 26 polegadas": o nome entrega o tamanho, então é referência (nunca alvo), como o ônibus de 12 m; a pílula com "?" tira as polegadas.
  - Fusca e tubarão por comprimento: não empilham. Nenhum novo é personagem de 1,4 a 2,2 m; o Ryuk (2,3 m) fica alvo do Cravar.
- Teste "Z9" em `check-scale-modes.mjs`. `tsc` e `npm test` passam. Não testado no navegador.

### Dev: modo de teste ?novos=1 (07/12)
- `/scale?novos=1` (com `&modo=maior` ou `&modo=empilhar` para os outros modos): toda rodada tem uma das 15 figuras (`NEW_FIGURES`), como alvo ou como par, e todas saem antes de repetir. Só fora de produção (`NODE_ENV !== "production"`); em produção o parâmetro não faz nada. A partida de teste não salva recorde nem partida.
- `dealFocus` (scaleModes.ts) sorteia pela regra de cada modo, com a figura presa num dos papéis; se a regra não deixa, ela fica de fora naquele modo: Qual é maior? sem a roda (é referência, não alvo); Empilhar sem o pastor-alemão (ombro), o Fusca e o tubarão (comprimento). Cravar: as 15 (a roda como referência). O Qual é maior? usa o alargamento da faixa quando precisa.
- Teste "Z9 modo de teste" em `check-scale-modes.mjs` (60 rodadas por modo). `tsc` e `npm test` passam. Não testado no navegador.

## Ajustes do dono depois de testar as figuras novas (07/12, noite; valem sobre tudo acima)
Sem QA nem prints; o dono confere jogando. Produto (Fofinho) opina sobre AA2 em paralelo.
- AA1. **Sai a mesa de pingue-pongue** (tam-113) do jogo: item e silhueta (não aparece em nenhum modo, nem no `?novos=1`).
- AA2. **Qual é maior?: o card inteiro é o botão.** Cada lado (ficha + silhueta) vira um botão só, clicável/tocável em toda a área, com hover (Z2), foco visível e `aria-label` "Escolher {nome}". **Saem os botões "X é maior"** de baixo. O card fica um pouco mais alto (ganha a altura que os botões usavam, sem rolar a 375×667). Teclado: Tab entre os dois cards, Enter/Espaço escolhe; atalhos de seta ←/→ se já existirem continuam. Trava de 400 ms (K) e "Próxima" iguais.
- AA3. **"ou" entre os cards:** mais espaço dos dois lados (~16–24 px a mais no total) e animação pulsando, a mesma que o site já usa em outro lugar (ex.: o "ou"/"vs" do Mais ou Menos ou o pulso que já existe no CSS; sem animação nova). Com movimento reduzido, parado.
- AA4. **Quadradinhos de baixo sempre visíveis** (W4), nos 3 modos, também antes da 1ª rodada: mostram os **últimos 10 resultados do modo**, de partidas anteriores também (guardados no aparelho, como o recorde), verde/amarelo/vermelho. Sem histórico: 10 quadradinhos vazios (`track`). Leitor de tela: "Últimas rodadas: …" ou "Nenhuma rodada ainda".
- AA5. **Altura mínima e máxima das silhuetas no card do Qual é maior? antes da resposta:** hoje algumas (Gojo, São Bernardo) ocupam o card inteiro. Todas ficam entre ~55% (mínimo) e ~80% (máximo) da altura útil do card, com folga em cima para a ficha; as largas cabem pela largura dentro do mesmo máximo. Vale nos 4 tamanhos de tela. Depois da resposta, a escala real continua como está.
- AA6. **Cor de fundo do card para o dono ver:** trocar o fundo lavanda dos cards do Qual é maior? por branco (`paper`) com borda lavanda de 2 px. Só uma prova: deixar fácil de voltar (uma constante).

### Dev: AA1 a AA6 (07/12)
- AA1: tam-113 saiu de `specs/tamanho/itens.json` e da lista de silhuetas (os arquivos de origem ficam em specs); `npm run silhouettes` tirou `public/scale/tam-113.svg`; saiu também dos textos em `articles.ts`. 96 itens.
- AA2: `ScaleCard` virou um `<button>` só (card inteiro), `aria-label` "Escolher {nome}" e a obra e o tamanho como descrição (`aria-describedby`); saíram o botão "Esse é maior", o `CHOICE` e o texto `thisIsBigger`. Hover (borda grape), foco grape 3 px, ←/→/1/2, trava de 400 ms e "Próxima" iguais. O card ganha a altura do botão.
- AA3: vão do meio 48→64 px (celular) e 64→88 px (computador); o "OU" ganhou o anel `animate-sonar` ink, o mesmo do placar do duelo (`DuelResult`). Movimento reduzido: parado (regra global).
- AA4: `loadRecent`/`addRecent` em `scale.ts` guardam os últimos 10 resultados por modo (`aknewme.scale[.modo].recent`); `RecordLine` mostra sempre 10 (vazios em `track`), também no carregando. Leitor de tela: "Últimas rodadas: …" ou "Nenhuma rodada ainda." O `?novos=1` não guarda.
- AA5: antes da resposta a altura comum vai até 80% da vaga (`BEFORE_MAX`); o mais largo cabe pela largura. O mínimo de 55% não é forçado: só fica abaixo quando um item largo limita pela largura, o que a regra permite.
- AA6: `AREA_BG = "bg-paper"` em `ScaleCard.tsx`; para voltar às listras, `AREA_BG = STRIPES`. Borda lavanda 2 px mantida.
- Teste "AA1 a AA6" em `check-scale-modes.mjs`; testes W1, W4 e 09 ajustados. `tsc`, `npm test` e `check:data` passam. Não testado no navegador.
- AA7. (dono, 07/12) **Os dois cards do Qual é maior? com a mesma largura** (50% / 50% do espaço, descontado o vão do "ou"), em todos os tamanhos de tela e em todas as rodadas. Hoje a largura acompanha a silhueta (ex.: elefante largo, Totoro estreito). A silhueta se ajusta dentro do card (AA5), o card não se ajusta à silhueta. Antes e depois da resposta.
- AA8. (dono, 07/12) **Cards alinhados no eixo y também:** os dois com a mesma altura e o mesmo topo e a mesma base, e o "ou" centrado na vertical entre eles. Vale antes e depois da resposta e em todos os tamanhos.
- AA9. (dono, 07/12) **Qual é maior?: o card escolhido não cresce na resposta.** Sem aumento de tamanho (escala) no card ou na silhueta escolhida, só no Qual é maior?. Acerto: o card escolhido fica verde (lime) e sai o confete. Erro: como hoje (borda/contorno de erro), sem crescer.
- AA10. (dono, 07/12) **Silhueta com tamanho máximo também depois da resposta:** na escala real, a maior silhueta fica no máximo em ~80% da altura útil e ~90% da largura útil do card (o mesmo limite do AA5); a outra segue na mesma escala. O limite é da silhueta, não do card (o card continua 50/50, AA7–AA8).
- AA11. (dono, 07/12) **Quadradinhos de baixo atualizam durante a partida** (corrige AA4): a cada resposta, o quadradinho da rodada entra na hora (verde acerto, amarelo quase, vermelho erro), nos 3 modos. A fila mostra os últimos 10 resultados do modo, a rodada atual por último; os da partida anterior vão saindo pela esquerda. Hoje só aparecem os do histórico e não mudam ao jogar.
- AA12. (dono, 07/12) **Divisória acima do nome no card do Qual é maior?:** uma borda fina (1 px, lavanda, a mesma do card) em cima do bloco de nome e origem ("Fusca" / "VIDA REAL"), com um respiro em cima do texto (~12 px no computador, ~8 px no celular), como era antes.
- AA13. (dono, 07/12) **Silhueta centrada no x e no y** da área de cima do card (acima da divisória), antes e depois da resposta, com os limites do AA5/AA10.
- AA14. (dono, 07/12) **Cards um pouco mais largos:** cada card ganha ~16–24 px de largura no computador (menos margem lateral do quadro ou do vão), continuando 50/50 e alinhados (AA7–AA8), sem rolar no celular.

### Dev: AA7 a AA14 (07/12)
- AA7: colunas dos cards em porcentagem fixa (`CARD_COLUMNS` em `CompareGame.tsx`: `calc(50% − metade do vão)`, sem `fr`); o card e a célula com `w-full`, `min-w-0` e `overflow-hidden`; a silhueta é camada absoluta. No código não havia `w-fit`/`justify-self`; com as colunas fixas, nada dentro do card mexe na largura.
- AA8: uma linha só (`grid-rows-[minmax(0,1fr)]`), célula e card com `h-full`: mesma altura, topo e base. O "OU" saiu do `pb-16/lg:pb-20` e fica no centro vertical do vão.
- AA9: saiu o contorno grape de 3 px do card escolhido (o que fazia ele parecer crescer); as bordas grossas do certo e do errado agora são `ring-inset` (para dentro). No acerto, o card escolhido fica todo lime e o confete sai (já saía); no erro, como antes.
- AA10: `SILHOUETTE_MAX = { w: 0.9, h: 0.8 }` vale antes (AA5) e depois da resposta: a maior silhueta vai até 80% da altura e 90% da largura da vaga, a outra na mesma escala (substitui o `BEFORE_MAX` do AA5).
- AA11: o quadradinho da rodada entra com o resultado (passo 3, junto com a barra e o placar) em toda resposta, nos 3 modos. A causa provável de "não muda": no `?novos=1` nada entrava, porque a partida de teste não guardava; agora entra na tela (sem guardar no aparelho). Fora do teste o código já atualizava; não conferido no navegador.
- AA12: filete lavanda de 1 px em cima do nome e da origem, com respiro (`pt-2.5`, `lg:pt-3.5`).
- AA13: a silhueta fica no centro (x e y) da área de cima, antes e depois da resposta.
- AA14: no computador, a margem dos lados do quadro caiu de 24 para 8 px: cada card fica 16 px mais largo, ainda 50/50 e com o vão de 88 px. O celular não mudou (sem risco novo de rolagem).
- Teste "AA7 a AA14" em `check-scale-modes.mjs`; testes 09 e AA1–AA6 ajustados. `tsc` e `npm test` passam. Não testado no navegador.
- AA15. (dono, 07/12) **Mesmas cores nos quadradinhos:** os quadradinhos de baixo do Tamanho (W4/AA4) e os das últimas jogadas do Mais ou Menos usam as mesmas cores (acerto, quase, erro, vazio). Se estiverem diferentes, o Mais ou Menos passa a usar as cores do Tamanho.
- AA16. (dono, 07/12) **Largura igual dos dois cards, de verdade:** o orquestrador mediu a 1485 e a 375 e deu igual (546/546), mas o dono vê diferente. Conferir em 1280, 1366, 1440, 1536, 1920, 768 e 390, antes e depois da resposta, e com nomes longos (a pílula/nome não pode empurrar a coluna). Teste que compare as duas larguras.
- AA17. (dono, 07/12) **Rodapé do card (nome e origem, abaixo do filete):** fundo roxo bem claro (lavanda), mesmo padding em cima e embaixo do texto.
- AA18. (dono, 07/12) **Cards centrados no eixo y do quadro:** a 1485×860 os cards começam 24 px abaixo do topo do quadro e terminam ~117 px acima do fundo. O espaço em cima e embaixo dos cards tem que ser igual (ou os cards crescem para ocupar a altura, com a mesma folga em cima e embaixo).
- AA19. (dono, 07/12) **No acerto do Qual é maior?, o card não muda de tamanho, padding nem borda:** hoje, ao acertar, o card perde o padding, a borda fica errada e ele diminui. Na resposta só muda a cor (lime no acerto, AA9; erro como hoje) e o confete. Mesma caixa antes e depois, nos 2 cards.
- AA20. (dono, 07/12) **Sai o iPhone 15** (tam-101) do jogo, item e silhueta, em todos os modos.
- AA21. (dono, 07/12) **Sai o "(no ombro)" dos nomes** (Elefante-africano, Cavalo, São Bernardo, Pastor-alemão macho): na tela fica só o nome. A medida guardada continua a mesma por enquanto. [decisão do orquestrador; o dono disse que "no ombro" não faz sentido]
- AA22. (dono, 07/12) **Sai a linha da origem** (o texto pequeno abaixo do nome, como "VIDA REAL", "POKÉMON", "MEU AMIGO TOTORO") nos cards e pílulas dos 3 modos, antes e depois da resposta. Fica só o nome (e o tamanho na revelação). A barra de baixo do resultado continua como está.

### Dev: AA15 a AA22 (07/12)
- AA15: as "Últimas jogadas" do Mais ou Menos usavam lime/blush; agora usam o `TILE_BG` do Tamanho (verde acerto, danger erro), com o ícone em branco. O Mais ou Menos não tem quadradinho vazio nem "quase".
- AA16: no código as colunas já são fixas (`CARD_COLUMNS`, AA7): a largura não depende de silhueta nem de nome (nome com reticências, card e célula `min-w-0`/`overflow-hidden`). Teste novo faz a conta das duas larguras em 1920, 1536, 1485, 1440, 1366, 1280, 768, 390 e 375 e compara. Não medido no navegador (regra do Dev). Hipótese para o dono ainda ver diferente: está olhando o site publicado (nada disso foi publicado) ou uma aba sem recarregar.
- AA17: rodapé do card com fundo `track` (lavanda claro) e `py-2.5`/`lg:py-3.5` (igual em cima e embaixo); no card certo, depois da resposta, lime.
- AA18: no computador, `CARD_PAD` = `lg:pt-[103px] lg:pb-3`: a folga de cima é igual à de baixo (12 px + a barra reservada de 78 + 13). Os cards ficam ~79 px mais baixos no computador. No celular ficou como estava: a barra lá tem 124 px e a mesma conta deixaria os cards pequenos demais. A barra não pode ser usada pelos cards porque o resultado entra nela.
- AA19: saíram os `ring` do certo e do errado; a borda é sempre a de 2 px e só muda de cor. Tamanho e padding iguais; no acerto, card lime e confete.
- AA20: tam-101 (iPhone 15) saiu de `specs/tamanho/itens.json`, da lista de silhuetas, de `public/scale` (via `npm run silhouettes`) e de `articles.ts`. 95 itens, 83 silhuetas.
- AA21: `fromJson` tira " (no ombro)" do nome; `shoulder` continua vindo do nome original, então a medida e o "altura no ombro" ficam. Os nomes curtos de tam-114, tam-118 e tam-135 também perderam o "(ombro)".
- AA22: sem a linha da origem nos cards (`workOf`) e nas pílulas do Cravar e do Empilhar (`origin` saiu de `LabelPill`). A barra do resultado e o texto do leitor de tela do quadro ficaram como estavam.
- Teste "AA15 a AA22" em `check-scale-modes.mjs`; testes 09, AA7–AA14, G2 (`check-scale`) e nomes curtos ajustados (tam-101 trocado). `tsc`, `npm test` e `check:data` passam. Não testado no navegador.

### Ajustes do dono (07/12, noite 2; valem sobre AA1–AA22)
- AB1. **Cards do Qual é maior? com a altura toda do quadro**, menos o espaço de baixo reservado para a barra do resultado (ganhou/perdeu). Troca o centramento do AA18: com altura 100%, a folga de cima e de baixo é só o padding do quadro.
- AB2. **Volta a linha da origem** ("POKÉMON", "VIDA REAL"…) nos cards e pílulas (desfaz o AA22).
- AB3. **O que sai é o complemento junto do nome:** os parênteses e qualificadores que não ajudam ("Girafa (máximo)" → "Girafa", "Estátua da Liberdade (sem pedestal)" → "Estátua da Liberdade", "Tubarão-branco (máximo estimado)" → "Tubarão-branco", e o "(no ombro)" do AA21), em todos os modos, nomes curtos também. A medida guardada não muda. Nomes que são referência pelo tamanho ("Pessoa de 1,70 m", "Caixa d'água de 1.000 L", "Ônibus urbano de 12 m", "Roda de 26 polegadas") ficam como estão.
- AB4. **Sem zoom ao pressionar o card:** ao clicar/tocar e segurar, a silhueta dentro do card não pode encolher nem crescer (tirar `active:scale`/transform do card e da silhueta no Qual é maior?). O hover do Z2 pode ficar só como fundo/borda, sem escala.
- AB5. **Barra do resultado nos 3 modos:** largura 100% do quadro (dentro do padding), cantos pouco arredondados (~12–16 px, não pílula) e mais padding nas laterais (~24 px no computador, ~16 px no celular). Altura e conteúdo como hoje (nada pula).
- AB6. **Mais padding lateral interno no Qual é maior?** (área dos cards dentro do quadro): ~16 px a mais de cada lado no computador, ~8 px no celular, mantendo 50/50.
- AB7. **Vermelho dos quadradinhos igual ao do resultado:** o quadradinho de erro usa o mesmo tom da barra de erro do resultado (hoje está mais escuro). Vale também no Mais ou Menos (AA15).

### Dev: AB1 a AB7 (07/12)
- AB1: `CARD_PAD` = `px-5 py-3 lg:px-6 lg:py-4`: os cards ocupam a altura toda do quadro menos a barra reservada; em cima e embaixo, só o padding (sai a folga de 103 px do AA18).
- AB2: a linha da origem voltou nos cards (`workOf`) e nas pílulas do Cravar e do Empilhar (`origin`, na revelação), como antes do AA22.
- AB3: `QUALIFIER` em `scale.ts` tira "(no ombro)", "(máximo)", "(máximo estimado)" e "(sem pedestal)" do nome na tela, em todos os modos e na pílula; nomes curtos de tam-120 e tam-139 também. O que o complemento dizia fica em `shoulder`, `maximum` e `noBase` (novo), e a medida ("altura máxima", "altura sem pedestal") continua. Ficam os parênteses que distinguem itens: "VF-1 Valkyrie (modo caça)" × "(modo Battroid)", "Big Ben (Torre Elizabeth)", "Kaiju No. 10 (forma gigante)" — o dono decide se saem também. Os de referência com tamanho ficam.
- AB4: o card não tinha `active:scale` nem transform (o botão "Esse é maior" com `active:translate-y-0.5` saiu no AA2); ficou `transform-none active:transform-none` no card por garantia. Hipótese do que o dono vê: ao soltar o clique a resposta começa e, no passo 2, as silhuetas saem da mesma altura (antes) para a escala real (a menor encolhe, ~0,6 s). Isso é a revelação, não o toque; se o dono quiser as silhuetas paradas na resposta, é outra decisão (conflita com AA10).
- AB5: `RESULT_SHAPE` na `ResultBar`: largura toda, `rounded-2xl` (16 px, não pílula), padding dos lados 16 px no celular e 24 no computador. Altura da caixa (`barBoxOf`) e conteúdo iguais. A barra do palpite (antes da resposta) não mudou.
- AB6: padding lateral da área dos cards: 12 → 20 px no celular, 8 → 24 px no computador; ainda 50/50 (`CARD_COLUMNS`).
- AB7: o quadradinho de erro usa `bg-blush`, o mesmo da barra de erro, no Tamanho (`TILE_BG`) e no Mais ou Menos (ícone em ink no blush). A imagem de compartilhar já usava blush.
- Teste "AB1 a AB7" em `check-scale-modes.mjs`; testes I6, Q1, 09, AA15–AA22 e nomes curtos ajustados. `tsc` e `npm test` passam. Não testado no navegador.
- AB8. (dono, 07/12) **Wailord (e qualquer item) não pode ficar minúsculo antes da resposta:** no print do dono, Wailord × Baleia-azul, o Wailord ocupa ~20% do card. Antes da resposta, cada silhueta se ajusta ao **próprio** card (contain): até ~80% da altura útil ou ~90% da largura útil, o que bater primeiro, sem depender do outro lado. Depois da resposta, a escala real (AA10) continua.
- AB9. (dono, 07/12) **Volta o centramento vertical dos cards no quadro (AA18):** o dono quer a mesma folga em cima e embaixo dos cards (antes da resposta e no resultado). O AB1 deixou só ~16 px em cima e ~110 px embaixo (o espaço da barra). Voltar ao AA18, com os cards tão altos quanto der com folgas iguais.
- AB10. (dono, 07/12) **Verde dos quadradinhos igual ao verde do card:** o quadradinho de acerto (hoje verde escuro) usa o mesmo lime do card certo/barra de acerto. Vale no Tamanho e no Mais ou Menos (AA15/AB7).
- AB11. (dono, 07/12) **Card escolhido errado com o rodapé vermelho:** no erro, o rodapé do card escolhido (nome/origem/tamanho) fica no mesmo rosa/vermelho da barra de erro (`blush`, texto ink), do mesmo jeito que o rodapé fica lime no acerto. O resto do card (contorno, selo "Você escolheu") fica como está.
- AB12. (dono, 07/12) **Borda clara no resultado:** ao acertar ou errar, a borda do card do Qual é maior? não fica escura (hoje ink/roxo escuro no print do Big Ben). Usa um tom claro da cor do estado: acerto = lime um pouco mais forte que o fundo do card (ex.: lime a ~70%), erro = blush um pouco mais forte que o rodapé. O card não escolhido mantém a borda lavanda clara de antes. Mesma espessura (2 px), nada pula.
- AB13. (dono, 07/12) **"Confirmar" e "Próxima" com a mesma altura e o mesmo tamanho de texto** nos 3 modos (e "Ver resultado"): uma altura só (48 px no computador, 44 no celular, como G4/W1), mesmo padding lateral e mesma fonte. Hoje parecem de alturas diferentes entre os modos.
- AB14. (dono, 07/12) **Barra de controle do Cravar e do Empilhar (a caixa branca de baixo) com o mesmo arredondamento e largura da barra do resultado** (AB5: cantos ~16 px, 100% de largura, mesmo padding lateral). Antes de responder e no resultado, a caixa tem a mesma forma; só muda a cor e o conteúdo.
- AB15. (dono, 07/12) **Linha de baixo igual às "Últimas jogadas" do Mais ou Menos:** usar o mesmo componente (rótulo "Últimas jogadas", quadradinhos com ✓/✕, mesmas cores, tamanhos e espaçamentos, mesmo comportamento quando vazio). Sai o recorde dessa linha. "Fontes" continua à direita. Vale nos 3 modos; histórico como no AA4/AA11 (últimos resultados do modo, entra na hora a cada resposta). "Quase" segue o que o Mais ou Menos fizer (se ele não tem quase, usar ✓ em lime).
- AB16. (dono, 07/12) **Recorde no placar de cima:** o placar passa a ter, nesta ordem, **Recorde · Pontos · Vidas · Sequência** (4 caixas, mesmo estilo). O "Recorde" é o recorde de sequência do modo (o número que estava embaixo). No celular, as 4 caixas cabem numa linha sem rolar (encolher rótulo/fonte se precisar).

### Dev: AB8 a AB16 (07/12)
- AB8: antes da resposta, cada silhueta cabe no próprio card (`fitScale([x], cap)`): até 80% da altura ou 90% da largura útil, o que bater primeiro, sem depender do outro lado (sai a "mesma altura" do I9/AA5). Depois da resposta, a escala real do AA10 continua.
- AB9: volta o centramento do AA18 no computador: `CARD_PAD` = `px-5 py-3 lg:px-6 lg:pt-[99px] lg:pb-2`; embaixo 8 px + a barra reservada (78 + 13) = 99, em cima 99. No celular, 12 px em cima e embaixo (a barra lá tem 124 px; centrar deixaria os cards pequenos demais).
- AB10: quadradinho de acerto em `lime` (o do card certo e da barra de acerto), no Tamanho e no Mais ou Menos; ícone em ink.
- AB11: rodapé do card escolhido errado em `blush` com texto ink.
- AB12: a borda do card escolhido na resposta fica clara no tom do estado: `lime-deep` no acerto, `blush-deep` (token novo, #f77aa6) no erro; o outro card fica lavanda. 2 px sempre, nada muda de tamanho.
- AB13: `BAR_BUTTON` (ControlBar.tsx) em "Confirmar", "Próxima" e "Ver resultado": 44 px no celular, 48 no computador (o "Próxima" tinha 58), mesmo padding (20/24 px) e letra (16 px, bold).
- AB14: `BAR_SHAPE` é a forma única da barra de baixo, antes e depois da resposta: altura e largura da caixa, cantos de 16 px, sombra lavanda, 16 px dos lados no celular e 24 no computador. O controle do Cravar e do Empilhar deixou de ser pílula.
- AB15: componente novo `src/components/RecentTiles.tsx` ("Últimas jogadas": rótulo, ✓/✕, `TILE_BG`, 24 px / 20 px no celular, "pop", nada quando vazio), usado no Mais ou Menos e na linha de baixo do Tamanho nos 3 modos. O "quase" do Tamanho vira ✓ lime. O recorde saiu da linha; "Fontes" continua à direita. No celular, o Tamanho mostra só as últimas 6, para a linha não quebrar ao lado de "Fontes". Os 10 quadradinhos vazios do AA4 saíram (o Mais ou Menos não tem). Cada quadradinho agora tem `role="img"` (o leitor de tela lê "Acertou"/"Errou").
- AB16: placar de cima com 4 caixas: Recorde · Pontos · Vidas · Sequência (`ScaleHud`, `grid-cols-4`); o Recorde é o recorde de sequência do modo (o guardado, ou a sequência da partida quando passa dele). No celular, padding das caixas menor para as 4 caberem numa linha.
- Teste "AB8 a AB16" em `check-scale-modes.mjs`; testes W4, Q1, 09, AA1–AA6, AA7–AA14, AA15–AA22 e AB1–AB7 ajustados. `tsc` e `npm test` passam. Não testado no navegador (em especial: o placar de 4 a 375 px e a linha de baixo ao lado de "Fontes").
- AB17. (dono, 07/12) **Sombra dos cards do Qual é maior? igual à da barra do resultado ("Errou"/"Isso!")**: mesma `box-shadow` (mesmo token/classe), nos 2 cards, antes e depois da resposta. É uma prova para o dono ver; deixar numa constante fácil de voltar. Conferir também os cantos do card com foco/hover (no print do dono aparecem quadradinhos nos 4 cantos da borda do card em foco): o anel de foco tem de seguir o arredondamento do card.

### Dev: AB17 (07/12)
- Sombra (prova): `BAR_SHADOW` (`ControlBar.tsx`) é a sombra lavanda da barra do resultado; os dois cards usam a mesma via `CARD_SHADOW = BAR_SHADOW` em `ScaleCard.tsx`, antes e depois da resposta. Para voltar: `CARD_SHADOW = ""`.
- Cantos quadrados no foco/hover: duas causas prováveis, as duas corrigidas. (1) A célula em volta do card (`CompareGame`) tinha `overflow-hidden` e cortava o que sai do card (o anel de foco e agora a sombra) num retângulo; saiu (a largura continua presa pelas colunas fixas do AA7 e pelo `min-w-0`; o card mantém `overflow-hidden`). (2) O fundo de dentro (área branca e rodapé) tinha cantos retos dentro do card arredondado, e alguns navegadores deixam esses cantos aparecerem durante a transição de cor do hover; agora a área tem `rounded-t-[14px]` e o rodapé `rounded-b-[14px]` (16 px do card menos 2 de borda). O anel de foco continua `outline` grape 3 px, que segue o `rounded-2xl` do card.
- Teste "AB17 (prova)" em `check-scale-modes.mjs`; testes Q1, AA7–AA14, AA15–AA22 e AB8–AB16 ajustados. `tsc` e `npm test` passam. Não testado no navegador (a causa dos cantos não foi vista na tela).

## AC — Desenho do card do Tamanho na home (dono, 08/12)

- AC1. A prévia do card (`src/components/ScaleCard.tsx`, a da home) troca o bonequinho e o robô por **Luffy (tam-011) × Kaido (tam-012)**, usando os SVGs reais de `public/scale/`. Os dois ficam no mesmo chão, uma linha lavender. O Luffy vai à esquerda em `ink`, e o Kaido à direita em `grape`, com as linhas internas brancas. A escala é real: o Kaido tem cerca de 3 vezes a altura do Luffy.
- AC2. Cada um tem uma **régua vertical** ao lado, em `ink`: o Luffy à esquerda, o Kaido à direita. A régua vai do chão até o topo da figura, tem um traço em cada ponta e tracinhos curtos no meio (1 no Luffy, 4 no Kaido). Não há "?", etiqueta nem número.
- AC3. Ao passar o mouse ou focar o card, as duas réguas "medem": crescem de baixo para cima em cerca de 500 ms. Com movimento reduzido, ficam paradas e completas.
- AC4. Referência visual: Shared/aknewme-prints/tamanho-silhuetas/home-regua.png (caixa branca de 144×128).
- AC5. Personagens com dono: só no protótipo local, até o dono decidir os direitos.

Dev: trocar só o `thumb` do ScaleCard da home e manter o resto. Sem QA (pedido do dono).
- AC6 (dono, 08/12): animação também nas silhuetas, no hover ou foco do card e junto com as réguas:
  - o Kaido cresce um pouco a partir do chão (`origin-bottom`, `scale` em torno de 1,08, `ease-spring`, cerca de 500 ms);
  - o Luffy dá um pulinho (usar o `animate-hop-once` que já existe);
  - a régua do Kaido acompanha o crescimento e termina no topo dele.
  Com movimento reduzido, nada se mexe. Ao tirar o mouse, tudo volta ao normal.
- AC7 (dono, 16/12): o pulinho do Luffy "não combina" com o card (ele inclina 8° e sai do chão sozinho, longe da régua, enquanto o Kaido cresce). Troca: o Luffy **encolhe um pouco a partir do chão**, espelhando o Kaido: `origin-bottom`, `scale` em torno de 0,92, mesma duração e `ease-spring` do Kaido, com a régua dele junto (termina no topo dele). Os pés não saem da linha lavender. Sem pulinho e sem rotação. Movimento reduzido: nada se mexe. O resto do AC6 fica igual. Sem QA (pedido do dono no AC).

## AD — Endereço do Tamanho em inglês (dono, 16/12)

Regra do projeto: textos em português, endereços em inglês. Hoje o modo vai na URL como `?modo=cravar|maior|empilhar`.

- AD1. O parâmetro passa a ser **`?mode=`**, com os valores **`guess`** (Cravar), **`compare`** (Qual é maior?) e **`stack`** (Empilhar). Ex.: `/scale?mode=compare`. Os nomes na tela não mudam.
- AD2. Vale em todo lugar: leitura no servidor (`src/app/scale/page.tsx`), troca de modo (`history.replaceState` em `ScaleGame.tsx`), link do texto de compartilhar (`ScaleEnd.tsx`) e qualquer outro link para `/scale` com modo.
- AD3. Links antigos continuam abrindo o modo certo: `?modo=cravar|maior|empilhar` é aceito na leitura, e a URL é reescrita para a forma nova (`?mode=...`) na primeira troca ou ao montar. Valor desconhecido continua abrindo o Cravar.
- AD4. O modo de teste `?novos=1` vira **`?new=1`** (o antigo continua aceito). `?video=1` fica igual.
- AD5. O recorde e as partidas salvas no aparelho não podem se perder: as chaves internas (`cravar`, `maior`, `empilhar`) podem continuar como estão; só a URL muda.
- AD6. Testes em `scripts/check-scale-modes.mjs` atualizados (incluindo o link de compartilhar) e um teste novo para AD1, AD3 e AD4.

## AE — Fim de partida sem "Trocar de modo" (dono, 22/12)

- AE1. Na tela "Fim de partida" do Tamanho (`ScaleEnd.tsx`), **tirar o botão "Trocar de modo"**. Ficam só "Jogar de novo" (`lime`) e "Compartilhar", nessa ordem. A troca de modo continua pelas abas de modo no topo.
- AE2. Remover o que ficar sem uso (prop `onSwitch`, texto `switchMode` em `scaleTexts.ts`, chamada em `ScaleGame.tsx`), sem mexer no resto.
- AE3. Os 2 botões ficam centralizados e na mesma linha no computador, no celular em pé e no celular deitado (M-C1), sem quebrar texto nem sair da tela. Regras de K1 (400 ms) e K3 (foco) continuam valendo para os botões que ficam.
- AE4. Vale para os 3 modos (Cravar, Qual é maior?, Empilhar). Testes de `scripts/` que citam o botão são ajustados.

## QA: AE (22/12/2026)

Testado pelo bot de QA em 22/12/2026: build de produção (cópia do projeto em `next start` na 3100; o `next dev` do dono na 3000 não foi tocado). `tsc`, `npm test` e `npm run build` passam. Partidas jogadas até o fim no navegador, nos 3 modos, em 1280×800, 1440×900, 360×780, 375×667, 390×844 e 844×390 (celular deitado), com mouse, toque e teclado de verdade (CDP). Sem prints.

| Item | Resultado |
|---|---|
| AE1: sem "Trocar de modo" | ✓ Nenhum "Trocar de modo" na página nem em `aria-label`, nos 3 modos e 6 tamanhos. Ficam "Jogar de novo" (lime) e "Compartilhar", nessa ordem. |
| AE3: 2 botões numa linha, centralizados | ✓ Mesma linha nas 18 combinações; centro dos 2 botões = centro do cartão (desvio 0 px); `nowrap`, sem texto cortado, sem rolagem lateral e sem rolagem vertical (altura da página = altura da tela). Ex.: 360 → 44–177 e 185–316 px; 844×390 → 121–270 e 280–427 px, altura 44 px. |
| AE3/K1: 400 ms | ✓ Clique (computador) ou toque (celular) em "Jogar de novo" 17 a 82 ms depois de a tela aparecer é ignorado; Enter segurado (repetição) também. Depois disso, Enter e clique funcionam. |
| AE3/K3: foco | ✗ **Celular deitado (844×390), Cravar e Empilhar:** depois de "Jogar de novo" (Enter ou clique), o foco cai no `body`, não no controle da rodada ("Seu palpite" / "Quantas unidades empilhadas"), que está visível. No "Qual é maior?" deitado e em todos os modos no computador e no celular em pé, o foco vai certo. O mesmo acontece com "Próxima" no deitado (Cravar e Empilhar), então parece ser do layout deitado, não só do fim de partida. |
| Compartilhar | ✓ O texto não tem nome de item (ex.: "Tamanho · Cravar · 3 rodadas · 0 pts · recorde 0 / 🟥🟥🟥 / …/scale?mode=guess"). A imagem só recebe números e quadradinhos. No celular sai com o arquivo da imagem; no computador, copia. |
| Erros no console | ✓ Nenhum. |

**Reprovada pelo QA em 22/12/2026:** só o K3 no celular deitado (Cravar e Empilhar). O resto do AE passa.

## QA: reteste K3 (22/12/2026)

Reteste do K3 depois da correção em `Board.tsx`, que já monta a rodada nova com a barra no painel lateral quando o celular está deitado. Feito pelo bot de QA em 22/12/2026 com o build de produção (cópia em `next start` na 3100; a porta 3000 não foi usada). `tsc`, `npm test` e `npm run build` passam. Foco medido no navegador (CDP) 150, 600 e 1500 ms depois de cada ação, com celular emulado (toque e iPhone). Sem prints.

| Item | Resultado |
|---|---|
| K3 depois de "Próxima" (Enter e clique) | ✓ 844×390, 667×375 e 375×667, nos 3 modos. O foco vai para "Seu palpite" / "Quantas unidades empilhadas" / "Escolher …"; no deitado, o controle fica no painel da direita e visível. |
| K3 depois de "Jogar de novo" (Enter e clique) | ✓ Mesmos 3 tamanhos e 3 modos. A tela final abre com o foco em "Jogar de novo", e depois o foco vai para o controle da rodada nova, visível. |
| Girar o celular no meio da partida | ✓ Em pé → deitado antes de responder, deitado → em pé na revelação, e em pé → deitado numa rodada nova, nos 3 modos. A barra muda de lugar (painel no deitado, quadro em pé), sem rolagem e com a altura da página igual à da tela. Depois de girar, "Próxima" ainda põe o foco no controle. Nenhum erro no console. |
| Recarregar deitado (hidratação) | ✓ Recarregado em 844×390 no meio da partida, nos 3 modos: sem erro no console (nem de hidratação), e o controle fica no painel da direita. |
| Regressão do AE (1280, 1440, 360, 375, 390, 844×390) | ✓ Continua igual ao teste anterior: sem "Trocar de modo", 2 botões na mesma linha e centralizados (desvio 0 px), sem quebra; K1 ignora toque/clique 21 a 82 ms depois de a tela aparecer e Enter segurado; console limpo. |

**Aprovada pelo QA em 22/12/2026** (seção AE, com o K3 corrigido).
