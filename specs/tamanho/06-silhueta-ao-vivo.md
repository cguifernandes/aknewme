# 06 · Tamanho: um cartão só, silhueta que cresce ao vivo e silhueta certa

Pedido do dono (02/12), depois de abrir o protótipo. Continua **só local**, na branch `prototipo/tamanho`: sem commit, push ou deploy. Este arquivo vale sobre o 02, o 04 e o 05 onde houver diferença.

Referência do dono (print): `C:\Users\cguifernandes\OpenBot\Shared\Transfers\1ed19a3b-b157-47a7-ae16-b502aa7dd8d2\image.png`. Parece ser do jogo de inspiração. Usar só a **mecânica**. **Não copiar** as cores (fundo escuro com grade, rosa e ciano), os ícones, os textos nem o layout exato: o visual é o do aknewme (grape, lime, lavender, fontes e componentes do projeto).

## Pedido do dono
- D1. **Um cartão só**, com as duas silhuetas (referência e alvo) juntas, no mesmo chão.
- D2. **Ao vivo:** conforme o jogador mexe no tamanho, a silhueta do alvo cresce ou diminui na hora.
- D3. **Largura da tela igual à das outras páginas:** `max-w-7xl`, como Emoji, Opening, Pistas, Mais ou Menos e /archive (hoje `max-w-3xl` em `ScaleGame.tsx:150`).
- D4. **Silhueta certa:** a forma de cada item é a dele (Pikachu com forma de Pikachu), e não uma das 5 formas genéricas.

## Consequências (proposta do orquestrador; Produto e UI/UX completam)
- R1. **Escala real (linear) no cartão**, igual para as duas silhuetas. Sai o "quadro fora de escala" do 04: agora a comparação visual é o jogo.
- R2. **O tamanho inicial do alvo não pode dar pista.** Ex.: começa sempre com a mesma altura da referência, ou num valor sorteado sem relação com a resposta.
- R3. **Sorteio do par:** em escala linear, uma referência de 1,7 m ao lado de um alvo de 330 m some. O par precisa de um limite de proporção. Hoje só existe o mínimo de 2×. O Produto define o máximo, e o sorteio continua sem repetir alvo.
- R4. **Enquadramento:** quando o alvo passa do cartão, a câmera se afasta sozinha e as duas silhuetas encolhem juntas, sem perder a proporção. O enquadramento não pode revelar a resposta.
- R5. **Confirmar com botão**, como no print: o jogador ajusta à vontade e confirma quando quiser. Sai o "soltar confirma".
- R6. **Medida certa:** cada item diz o que o número mede, **altura** ou **comprimento**. A silhueta é escalada por essa medida. Exemplo a conferir: VF-1 no modo caça está com 3,84 m, que parece ser a altura; Wailord, Onix, Rayquaza e Gyarados podem ser comprimento.
- R7. **Arquivo da silhueta:** um SVG (ou PNG com transparência) por item, só com a forma numa cor, recortado rente, sem margem. Item sem silhueta certa fica **fora do sorteio**, em vez de usar forma genérica.
- R8. **Direitos:** cada silhueta registra origem e licença. Uma silhueta tirada de arte oficial de personagem continua sendo derivada da obra. Serve para o teste local. Antes de qualquer deploy, o dono decide item por item ou por série.
- R9. Seguem valendo: 3 vidas, limite de 2×, pontos, sequência, recorde, compartilhar sem spoiler, teclado, leitor de tela, movimento reduzido e `?video=1`.

## Produto (Fofinho)
Propostas do Produto (02/12). O dono confirma.

1. **Limite do par (R3): 10×.** Referência e alvo não podem diferir mais de 10 vezes. Com 10×, o menor ainda aparece com cerca de 1/10 da altura do maior no cartão.
   - Conferido em `src/data/tamanho/itens.json`: todo alvo tem pelo menos 3 referências dentro do limite, **exceto Monte Everest (tam-057)**, que tem 1 (Monte Fuji).
   - Everest **sai do sorteio** nesta versão: o Fuji é altitude, não altura, e os dois passam de 1 000 m, acima da faixa de 0,1–1 000 m da spec 02.
   - Referência pode ser outro item de anime, desde que o tamanho tenha fonte confirmada e a referência apareça com o nome. A "Pessoa de 1,70 m" (tam-059) segue como referência padrão, porque todo mundo entende.
2. **Número ao vivo: não.** Só a silhueta cresce. O número aparece na revelação, com o rótulo "altura", "comprimento" ou "altitude". Motivo: o modo agora é comparação visual; com o número ao vivo vira digitação e a silhueta vira conferência. Para o vídeo, a tensão fica na revelação. O valor vai só para leitor de tela (`aria-valuetext`), sem aparecer.
3. **Tamanho inicial (R2): 10 m, fixo em todas as rodadas.** É o meio da faixa na escala logarítmica (0,1–1 000 m). Não depende do alvo nem da referência, então não revela nada. Não começar no tamanho da referência, porque isso ancora o palpite.
4. **Vida e pontos: apertar.** Com a comparação visual, um erro de 1,5× já aparece na tela; com 2× o jogador erra o dobro e ainda acha que foi perto.
   - Perde vida quando o palpite passa de 1,5× o real ou fica abaixo de 1/1,5 do real. Mantém 3 vidas.
   - Pontos: zero em 3× (troca `ln 4` por `ln 3`). Demais faixas seguem a mesma fórmula.
   - [proposta, a testar com o dono]
5. **Altura × comprimento (R6):** cada item guarda `medida` (altura, comprimento ou altitude). A silhueta é escalada pela medida que o número representa; comprimento vira desenho deitado. A revelação mostra o rótulo ao lado do número. Prefere pares com a mesma medida; misturar é permitido, com o rótulo. Altitude fica fora.
   - Os quatro suspeitos (Wailord, Onix, Rayquaza, Gyarados) têm só a nota "altura da Pokédex". O arquivo não diz se é comprimento, então não posso confirmar. O Bonitinho confirma antes de mudar o rótulo.
   - Exemplo de comprimento já marcado no arquivo: ônibus de 12 m (tam-058).

