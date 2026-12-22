# 14 — Nomes curtos e modos mais difíceis (dono, 22/12)

Pedido do dono: "troque o nome de todos para o nome sem detalhes, apenas o nome, por exemplo esse aqui só ônibus de dois andares, e acho que os modos ainda estão muito fáceis, tá caindo coisas muito óbvias."
Caminho: A (nomes) → Dev → QA. B (dificuldade) e os nomes repetidos → Produto (Fofinho) → spec → Dev → QA.

## A — Nomes sem detalhes

Regra: o nome que aparece no jogo é só o nome do item, sem parênteses, código de modelo, medida, lugar ou forma de medir. A forma de medir (altura, ombro, comprimento) e a fonte continuam onde já aparecem (linha "VIDA REAL"/medida e "Fontes"); só o `nome` muda.

Arquivo: `src/data/tamanho/itens.json` (o campo `nome`; ids, medidas, fontes e silhuetas não mudam).

| Hoje | Novo |
|---|---|
| Ônibus de dois andares (AEC Routemaster) | Ônibus de dois andares |
| Big Ben (Torre Elizabeth) | Big Ben |
| Ônibus urbano de 12 m | Ônibus urbano |
| Pessoa de 1,70 m | Pessoa |
| Geladeira duplex de 415 L | Geladeira |
| Caixa d'água de 1.000 L | Caixa d'água |
| Cavalo (no ombro) | Cavalo |
| São Bernardo (no ombro) | São Bernardo |
| Elefante-africano (no ombro) | Elefante-africano |
| Pastor-alemão macho (no ombro) | Pastor-alemão |
| Baleia-jubarte (máximo) | Baleia-jubarte |
| Baleia-azul (máximo) | Baleia-azul |
| Girafa (máximo) | Girafa |
| Tubarão-branco (máximo estimado) | Tubarão-branco |
| Orca macho | Orca |
| Gato doméstico | Gato |
| Carro popular | Carro |
| Caminhão leve | Caminhão |
| Piano vertical | Piano |
| Roda de bicicleta de 26 polegadas | Roda de bicicleta |
| Avião Cessna 172 | Cessna 172 |
| Boeing 737-800 | Boeing 737 |
| Tiranossauro Sue (esqueleto do Field Museum) | Tiranossauro |
| Farol da Barra (Salvador) | Farol da Barra |
| Estátua Gundam em Yokohama | Estátua do Gundam |
| XXXG-00W0 Wing Gundam Zero | Wing Gundam Zero |
| XXXG-01D Gundam Deathscythe | Gundam Deathscythe |
| OZ-13MS Gundam Epyon | Gundam Epyon |
| Kaiju No. 10 (forma gigante) | Kaiju No. 10 |
| Mt. Lady (forma gigante) | Mt. Lady |

- A1. Os nomes da tabela mudam em todo lugar onde aparecem (cartas, quadro, fim de partida, texto e imagem de compartilhar, `aria-label`). Textos que montam frases com o nome (`scalePhrases.ts`) continuam com gramática certa (artigo, gênero).
- A2. **Ficam para o Produto (seção C):** "Estátua da Liberdade (sem pedestal)" e "VF-1 Valkyrie (modo Battroid / modo caça)", porque viram nomes repetidos com tamanhos diferentes. Até a decisão, não mexer nesses 3.
- A3. Teste novo em `scripts/`: nenhum `nome` com `(`, `)`, medida (`m`, `L`, `polegadas`) ou código tipo `XXXG-`; nenhum nome repetido.
- A4. Nada muda em recorde e partidas salvas (as chaves são ids).

## B — Modos mais difíceis (Produto)

"Está caindo coisa muito óbvia." Depois da spec 10 (MAX_RATIO 4, NEAR_SHARE 0,25), a mediana do Cravar é 2,06× e 34% das rodadas passam de 2,5×. Números pela simulação `analises\dificuldade-modos.mjs` (só leitura; 20.000 rodadas por variante; banco de hoje com silhueta e fonte). "Óbvio" aqui é a diferença grande (acima de 2,5×); é uma medida do sorteio, não de jogadores. [suposição] Confirmar com partidas reais depois do ajuste.

Decisões:
- B1. `MAX_RATIO` 4 → **3** (`scale.ts`). Vale no Cravar e no alargamento do "Qual é maior?". O Empilhar não usa esse teto.
- B2. `NEAR_SHARE` 0,25 → **0,4** (referência a até 1,5× do alvo em 40% das rodadas do Cravar).
- B3. "Qual é maior?" pela sequência de acertos (`gapOf` em `scaleModes.ts`):
  - 0 a 4 acertos: 1,5–4× → **1,3–3×**
  - 5 a 9: 1,25–2,5× → **1,2–2×**
  - 10 ou mais: 1,1–1,6× → **1,1–1,5×**
  - O alargamento para no teto de B1 (3×) e no piso de 1,05× como hoje.