### Ajustes do orquestrador (02/12; valem sobre os itens acima até o dono testar)
- **Tamanho inicial (item 3): não é 10 m fixo.** Em escala real, 10 m ao lado de um Pikachu de 0,4 m é 25× maior, e ao lado da Torre Eiffel some. O alvo começa num tamanho **sorteado entre 1/3 e 3× da referência**, sem relação com a resposta.
- **Faixa do ajuste:** relativa à referência, de 1/12 a 12×, em escala logarítmica. Cobre todo par possível (limite de 10×) com folga, e as pontas não entregam a resposta.
- **Sai o mínimo de 2× do par:** com ele, o jogador aprende que o alvo nunca é parecido com a referência. Só não pode ser o mesmo item.
- Aceitos para o protótipo: limite de 10×, número só na revelação, vida acima de 1,5×, zero pontos em 3×, Everest e altitude fora. Isso troca o "limite de 2×" do R9.

## UI (Burrinho)

Vale sobre o 04-ux.md e sobre as regras do Produto e os "Ajustes do orquestrador" desta spec. Troca o 04 nas seções 1.1 a 1.3 (quadro, palpite e confirmação), na 2 (revelação) e no item de teclado da 6. Do print uso só a mecânica: chão comum, régua, + e −, confirmar e guia tracejada. Cores, textos, ícones e layout são do aknewme (grape, lime, lavender, `PAGE_*`, `LIME_DARKEN`). Nada de fundo escuro, grade, rosa ou ciano.

### U1. Um cartão, um chão, uma régua

- **Um cartão só** (`rounded-[28px] bg-grape p-3 sm:p-4 shadow-pop`), dentro de `max-w-7xl` (D3).
- **Chão:** linha horizontal de 2 px (`border-lavender`) no pé da área das silhuetas. As duas ficam apoiadas nela: **referência** à esquerda, **alvo** à direita. Cada uma tem uma vaga (metade da área).
- **Régua única:** 1 m tem o mesmo tamanho nas duas (escala linear, R1).
- **Comprimento (R6, Produto item 5):** o item é desenhado **deitado** (o SVG já vem na horizontal, do Bonitinho). A escala usa o comprimento. Na revelação, o rótulo "comprimento" aparece ao lado do número.
- **Guia tracejada** (como no print): linha `border-dashed border-white/40` na altura do topo da referência, atravessando o cartão. É decorativa e não entrega a resposta.
- **Nome e medida** ficam embaixo de cada vaga. A medida da referência aparece; a do alvo fica "?" até a revelação.

Medidas (estimadas; o QA mede):

| Item | Celular 375/390 | Computador 1280 |
|---|---|---|
| Área das silhuetas (chão incluído) | 200 px de altura, ~319 px de largura | 320 px de altura, ~1 150 px de largura |
| Vaga de cada silhueta | ~150 px de largura | ~560 px de largura |
| Nome | `text-sm font-bold`, até 2 linhas | `text-base font-bold`, até 2 linhas |
| Medida da referência | `font-display text-lg text-lime` | `text-2xl text-lime` |
| Altura do cartão inteiro | ~300 px | ~470 px |

### U2. Como mexer no tamanho

**Decisão: o controle principal é a bolinha de um slider logarítmico embaixo do cartão. − e + ajustam ×1,1 cada. A silhueta do alvo não é arrastável.**

Motivos:
- Arrastar a silhueta encobre o que se compara e briga com a rolagem da página, porque ela é grande no celular.
- Só botões são lentos: a faixa de 1/12 a 12× tem ~60 toques de ×1,1.
- O slider cabe no polegar, em escala log.

Área de controle, de cima para baixo:
1. **Pergunta:** "Qual é a altura de [alvo]?" ou "Qual é o comprimento de [alvo]?", em `text-sm`. **Sem número.** O número só aparece na revelação (Produto, item 2).
2. **Controles:** **[ − ]**, slider, **[ + ]**. Botões de 44 × 44 px. A bolinha tem 44 px de área de toque.
3. **Escala:** "1/12 da referência" à esquerda e "12× a referência" à direita, `text-xs`. Descrevem a faixa em relação à referência, sem dar a resposta.
4. **Botão "Confirmar palpite":** largura total, 48 px no celular e 56 px no computador, `LIME_DARKEN`. Sempre visível. Sem confirmar, nada acontece.

No celular:
- Arrastar a bolinha move. **Soltar não confirma** (R5). Um toque na barra só move a bolinha.
- `touch-none` fica só no slider. A página rola normal; a tela de jogo não tem rolagem interna.

No teclado:
- Setas: ±1. Shift+setas: ±10. Home e End: as pontas.
- "+" e "−": ×1,1.
- **Enter no slider não confirma** (muda o 04, seção 6). Tab até "Confirmar palpite", e Enter ou Espaço confirma.

### U3. Silhueta ao vivo e a régua que se afasta (D2, R4)

- **Ao vivo:** a silhueta do alvo tem o tamanho do **palpite**, por qualquer controle.
- **Início:** o palpite começa num valor **sorteado entre 1/3 e 3× da referência** (Ajustes do orquestrador). O polegar começa ali.
- **Faixa:** o slider vai de 1/12 a 12× da referência, em log. O alvo (limite de 10×) cabe sempre nessa faixa.
- **A régua não depende do alvo real antes da revelação.** Ela sai só da referência e do palpite, então o enquadramento não entrega a resposta (S3).
- **Regra:** a maior das duas (referência ou palpite) ocupa até 80% do chão, na sua medida (altura, ou comprimento para item deitado). A outra segue na mesma escala.
- **Afastar e aproximar (R4):** quando o palpite passa do limite, a régua se afasta sozinha em 0,4 s, com o mesmo fator para as duas. Quando o palpite cai, se aproxima no mesmo tempo.
- **Histerese:** a régua muda só se a maior passar de 85% ou cair abaixo de 50%. Assim não treme a cada toque.
- **Traço mínimo:** abaixo de 6 px, a silhueta vira um traço de 6 px. Com a faixa de 1/12, o menor palpite já fica em ~7 px, então quase não usa.

### U4. Pares e proporções diferentes

- Com o limite de 10× (Produto, item 1), a menor silhueta aparece com cerca de 1/10 da maior. Com o chão de ~160 px no celular, isso dá ~16 px: visível. **Não é preciso limite maior nem régua de dois passos.**
- Item deitado (comprimento) ocupa a vaga pela largura. Se passar da vaga, a régua se afasta (U3).
- A referência fica sempre à esquerda; o alvo, à direita. Nunca se sobrepõem, porque cada uma fica na sua vaga e a régua garante que caibam (`overflow-clip`).

### U5. Revelação: do palpite ao real

Linha do tempo (0 s = toque em "Confirmar palpite"):

| Tempo | O que acontece |
|---|---|
| 0 a 0,3 s | Controles travados, botão em 60%. **Linha branca tracejada** na altura do palpite, com o rótulo "Seu palpite 23,5 m". |
| 0,3 a 1,5 s | A silhueta do alvo vai do palpite ao tamanho real. A régua se ajusta para caber o real, com o mesmo fator nas duas. A referência não muda: é a régua. |
| 1,5 s | **Linha lime sólida** na altura real, com "Real 330 m" e o rótulo ("altura" ou "comprimento"). Aparecem o nome, a medida, e a fonte com o selo de confiança numa linha (como hoje). |
| 2,2 s | Pontos ("+72"), vidas e o botão "Próxima" (48 px, com foco). |

- Vida: se o palpite passou de 1,5× ou ficou abaixo de 1/1,5 do real, aparece "Fora de 1,5× · −1 vida" e o coração sai no 2,2 s.
- Pontos: zero a partir de 3× (Produto, item 4).
- Até a próxima rodada, os dois traços (branco tracejado e lime sólido) ficam como a comparação final.
- **Reduzir movimento:** a régua e a silhueta vão ao valor final de uma vez; traços e textos aparecem sem transição (04, seção 7).

### U6. Vidas, sequência, pontos e `?video=1`

- Vidas: 3 corações no topo, à direita da linha de estado, como hoje.
- Sequência e pontos: chips como hoje.
- `?video=1`: esconde o cabeçalho (`ScaleGame.tsx:151`). Cartão, chão e régua ficam no mesmo lugar; textos em 16 px ou mais.

### U7. Estados e acessibilidade (acréscimos ao 04)

- Carregando e erro: os de hoje (`ScaleGame.tsx:173–193`).
- O cartão tem `role="img"` com `aria-label` completo: "Referência: [nome], altura 1,70 m. Alvo: [nome]. Seu palpite: 23,5 metros." (o número vai só para o leitor de tela; na tela não aparece). As silhuetas ficam `aria-hidden`.
- Slider: `aria-label="Seu palpite"` e `aria-valuetext` com o valor em metros (ex.: "23,5 metros").
- Botões − e +: `aria-label="Diminuir palpite 10%"` e `"Aumentar palpite 10%"`.
- Foco visível em lime em todos os controles. Alvos de 44 px; o botão de confirmar tem 48 px ou mais.

### U8. Cabe sem rolagem?

- 375 × 667: topo ~56 + linha de estado ~32 + cartão ~300 + confirmar 48 + respiros ~48 = **~444 px**, com folga.
- 390 × 844: mesma estrutura, com sobra.
- 1280 × 800: cartão ~470 px. Cabe.
- Estimado. O QA mede.

### U9. Diferenças por arquivo:linha (`src/components/scale/`)