- B4. Empilhar: `MIN_COPIES` 3 → **5** (sai a resposta de 3 e 4 cópias, que se conta de olho). Teto de 30, "Quase" de até 2 e o resto ficam iguais.
- B5. Empilhar: a lista de alvos do modo é **todo item de alvo**, sem o teto de B1 (o Empilhar não tem teto de par). Sem isso, os 7 itens da tabela abaixo saem também do Empilhar.

Efeito medido (hoje → depois):

| Medida | Hoje | Depois |
|---|---|---|
| Cravar: mediana | 2,06× | 1,68× |
| Cravar: até 1,5× | 25% | 40% |
| Cravar: acima de 2,5× | 34% | 14% |
| "Qual é maior?" 0 a 4 acertos: mediana | 2,40× | 1,98× |
| "Qual é maior?" 0 a 4 acertos: acima de 2,5× | 46% | 24% |
| "Qual é maior?" 5 a 9 acertos: mediana | 1,68× | 1,57× |
| Empilhar: mediana de cópias | 9 | 12 |
| Empilhar: respostas de 3 a 5 cópias | 26% | 9% |
| Empilhar: alvos com par | 61 de 82 | 63 de 87 |

(Empilhar "hoje" usa a lista atual de 82 alvos; "depois" usa a lista de B5, de 87. Com B5 e sem B4 (mínimo 3), a mediana seria 10 e 25% das respostas ficariam em 3 a 5.)

Itens sem par e o que fazer:
- **Cravar e "Qual é maior?" (B1)**: 7 alvos sem referência possível (hoje são 5): Torre Eiffel, Tokyo Tower, Tokyo Skytree, Burj Khalifa, Taipei 101, Shanghai Tower e Empire State Building. Saem desses dois modos e seguem no Empilhar (B5), onde têm par. Para voltarem ao Cravar, falta um item de anime entre um terço e três vezes o tamanho deles: pedir ao Bonitinho (conferir com `canPair`).
- **"Qual é maior?" na faixa 1,1–1,5× (B3, 10 ou mais)**: Titã Fêmea, Onix e Steelix não têm par nessa faixa. Ficam fora só dessa faixa; o alargamento e as outras faixas cuidam deles.
- **Empilhar (B4)**: 24 alvos sem par (hoje 21): Wailord, Rayquaza, Kyogre, Pikachu, Bola de futebol, Garrafa de vinho, Violão, Pinguim-imperador, Cavalo, Piano vertical, São Bernardo, Carro popular, Kombi, Caminhão leve, Orca macho, Baleia-jubarte, Avião Cessna 172, Baleia-azul, Boeing 737-800, Squirtle, Pastor-alemão macho, Fusca, Tubarão-branco e Gato doméstico. Ficam fora só do Empilhar; seguem no Cravar e no "Qual é maior?" se tiverem par lá.
- Testes: `scripts/check-scale.mjs` com 3× (lista de sem par de B1), a faixa nova de `gapOf` e o mínimo de 5 cópias.

## C — Nomes repetidos (Produto)

Decisão: **tirar o item repetido** e manter o nome sem detalhe. Dois nomes iguais com tamanhos diferentes confundem quem lê o nome (e a regra A3 proíbe nome repetido).

- C1. **Estátua da Liberdade**: fica a de 93 m (com pedestal, a medida do monumento inteiro). Sai do banco "Estátua da Liberdade (sem pedestal)" (46,05 m). [suposição] É a medida que quem pensa no nome costuma ter em mente; confirmar com o dono.
- C2. **VF-1 Valkyrie**: fica a forma Battroid (12,68 m). Sai a forma caça (3,84 m). [suposição] Battroid é a forma mais conhecida do robô; confirmar com o dono.
- C3. Se o dono quiser manter os dois itens, a alternativa é um nome curto diferente aprovado por ele. Sem essa aprovação, vale C1 e C2.
- C4. O teste A3 (nome sem parênteses e sem repetição) passa a valer com essas duas saídas.

## D — Pendente de AE (08-tela-nova.md)
O Dev já está tirando o "Trocar de modo" do fim de partida; o QA testa junto.

## E — Título fixo de cada modo (dono, 22/12)

Pedido do dono: "trocar o título dos jogos para Crave o tamanho, Qual dos dois é maior? e pense em nome para o empilhe". Hoje o título da rodada é uma pergunta com os nomes ("Quantos Dragonairs empilhados dão um Farol da Barra?").