| Arquivo | Linha | Hoje | Proposta |
|---|---|---|---|
| `ScaleGame.tsx` | 150 | `max-w-3xl` | `max-w-7xl` (D3) |
| `ScaleGame.tsx` | 82 | palpite começa na altura da referência (`metersToSlider(reference.meters)`) | começa sorteado entre 1/3 e 3× da referência (Ajustes) |
| `ScaleGame.tsx` | 107–117 | `confirm` chamado pelo slider ao soltar | `confirm` só pelo botão "Confirmar palpite" |
| `ScaleGame.tsx` | 118 | `guess` é `null` no quadro até confirmar | o quadro usa o palpite **ao vivo** (`v`) na fase de palpite |
| `ScaleGame.tsx` | 199 | `ScaleBoard` recebe só `guess` | recebe também `live` (palpite ao vivo) |
| `ScaleGame.tsx` | 208 | número em metros ao vivo (`formatGuess(sliderToMeters(v))`) | **sai da tela**; fica só como `aria-valuetext` do slider |
| `ScaleGame.tsx` | 201–228 | painel com palpite, slider, escala e revelação | pergunta, [ − ] slider [ + ], escala relativa e botão Confirmar; a revelação segue no mesmo lugar |
| `ScaleGame.tsx` | 213 | `ScaleSlider` com `onConfirm` | sem `onConfirm`; ganha `onStep` para os botões |
| `ScaleGame.tsx` | 215–223 | escala "0,1 m" e "1.000 m" | "1/12 da referência" e "12× a referência" (relativo) |
| `ScaleGame.tsx` | 33–35 | comentário "soltar confirma", "0,1 m a 1 000 m" | atualizar |
| `ScaleBoard.tsx` | 9–12 | comentário "fora de escala", "escala comprimida" | atualizar: régua linear |
| `ScaleBoard.tsx` | 16–20 | `AREA`, `AREA_PX`, `IDLE_PX` (alturas fixas) | altura do chão e régua por palpite (U3) |
| `ScaleBoard.tsx` | 79–83 | `maxW` 104/150, `logPx(m, 12, area)`, `useGrow` | vaga por lado; régua linear (nova função, ver lib abaixo); `useGrow` anima a régua (0,4 s) e o alvo (1,2 s) |
| `ScaleBoard.tsx` | 85–97 | cartão da referência à parte | referência no cartão único, no chão |
| `ScaleBoard.tsx` | 99–125 | cartão do alvo à parte, com "?" e medida | alvo no mesmo chão; o "?" fica até 1,5 s |
| `ScaleBoard.tsx` | 110–116 | referência apagada (`text-white/25`) e barra tracejada em coluna | referência em `text-white` no chão; palpite como linha tracejada horizontal, na altura do palpite |
| `ScaleBoard.tsx` | 117 | alvo com `keepHeight` | alvo escalado pela medida do item (altura ou comprimento, deitado) |
| `ScaleBoard.tsx` | 87–88, 99–100 | `aria-label` por seção | `role="img"` no cartão, com o texto completo (U7) |
| `ScaleBoard.tsx` | 91, 107, 111, 117 | `shape` genérica (5 formas) | `src` do SVG do item (D4), `aria-hidden` |
| `Silhouette.tsx` | 15–62 | cinco formas genéricas (`Paths({ shape })`) | recebe o SVG do item (Bonitinho). Item sem silhueta não entra no sorteio (R7) |
| `Silhouette.tsx` | 64–71 | props `shape`, `height`, `maxWidth`, `keepHeight` | props `src`, `measure` ("altura" ou "comprimento", com desenho deitado) e `size` (px no eixo medido) |
| `ScaleSlider.tsx` | 31–51 | confirma ao soltar a bolinha (`onConfirm` no `pointerup`) | só move o palpite; tira o `onConfirm` e a lógica de "pegar a bolinha" |
| `ScaleSlider.tsx` | 53–58 | Enter e Espaço confirmam | Enter e Espaço não confirmam no slider |
| `ScaleSlider.tsx` | 7–16 | comentário "soltar confirma" | atualizar |
| `ScaleSlider.tsx` | 78 | `aria-valuetext` em metros | manter (leitor de tela) |
| `ScaleSlider.tsx` | 81 | `touch-none` e `slider-lg` | manter; área de toque de 44 px com padding em volta |
| novo: `ScaleStepper.tsx` | — | não existe | botões − e +, ×1,1, 44 × 44 px, com `aria-label` |
| novo: `ScaleConfirm.tsx` | — | não existe | botão "Confirmar palpite", 48/56 px, `LIME_DARKEN`; desativa ao confirmar |
| `ScaleEnd.tsx` | — | sem mudança | — |

Fora desta lista (não é `src/components/scale/`, só anoto para o Dev e o Fofinho):
- `src/lib/scale.ts:116–117`: `sliderToMeters` e `metersToSlider` passam a ser relativos à referência (faixa de 1/12 a 12×, em log). `logPx` (120) vira a régua linear.
- `src/lib/scale.ts:102–110`: `points` troca `ln 4` por `ln 3` (zero em 3×); `costsLife` troca 2× por 1,5×.
- `src/lib/scale.ts:146–161`: `drawTarget` e `pickReference` aplicam o limite de 10× e tiram o mínimo de 2×. Everest sai do sorteio (Produto, item 1).

### U10. Critérios de aceite (UI)

- U-V1. Um cartão, um chão, duas silhuetas na mesma régua linear, sem rolagem, a 375, 390 e 1280 px.
- U-V2. Slider, − e + mudam a silhueta do alvo na hora. Tocar na silhueta não muda nada.
- U-V3. Soltar a bolinha não confirma. Só "Confirmar palpite" confirma.
- U-V4. Antes da revelação, nenhum número em metros aparece na tela (só `aria-valuetext`).
- U-V5. Antes da revelação, a régua depende só da referência e do palpite: com o mesmo palpite e alvos diferentes, a régua é a mesma.
- U-V6. Ao passar do limite, a régua se afasta sozinha em 0,4 s, com o mesmo fator nas duas silhuetas.
- U-V7. Item sem silhueta não entra no sorteio. Item de comprimento aparece deitado, com o rótulo "comprimento" na revelação.
- U-V8. Na revelação, a linha tracejada (palpite) e a lime (real) aparecem marcadas, e o alvo chega ao real em 1,5 s.
- U-V9. Vida só sai fora de 1,5× (para cima ou para baixo); zero pontos a partir de 3×.
- U-V10. Teclado: setas, Shift+setas, Home, End, + e −. Enter no slider não confirma; Enter no botão confirma.
- U-V11. Com movimento reduzido, a régua e a silhueta vão direto ao valor final.

### U11. Decisões em aberto

1. **Confirmar:** botão (R5). Proposta mantida.
2. **Controle principal:** slider mais ×1,1 nos botões, sem arrastar a silhueta. Quer testar o arrasto do alvo?
3. **Enter no slider não confirma.** Proposta, muda o 04.
4. **Textos das pontas** ("1/12 da referência", "12× a referência") e a pergunta: [suposição] até o Fofinho confirmar.
5. **Desenho deitado** dos itens de comprimento: contrato com o Bonitinho (SVG já na horizontal).

### Não verificado

- Tamanhos e percentuais (chão de 200 px, 80% da régua, histerese de 85%/50%, traço mínimo de 6 px) são estimativas. Medir no protótipo e no QA.
- A guia tracejada a 40% sobre grape é decorativa e não tem texto. Os textos usam os tokens.
- Nada de `src/` foi editado.

## Silhuetas (Bonitinho)
(a preencher)

## Critérios de aceite
- S1. Um cartão só, com as duas silhuetas no mesmo chão e na mesma escala.
- S2. Mexer no tamanho muda a silhueta do alvo na hora, no toque, no mouse e no teclado.
- S3. Nada na tela antes de confirmar (tamanho inicial, enquadramento, limites do controle) revela a resposta.
- S4. A página usa `max-w-7xl`; sem rolagem para o lado a 375, 390 e 1280.
- S5. Todo item sorteado tem a silhueta dele, com origem, licença e a medida (altura ou comprimento).
- S6. Na revelação, a silhueta vai do palpite ao tamanho real, na mesma escala da referência.
- S7. `tsc` e `npm test` passam, com teste do limite de proporção do par e de item sem silhueta fora do sorteio.

## Fluxo
Produto + UI/UX + silhuetas (piloto) → Dev (local) → QA → o dono testa.

## Estado das silhuetas (orquestrador, 02/12)
- **Prontas e conferidas a olho, 19:** 15 Pokémon (tam-031 a tam-045, contorno da arte oficial via PokeAPI, **só teste local**), Torre Eiffel, Tokyo Skytree (sem as medidas que vinham escritas ao lado), Burj Khalifa e Taipei 101 (simplificadas). Ficam em `silhuetas/` como PNG branco com transparência, recortado rente, com `silhuetas.json`.
- **A refazer (`silhuetas/refazer/`):** Gundam RX-78-2, Cristo Redentor e ônibus.
- **Contrato da imagem:** usar como máscara (`mask-image`) para pintar com a cor do projeto. Nada de texto, número ou régua dentro do arquivo.
- **`medida`:** "altura" (escala pela altura da imagem), "comprimento" (pela largura) ou "maior-lado" (pelo maior lado). "maior-lado" é para bichos compridos em pose enrolada: Wailord, Onix, Rayquaza, Gyarados e Kyogre. A Pokédex chama o número de altura, mas ele não bate com a altura do desenho. Na revelação, o rótulo desses é "tamanho na Pokédex".

## QA (02/12)

Testado pelo bot de QA: cópia do diretório de trabalho (`prototipo/tamanho`, com `public/scale`), build de produção na 3100, a 375×667, 390×844 e 1280×800, com toque e mouse emulados no Chrome. Sem prints. A 3000 estava em uso pelo dono e não foi tocada. `tsc`, o build e o `npm test` passam (`check-scale`: 19 testes; os testes de banco de outras duas suítes pularam na cópia).

Scripts: `ui-scale06` (última rodada: 64 ✓ e 6 ✗), `scale06-data` (simulação de 20.000 rodadas com as funções do jogo) e `probe-06`. Dos 6 ✗, 2 são a falha 1. Os outros 4 são do teste: 3 contam o "1,70 m" do nome da pessoa como número na tela, e 1 é o traço mínimo de 6 px, previsto na U3.

**✗ Falhas**
1. **Revelação no celular: os rótulos "Seu palpite X" e "Real Y" às vezes ficam um em cima do outro.**
   - 375×667: 16 de 120 revelações. 390×844: 4 de 60. A 1280, nenhuma nas 45 rodadas. A sobreposição maior que medi foi de 21×13 px (Charizard → Pikachu).
   - Passo a passo: a 375, jogar até sair um alvo bem menor que a referência (Wailord → Machamp, Cristo Redentor → Groudon, Charizard → Pikachu) e confirmar perto do real.
   - Causa provável: na vaga de ~150 px, os dois textos não cabem lado a lado, e perto do chão (`at < 24`, `ScaleBoard.tsx`) os dois vão para cima da linha.
   - Sugestão: empilhar os rótulos quando as linhas estão perto, ou usar no celular só o número.
2. **O ônibus (único item de comprimento) nunca é sorteado.** Com isso, a parte de comprimento da U-V7 não dá para ver no jogo.
   - `pickReference` tira os itens de comprimento quando há 3 ou mais outras referências, e todo alvo tem pelo menos 10. Em 20.000 rodadas, saiu 0 vezes.
   - Conferido só pelo código: `sizeAt` dá 12 × 3,69 m, deitado.
3. **Selo "Tamanho· infinito", sem espaço** (já visto pelo orquestrador). O `PAGE_BADGE` é `inline-flex`, e o espaço no começo do segundo `<span>` some. Só aparece a partir de 640 px.

**✓ Passou**
- **S1, U-V1:** um cartão, o mesmo chão e a mesma escala. A proporção na tela bate com palpite ÷ referência em 45 rodadas por tamanho, com 5 posições do controle em cada. Sem rolagem, nem na revelação nem no fim.
- **Corte e sobreposição:** nenhuma silhueta cortada nem por cima da outra.
- **S2, U-V2, U-V3, U-V10:** toque, mouse, − e + (×1,1) e teclado mudam a silhueta na hora. Tocar na silhueta não muda nada. Soltar e Enter no controle não confirmam. Tab vai do controle ao "+" e ao "Confirmar palpite", com anel de foco, e Enter confirma.
- **U-V4:** na tela, antes da revelação, só o tamanho da referência (e o "1,70 m" do nome da pessoa).
- **S3, U-V5 (pelo código):** o início e a régua não usam o tamanho real do alvo. A régua usa a proporção do desenho dele, como o Dev avisou.
- **U-V6:** a câmera se afasta sozinha em ~0,35 s.
- **S6, U-V8, U-V11:** palpite marcado logo, real em ~1,5 s, "Próxima" em ~2,2 s com foco. Com movimento reduzido, tudo de uma vez.
- **U-V9:** 1,3× e 1,47× não tiram vida; 1,55× e ÷1,55 tiram; 3,1× dá 0 pontos. Com 0 vidas, "Ver resultado".
- **Fim:** pontos, recorde (continua depois de recarregar) e compartilhar sem nome nem tamanho. O cartão é PNG 1080×1350, e no celular vai como arquivo.
- **S4:** a mesma largura de Emoji, Opening, Pistas, Mais ou Menos e /archive, a 1280 e 1600, sem rolagem lateral.
- **S5 (arquivos):** as 27 silhuetas carregam, com transparência, recorte rente, origem e licença. `public/scale` e `specs/tamanho/silhuetas` estão fora do git (`.git/info/exclude`, só neste computador).
- **"maior-lado":** Wailord, Rayquaza e Kyogre escalam pela largura; Onix e Gyarados, pela altura.
- **`?video=1`:** sem cabeçalho. Sem erros no console nem no log do servidor.