- E1. O título grande da rodada (`RoundTitle.tsx`, `questionOf` / `MODE_TITLE` em `scaleTexts.ts`) passa a ser **fixo por modo**, sem nomes de itens:
  - Cravar: **"Crave o tamanho"**
  - Qual é maior?: **"Qual dos dois é maior?"** (já é assim; fica)
  - Empilhar: **"Empilhe até o topo"** (nome escolhido pelo orquestrador; o dono pode trocar)
- E2. Sem parte em `grape` (S1 continua). Uma linha só, sem quebrar (W5 continua); como o texto é curto, o nome curto do celular pode ser o mesmo.
- E3. As abas de modo ("Cravar", "Qual é maior?", "Empilhar") não mudam.
- E4. O leitor de tela continua sabendo os itens da rodada: o `aria-label` do quadro e o `srRound` seguem com os nomes.
- E5. Testes de título em `scripts/check-scale*.mjs` atualizados para os 3 textos fixos.

### C1 revisto (orquestrador, 22/12)
O Dev achou que a Estátua de 93 m (tam-054) não tem silhueta e não é jogável; a única jogável é a sem pedestal (tam-123, 46,05 m). Decisão: **opção (b)**: tam-123 fica com o nome "Estátua da Liberdade" (a linha de medida continua dizendo "altura sem pedestal") e tam-054 sai do banco. O teste A3 fica sem exceções.

## QA (22/12/2026)

Testado pelo bot de QA em 22/12/2026: build de produção (cópia do projeto em `next start` na 3100; o `next dev` do dono na 3000 não foi tocado). `tsc`, `npm test` (check-scale 35 ok, check-scale-modes 52 ok) e `npm run build` passam. Dados conferidos com os próprios módulos do jogo (`scale.ts`, `scaleModes.ts`, `scaleTexts.ts`, `scalePhrases.ts`): 20.000 rodadas por modo e todas as frases montadas com os 30 itens. Tela: partidas até o fim nos 3 modos em 1280×800, 1440×900, 360×780, 375×667, 390×844 e 844×390. Sem prints.

| Item | Resultado |
|---|---|
| A: os 30 nomes | ✓ Os 30 nomes novos estão no `itens.json`, nenhum nome antigo ficou (nem em texto do código, só em comentários). Cartas, quadro, pílulas, `aria-label` e o leitor de tela mostram os nomes novos (ex.: "Escolher Tiranossauro", "Referência: Carro", "Pessoa"). |
| A: medida | ✓ "altura no ombro" (Cavalo, São Bernardo, Elefante-africano, Pastor-alemão), "comprimento máximo"/"altura máxima" (Jubarte, Baleia-azul, Girafa, Tubarão-branco) e "altura sem pedestal" (Estátua da Liberdade) continuam. |
| A: pílula da Pessoa | ✓ No Cravar, antes da resposta a pílula diz só "Pessoa"; o "1,7 m" aparece só na revelação (375 e 1280). |
| A: compartilhar | ✓ Texto e imagem sem nome de item (a imagem só recebe números). |
| A1: frases com o nome | ✗ 3 problemas, abaixo. |
| A3: teste novo | ✓ Sem parêntese, medida ou código `XXXG-`/`OZ-` em nenhum nome, sem nome repetido (102 itens). "Gundam RX-78-2" e "VF-1 Valkyrie" ficam, pois não estão na tabela. |
| B1/B2: Cravar | ✓ Nenhum par acima de 3×, sempre um de cada mundo. Mediana 1,66×, 40% até 1,5× e 13% acima de 2,5× (a spec previa 1,68×, 40% e 14%). |
| B3: Qual é maior? | ✓ 100% dentro da faixa de cada sequência: 0 a 4 → 1,3–3× (mediana 1,98×), 5 a 9 → 1,2–2× (1,56×), 10+ → 1,1–1,5× (1,29×). |
| B4/B5: Empilhar | ✓ 5 a 30 cópias, mediana 14; 63 alvos com par de 87. Os 7 prédios altos (Torre Eiffel, Tokyo Tower, Tokyo Skytree, Burj Khalifa, Taipei 101, Shanghai Tower, Empire State) saem no Empilhar e nunca no Cravar nem no Qual é maior?, nem como referência. |
| C: repetidos | ✓ Uma "VF-1 Valkyrie" (tam-029, 12,68 m, Battroid) e uma "Estátua da Liberdade" (tam-123, 46,05 m, "altura sem pedestal"). tam-030 e tam-054 fora. Nenhum nome repetido. |
| E: título fixo | ✓ "Crave o tamanho", "Qual dos dois é maior?" e "Empilhe até o topo", uma linha e sem roxo nos 6 tamanhos, iguais da 1ª à 2ª rodada. Abas "Cravar", "Qual é maior?" e "Empilhar" sem mudança. O leitor de tela ainda ouve os itens (ex.: "Quantos pianos empilhados dão um Milotic?", "Qual é o tamanho do Groudon? Referência: Pessoa…"). |
| A4: recordes e partidas salvas | ✓ Com recordes antigos gravados (7, 5 e 4) e lixo citando tam-030 e tam-054 nas chaves do Tamanho, os 3 modos abrem sem erro e mostram 7, 5 e 4. Uma partida nova mantém o recorde 7 e conta 13 partidas. O jogo não grava id de item no aparelho. |

Problemas do A1 (passo e o que se vê):
1. **Plural com o detalhe antigo** (`PLURAL` em `articles.ts`): tam-150 "gatos domésticos", tam-115 "carros populares", tam-117 "caminhões leves". No Empilhar deitado (844×390) apareceu "Quantos gatos domésticos empilhados dão um Lucario?", os botões "5/10/15/20 gatos domésticos" e "Lucario e 7 gatos domésticos, desenhados com a mesma altura". Nas frases do resultado: "São 26 gatos domésticos para dar um Milotic." Os outros 2 saem pela mesma função (`pluralOf`: "Quantos carros populares empilhados", "Quantos caminhões leves empilhados"); não caíram na tela durante o teste.
2. **"cessna 172" com minúscula** (tam-122 ainda está em `COMMON`): "Qual é o tamanho do cessna 172?" no leitor de tela e "do cessna 172" nas frases.
3. **Nome curto "T. rex Sue"** (tam-152 em `SHORT`): o celular e as pílulas curtas ainda mostram o "Sue" que saiu do nome. Menor: "Tiranossauro" com maiúscula no meio da frase ("maior que o Tiranossauro"), diferente de "a girafa" e "o cavalo".

**Reprovada pelo QA em 22/12/2026:** só o A1 (os 3 pontos acima). B, C, E e A4 aprovados.

## QA: reteste A1 (22/12/2026)

Reteste do A1 depois da correção em `articles.ts`. Feito pelo bot de QA em 22/12/2026 com o build de produção (cópia em `next start` na 3100; a porta 3000 não foi usada). `tsc`, `npm test` e `npm run build` passam. Os textos foram conferidos de 2 formas: com os módulos do jogo, em 36.000 rodadas com todas as frases, perguntas e botões; e na tela, com partidas até o fim nos 3 modos e 6 tamanhos (1280, 1440, 360, 375, 390 e 844×390). Sem prints.

| Item | Resultado |
|---|---|
| Plurais | ✓ "gatos", "carros" e "caminhões". Na tela: "Quantos gatos empilhados dão um Satoru Gojo?", "Quantos gatos empilhados dão um Lancelot?". Nenhum "domésticos", "populares" ou "leves" em `PLURAL`, `SHORT`, `SHORT_PLURAL` nem nas frases. |
| "do Cessna 172" | ✓ Com maiúscula: "o Cessna 172" / "do Cessna 172" (saiu do `COMMON`). |
| "o tiranossauro" | ✓ Com minúscula no meio da frase: "O Barba Branca é 2,7 m maior que o tiranossauro." Na ficha, "Tiranossauro". |
| Sem "T. rex Sue" | ✓ O nome curto é "Tiranossauro", sem "T. rex" nem "Sue" em lugar nenhum. |
| Varredura dos curtos (`SHORT`) | ✓ Nenhum curto igual ao nome, todos mais curtos que o nome, todos os ids existem. Nenhum nome no celular passa de 20 letras. |
| Varredura dos plurais | ✓ Todo item que sai no Empilhar (57) tem plural. Nenhum artigo trocado ("o a", "do a" etc.) nem "1 …s" errado nas frases, perguntas e botões (os achados "1 Lapras", "1 Gyarados" e "1 ônibus de dois andares" são nomes que não mudam no plural). |
| Título visível | ✓ O título continua "Empilhe até o topo"; a pergunta com os nomes fica só no aviso do leitor de tela. |
| Regressão de B, C, E e A4 | ✓ Os mesmos números do teste anterior. Cravar: mediana 1,66×, máximo 3×. Qual é maior?: 100% na faixa. Empilhar: 5 a 30 cópias, mediana 14. Uma Valkyrie e uma Estátua da Liberdade. Títulos e abas fixos. Nenhum nome antigo na tela; console limpo. |

Observação (não reprova): no Empilhar, o "Ônibus de dois andares" tem nome curto "ônibus de 2 andares" e plural curto só "ônibus". Na frase curta do resultado no celular, ele vira "ônibus" e pode ser confundido com o ônibus urbano. Os botões e o aviso do leitor de tela usam o nome inteiro ("5 ônibus de dois andares").

**Aprovada pelo QA em 22/12/2026** (A1 corrigido; A, B, C, E e A4 aprovados).