**Medidas**

| | 375×667 | 390×844 | 1280×800 |
|---|---|---|---|
| Cartão | 327×331 | 342×352 | 1200×401 |
| Área das silhuetas | 303×203 | 318×224 | 1168×272 |
| Pares com uma silhueta < 20 px no tamanho real | 16 de 221 | 16 de 221 | 0 |

- **Área de 272 px a 1280×800** (a U1 pedia 320): não atrapalha. Nenhuma silhueta ficou abaixo de 10 px, nem nas pontas do controle.

**Sorteio**
- **Saem de fato:** 15 alvos, todos Pokémon, e 19 referências, em 221 pares. A pessoa de 1,70 m é 38% das rodadas. Cristo Redentor 1,7%, Big Ben 0,3% e Estátua da Liberdade 0,2%.
- **Nunca saem:** 7 torres (Eiffel, Tokyo Tower, Skytree, Burj Khalifa, Taipei 101, Shanghai Tower, Empire State) e o ônibus.
- **Resposta já vista como referência, nos 15 primeiros alvos:** quase 0% até a 10ª rodada, depois 12%, 42%, 77%, 96% e 100%. "Jogar de novo" não zera o baralho, então isso chega em 2 ou 3 partidas. Da 16ª em diante, todos os tamanhos já apareceram.
- **Repetição:** um alvo volta em 15 rodadas (mediana; mínimo 2). Opinião do QA: cansa. Depois de umas 15 rodadas, vira memória.
- **Tamanhos parecidos:** 8 dos 15 alvos têm entre 1,2 e 2,5 m. Palpitar sempre 1,8 m não perde vida em 53% dos alvos.
- **Pares ruins no celular (silhueta menor com 10 a 18 px):** Pikachu × Groudon, e Wailord × Gengar, Machamp, pessoa ou Mewtwo.

**Para conferir (conhecimento geral, sem fonte checada)**
- **Estátua da Liberdade:** os 93 m contam o pedestal, que é perto de metade da altura. No desenho, ele tem bem menos que isso.
- **Cristo Redentor:** os 30 m são sem o pedestal, e o desenho tem uma base.

**Não testado:** celular de verdade, Safari e Firefox, o ônibus na tela, a tela de erro e o card da home nesta versão.

~~Não aprovada: 3 itens (rótulos sobrepostos no celular; ônibus fora do sorteio; espaço no selo).~~ Corrigidos: veja o reteste no fim do arquivo.

## Correções depois do QA (orquestrador, 02/12)
- K1. Na revelação, os rótulos "Seu palpite X" e "Real Y" nunca se sobrepõem, a 375 e 390.
- K2. Item de comprimento (ônibus) entra no sorteio de referências junto com os outros.
- K3. Selo com espaço: "Tamanho · infinito".
- K4. A pessoa de 1,70 m sai em no máximo ~15% das rodadas (hoje 38%), e a mesma referência não sai em duas rodadas seguidas.
- K5. O alvo não pode ter sido referência (com o tamanho à mostra) na mesma partida, enquanto houver outro alvo possível. "Jogar de novo" começa um baralho novo, sem abrir com os últimos alvos da partida anterior.
- K6. No celular, evitar pares em que a menor silhueta fica com menos de ~20 px, quando houver outra referência possível.
- Estátua da Liberdade (tam-054) saiu: os 93 m contam o pedestal, e o desenho não o mostra na proporção certa.
- A variedade (só 15 alvos, muitos entre 1,2 e 2,5 m) só se resolve com mais silhuetas: decisão do dono.

### Reteste do QA, K1 a K6 (02/12)

Cópia do diretório de trabalho, com `public/scale` (26 silhuetas), build de produção na 3100. Sem prints. A 3000 do dono não foi tocada. `tsc`, build e `npm test` passam (`check-scale`: 22 testes). Scripts: `ui-scale06k` (32 ✓, 4 ✗, explicados no K5 e no K6) e `probe-06k` (6 ✓).

- **K1 ✓** Nenhuma sobreposição e nenhum rótulo cortado em 200 revelações a 375, 200 a 390 e 60 a 1280. A 375 e a 390, cada uma teve 51 com palpite quase certo, 55 a 63 com alvo abaixo de 40 px e 41 a 42 com alvo medido na horizontal. Também quadro a quadro, em 14 revelações animadas a 375.
- **K2 ✓** O ônibus aparece deitado (121×37 px a 375) e saiu com 11 alvos diferentes a 375. Na tela, "12 m" e "comprimento" ficam em duas linhas, e não "12 m de comprimento".
  - Observação (pelo código): a guia tracejada passa no teto do ônibus (3,69 m), e não nos 12 m. Pode confundir quem usa a guia como régua.
- **K3 ✓** "Tamanho · infinito", com 3,3 px antes do ponto.
- **K4 ✓** A pessoa sai em 10,3 a 10,4% na simulação (~20.000 rodadas por tamanho de partida) e em 7 a 8,5% na tela. Nenhuma referência repetida em seguida. O ônibus sai em 10 a 15%.
- **K5 ✓** Alvo que já foi referência na partida: 0% em partidas de 6 e 10 rodadas, e 6,9% nas de 15 (o Dev já avisou da 14ª e da 15ª). "Jogar de novo" nunca abriu com os 5 últimos alvos (23 partidas na tela). Na simulação, eles só voltam da 9ª rodada em diante.
  - Os 2 ✗ do K5 são do meu teste: ele cobrava 10 rodadas sem os últimos alvos, mais do que o K5 pede.
- **K6, com ressalva:** todo par sorteado tem 20 px ou mais com a régua em 80%. Na tela, a régua pode ficar entre 50% e 85%, e a menor silhueta às vezes fica abaixo de 20 px no tamanho real.
  - Abaixo de 20 px: 4 de 150 revelações a 375 e 5 de 150 a 390. O menor valor medido foi 14,3 px (ônibus → Charizard, a 375).
  - Sugestão: na revelação, voltar a régua a 80%, ou calcular o K6 com a régua em 50%.
- **Passada rápida ✓** a 375, 390 e 1280: soltar e Enter no controle não confirmam. 1,47× não tira vida; 1,55× e ÷1,55 tiram; 3,1× dá 0 pontos. Com 0 vidas, vem o fim. Sem rolagem e sem erro no console.

**Não refeito:** compartilhar, recorde, − e +, as outras teclas, reduzir movimento à parte e o card da home.

Aprovada pelo QA em 02/12/2026 (protótipo local), com a ressalva do K6.

## Painel do palpite (dono, 02/12; vale sobre a U1, a U2 e o item 2 do Produto)
Print do dono: `C:\Users\cguifernandes\OpenBot\Shared\Transfers\46655835-2154-4795-8930-736faa0feb5b\image.png`. É o painel do palpite, num cartão branco à direita do cartão roxo das silhuetas. Seguir o print: ordem, textos, cores e proporções.

- P1. **Cartão branco** (borda clara do projeto, cantos grandes), de cima para baixo:
  1. rótulo pequeno grape "SEU PALPITE PARA O Kyogre" (o nome não vai em maiúsculas);
  2. o palpite **ao vivo**, bem grande, em grape, fonte display: "0,85 m";
  3. a comparação com a referência: "1/1,4 do Lucario", "2× o Lucario", "igual ao Lucario";
  4. rótulo "COMPARADO AO Lucario" e 6 atalhos numa linha: **÷4, ÷2, igual, ×2, ×4, ×8**. Cada um põe o palpite naquele múltiplo da referência;
  5. rótulo "AJUSTE FINO": −, controle deslizante (trilho feito em lime, resto em grape, bolinha lime com borda ink) e +;
  6. embaixo do cartão, botão lime com sombra: **"Cravar 0,85 m"**, com o valor ao vivo.
- P2. **O número aparece ao vivo** (decisão do dono). Antes só aparecia na revelação. O tamanho real continua escondido até cravar.
- P3. **Computador:** silhuetas à esquerda (mais largas) e painel à direita (~330 a 360 px), com a mesma altura, em `max-w-7xl`. Acima do painel, à direita, o print mostra o pé de um cartão roxo com números em lime. Está cortado: a leitura é um placar como o do Mais ou Menos (sequência, recorde e vidas). [suposição; o dono confirma]
- P4. **Celular:** silhuetas em cima e painel embaixo, sem o vazio do print, compacto. O "Cravar" fica visível sem rolar a 390×844 e, se der, a 375×667. Toque de 44 px.
- P5. **Artigo certo:** "para o Kyogre", "para a Torre Eiffel", "da pessoa de 1,70 m", "ao/à".
- P6. **Revelação** no mesmo cartão branco: o palpite, o tamanho real, pontos, vida perdida, fonte e "Próxima".
- P7. Continuam: só o botão confirma, teclado, leitor de tela, movimento reduzido, `?video=1` e K1 a K6.

### QA do painel do palpite (02/12)

Cópia do diretório de trabalho com `public/scale` (26 silhuetas), build de produção na 3100, a 375×667, 390×844 e 1280×800, com toque e mouse emulados no Chrome. Sem prints. A 3000 do dono não foi tocada. `tsc`, build e `npm test` passam (`check-scale`: 24 testes).

Scripts: `ui-scale06p` (31 ✓, 6 ✗), `probe-06p` (3 ✓) e `ui-scale06k2` (33 ✓, 3 ✗). Dos 6 ✗ do primeiro, 3 são as falhas 1 e 2, e 3 (os atalhos) eram erro de leitura do teste: refeitos no `probe-06p`, passam. Dos 3 ✗ do último, 1 é a ressalva do K6 e 2 são o critério do K5 mais rígido que o pedido, como no reteste anterior.

**✗ Falhas (no celular)**
1. **390×844: o painel cresce 20 px enquanto se mexe no controle, com o ônibus como referência** (275 → 295 px). A comparação ("1/1,4 do ônibus urbano de 12 m") não cabe ao lado do número e quebra linha. Isso empurra o controle e o "Cravar".
   - Passo a passo: a 390, jogar até a referência ser o ônibus e levar o controle de uma ponta à outra.
   - Sugestão: no celular, dar linha própria à comparação ou reservar a altura.
2. **390×844: o painel encolhe 19 px na revelação** (275 → 256 px), em 45 de 45 rodadas. As silhuetas não mudam. A 375 e a 1280 não há pulo.
   - Causa provável: a revelação fica no mínimo de 256 px (`max-lg:min-h-64`), e o palpite ocupa 275 px.
3. **375 e 390: na revelação, o título corta o nome do alvo.** "SEU PALPITE PARA O Kyogre" mostra 26 dos 38 px do nome; com Rayquaza, 33 de 51. Aconteceu com os 14 alvos que saíram em cada tamanho.
   - Causa: o título fica em meia largura (`grid-cols-2`) com `truncate`.
   - Sugestão: no celular, título na largura toda, ou só "Seu palpite" ali.

**✓ Passou**
- **Atalhos:** os 6 dão o múltiplo exato no número, no "Cravar" e no leitor de tela, a 375 e 390 (toque) e a 1280 (mouse). Só o tocado fica com `aria-pressed="true"`, com borda grape e fundo track. Depois do −, nenhum fica marcado.
  - O "÷2 sem marca a 375" não se repetiu: com toque emulado, ele marcou.
- **Textos (26 itens):** o/a, do/da, ao/à e para o/para a certos em todos. O ônibus e a pessoa entram com minúscula.
- **Nomes longos:** nada sai do painel. Fora da falha 3, nenhum rótulo cortado.
- **1280:** silhuetas e painel com a mesma altura (527 px) em 45 rodadas, também na revelação, sem pulo.
- **Sem rolagem, "Cravar" sempre visível:** 45 rodadas por tamanho, 10 posições do controle em cada. Ele termina em 601 de 667 (375), 769 de 844 (390) e 719 de 800 (1280).
- **Teclado:** setas, Shift+setas, Home, End, + e −. Enter no controle não confirma. Tab passa pelos 6 atalhos, −, controle, + e Cravar, com anel de foco.
- **Leitor de tela:** atalhos com nome ("1/4 do Lucario", "2 vezes o Lucario") e grupo "Comparado ao Lucario". Na revelação, fala o tamanho real, a fonte, os pontos e as vidas.
- **Vidas, fim e vídeo:** 1,47× não tira vida; 1,55× e ÷1,55 tiram; 3,1× dá 0 pontos. Recorde salvo e no placar depois de recarregar. `?video=1` sem cabeçalho e sem rolagem. Sem erro no console.
- **K1:** 0 sobreposições e 0 rótulos cortados em 150 revelações a 375, 150 a 390 e 45 a 1280, e em 14 revelações animadas a 375.
- **K2 a K5:** o ônibus aparece deitado; selo com espaço; pessoa em ~10%; nenhuma referência repetida em seguida; alvo já visto como referência: 0% em partidas de 6 e 10 rodadas e ~7,5% nas de 15.

**Esqueleto, no build de produção**
- Fica na tela por 74 a 169 ms em 24 cargas isoladas (a 1ª pintura sai em 112 a 188 ms). Os 0,9 s do dev não se repetiram.
- Com CPU 4× mais lenta e rede de 1,6 Mbps: 0,65 a 2 s (6 cargas).
- A altura dele não é a do jogo: 544 × 491 px a 375 (a página rola 21 px nesse instante), 544 × 633 a 390 e 512 × 527 a 1280.
- Quatro cargas tiveram a 1ª pintura em 9 a 11 s: 2 com rede lenta a 375 e 2 normais a 390, logo depois delas. Não se repetiu nas 24 isoladas. Não achei a causa; suspeito do próprio teste.

**K6, ressalva:** abaixo de 20 px no tamanho real em 3 revelações a 375 e 1 a 390, de 150 em cada. O menor valor foi 16,7 px (Gengar → Gyarados).

**Alvos na horizontal no celular:** opinião do QA: dá para jogar, mas o Kyogre é o pior de comparar.
- Tamanhos medidos: Kyogre 45×21 px a 375 e 39×18 a 390; Wailord 110×61 e 125×69; Rayquaza 71×64 e 46×42.
- Compara-se a largura dele com a altura de uma referência em pé, e nada na tela diz isso antes da revelação. A pergunta antiga ("Qual é o tamanho de") saiu com o painel novo.
- Sugestão: mostrar a medida do alvo ("tamanho na Pokédex") já no palpite, sem o número.

**Observação:** "igual ao Lucario" aparece até ~5% de diferença, com o atalho "igual" sem marca.

**Não testado:** celular de verdade, Safari e Firefox, compartilhar nesta versão, tela de erro e o print do dono (o layout foi conferido pelo orquestrador).

~~Não aprovado: 3 itens, todos no celular.~~ Corrigidos: veja o reteste no fim do arquivo.

#### Reteste do painel (02/12)

Nova cópia do diretório de trabalho com `public/scale`, build de produção na 3100, a 375×667, 390×844 e 1280×800. Sem prints. A 3000 do dono não foi tocada. `tsc`, build e `npm test` passam (`check-scale`: 25 testes). Scripts: `ui-scale06q` (35 ✓, 3 ✗), `probe-06q` (3 ✓) e `ui-scale06k2` (32 ✓, 4 ✗).

1. **Altura ✓** Igual de ponta a ponta e na revelação, em 60 rodadas por tamanho (o ônibus saiu 10, 8 e 5 vezes): painel de 256 px a 375, 275 a 390 e 527 a 1280. A comparação usa até 2 linhas no celular e 1 no computador, sem corte.
   - Empire State Building nunca é sorteado. Para medir, pus no painel os textos dos 26 itens como referência (182 textos, de 1/12 a 12×): nada cortado e a altura não mudou.
2. **Título ✓** "SEU PALPITE" na revelação, sem corte, a 375 e 390.
3. **Medida ✓** ↔ ou ↕ com o texto certo embaixo dos dois, em uma linha, e o alvo com "?" até cravar. Os 18 itens que saíram foram vistos na tela; os 26 foram conferidos pela função do leitor de tela, contra o `itens.json` e a proporção do desenho. Na horizontal: Wailord, Rayquaza, Kyogre e o ônibus. O leitor de tela diz "na horizontal" ou "na vertical".
4. **Esqueleto ✓** Mesma altura do jogo (491, 633 e 527 px), sem rolar nem pular, em 6 cargas por tamanho, 3 delas com CPU 4× mais lenta.
5. **Passada rápida ✓** "Cravar" visível sem rolar. Os 6 atalhos marcam só o tocado. Na revelação, nem o Tab nem a árvore de acessibilidade do Chrome chegam ao painel escondido. O foco vai para "Próxima" e, na rodada nova, volta ao controle. Rótulos sem sobreposição nem corte em 100 revelações a 375, 100 a 390 e 30 a 1280, e em 14 animadas a 375.

- **✗ que são do teste:** 3 do esqueleto (o detector confundia o esqueleto novo com o jogo; refeito no `probe-06q`), 2 do K6 (contou o ícone ↕, de 12,5 px, como silhueta) e 2 do K5 (critério mais rígido que o pedido, como antes).
- **Observação:** entre cravar e o "Próxima" aparecer (~2 s), o foco fica na página, sem elemento focado.
- **Não refeito:** os px das silhuetas (K6), compartilhar, recorde, `?video=1` e navegador de celular de verdade.

Aprovado pelo QA em 02/12/2026 (protótipo local).
