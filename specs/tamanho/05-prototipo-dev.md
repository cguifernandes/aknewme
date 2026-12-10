# Modo Tamanho: o protótipo local (Dev, 01/12/2026)

Branch local `prototipo/tamanho` (sem commit, push nem deploy). Para abrir: `npm run dev` e depois `http://localhost:3000/scale`. Para gravar vídeo sem o cabeçalho: `/scale?video=1`.

## Arquivos

- **Dados:** `src/data/tamanho/itens.json` (cópia de `specs/tamanho/itens.json`; se a lista mudar, copie de novo) e `src/data/tamanho/index.ts`.
  - O ônibus (`tam-058`) mede comprimento: entra só como referência, escrito "12 m de comprimento".
- **Regras:** `src/lib/scale.ts`, com pontos, vidas, controle log, sorteio, referência, compartilhar e recorde. Os textos ficam em `src/lib/scaleTexts.ts`.
- **Telas:** `src/components/scale/` (`ScaleGame`, `ScaleBoard`, `ScaleSlider`, `ScaleEnd`, `Silhouette`) e `src/app/scale/` (com `noindex` e fora do sitemap).
- **Home:** `src/components/ScaleCard.tsx` em "Mais jogos". A grade passou de `lg:grid-cols-2` para `lg:grid-cols-3`.
- **Cartão de imagem:** `src/app/api/scale-card/route.tsx`. Recebe só números e os 3 quadradinhos, sem texto livre.
- **Controle maior:** utilidade `slider-lg` em `globals.css`, com 44 px de toque e bolinha de 28 px. Em `og.ts` entrou `OG.danger`.
- **Testes:** `scripts/check-scale.mjs`, no `npm test`.

## O que entra no jogo

- **Alvos:** os 45 itens de anime, todos medidos em altura.
- **Referências:** 13 itens do mundo real, incluindo o ônibus e a pessoa de 1,70 m (referência do projeto).
- **Fora:** Monte Fuji e Everest, acima de 1 000 m, o teto do controle.
- **Confirmação:** nenhum item tem `confirmado`. Pela decisão 8, todos entram com a confiança à mostra. `REQUIRE_CONFIRMED` volta para `true` antes de qualquer deploy.

## Escolhas do Dev (o dono ajusta no teste)

- **Referência:** sempre do mundo real, pelo menos 2× maior ou menor que o alvo. A bolinha começa no tamanho da referência.
- **Revelação:** acontece no cartão do alvo, que vira uma régua em escala log com três elementos: a referência apagada, o palpite tracejado e o alvo. O alvo cresce ou encolhe do palpite até o real.
- **Coração:** sai quando os pontos aparecem.
- **Fim:** depois da última vida, o botão vira "Ver resultado".
- **Leitura ao vivo do palpite:** segue a regra do 04, seção 1.3, com inteiro a partir de 10 m. Por isso, "23,5 m" aparece como "24 m".

## Não verificado

- O navegador não foi aberto, nem a 375, 390 e 1280 px. Não foram medidos: a falta de rolagem, o tempo de rodada (A11), o arrastar e soltar no toque e o cartão de imagem. Fica para o QA.
- `npm run build` não rodou (A9 pede; pela regra do Dev, roda só `tsc` e `npm test`).

## QA (01/12)

Testado pelo bot de QA: cópia do diretório de trabalho (branch `prototipo/tamanho`, sem trocar de branch), build de produção na 3100, 375×667, 390×844 e 1280×800, toque e mouse emulados no Chrome. Sem prints. `ui-scale`: 42 ✓, 1 ✗; mais `probe-grow` e `probe-card`.

A9: `tsc`, `npm test` (check-scale: 11 testes), `npm run check:data` e `npm run build` passam.

**✗ Falhas**
1. **A14: o cartão de imagem não é gerado.** `GET /api/scale-card?n=1&r=6&p=272&s=2&b=2&g=🟩🟨🟥` derruba a conexão.
   - No log do servidor: `Expected <div> to have explicit "display: flex" or "display: none" if it has more than one child node` (Satori).
   - Efeito: no celular, "Compartilhar" manda só o texto, sem a imagem 1080×1350 (`files: []`).
   - Arquivo: `src/app/api/scale-card/route.tsx`. Os `<div>` sem `display: "flex"` estão nas linhas 48, 54, 55, 67 e dentro de `stat()`; pôr `display: "flex"` em todos resolve o aviso do Satori.
2. **A13 a 375 e 390: em parte dos alvos, a silhueta não cresce na revelação e fica na altura errada da régua.**
   - Com as formas largas ("criatura": Gamabunta de 17 m, Kurama de 100 m), a silhueta do alvo fica presa pela largura máxima (`maxW / 2` = 52 px). Ela mostra 47 px de altura tanto no palpite quanto no real, sem animar, e não fica na altura do tamanho real na "escala comprimida".
   - A 1280, e nas formas altas no celular (Armored Titan), anima de 59 → 71 px.
   - Passo a passo: a 375, jogar até sair um alvo "criatura" e palpitar ⅓ do real.
   - Sugestão: no celular, deixar a largura acompanhar a altura (ou um `maxWidth` maior para a silhueta do alvo).

**✓ Passou**
- **A1, A2:** a partida roda até acabar as 3 vidas. A rodada mostra a referência (nome e "Altura 634 m"), o alvo (nome, silhueta e "?"), o palpite ao vivo e, na revelação, o real, a confiança, a fonte, os pontos e as vidas.
- **A3 e A4:** acerto exato dá +100. 1,9× dá +54 e não tira vida. 2,1× (ou ÷2,1) dá +46/47, tira 1 vida, mostra "−1 vida" e zera a sequência. Bate com a fórmula.
- **A5:** 47 rodadas seguidas a 1280 dão 45 alvos distintos nas 45 primeiras (todo o banco). A 46ª não repete a 45ª. A referência é sempre pelo menos 2× diferente do alvo.
- **A6:** o recorde fica em `aknewme.scale` e aparece depois de recarregar, no card da home ("Recorde 2"). O fim mostra "Novo recorde!".
- **A7 (texto):** `Tamanho · 6 rodadas · 272 pts · recorde 2` + os quadradinhos + `/scale`, sem nome nem metros. Pelo código, a rota da imagem só aceita números e os 3 quadradinhos.
- **A12:** sem rolagem e sem rolagem lateral nos 3 tamanhos (página com a altura da tela). Referência, alvo e controle cabem no mesmo quadro.
- **Controle:**
  - Toque (375/390) e mouse (1280): tocar na barra longe da bolinha só move. Arrastar a bolinha e soltar confirma.
  - Teclado: seta +1, Shift+seta +10, Home = 0,1 m, End = 1.000 m, Enter confirma.
  - `aria-label` "Seu palpite em metros" e `aria-valuetext` em metros ("637 metros").
- **Revelação:** do soltar ao "Próxima", 2,0 s. Com reduce-motion, o real aparece na hora, a silhueta não anima e o "Próxima" já está pronto.
- **A11 (estimado):** o sistema gasta ~2 s da revelação. O gesto simulado levou ~0,7 s; com uma pessoa lendo e arrastando (~4–8 s), a rodada fica em ~7–11 s. Não dá para cronometrar uma pessoa no Chrome sem tela.
- **`/scale?video=1`:** sem o cabeçalho e sem rolagem a 390.
- **Home:** o card "Tamanho" está em "Mais jogos", entre o Mais ou Menos e os Desafios anteriores; 3 colunas a 1280 e 1 no celular.
- **A10:** nos arquivos comuns, só entram o card, a grade `lg:grid-cols-3`, `OG.danger`, a utilidade `slider-lg` e o `check-scale` no `npm test`. Nada nos outros modos.
- **A15:** nenhum texto da interface usa "Size Up". Observação: a nota da fonte do Onix (`tam-032`) diz "lida no PokéSize Up" e aparece na revelação a partir de 640 px. É o nome do site da fonte, mas lembra o jogo de inspiração; o Produto decide se troca o texto da nota.

~~Não aprovado: 2 itens (cartão de imagem; silhueta presa pela largura no celular).~~ Corrigido: veja o reteste abaixo.

## Correções do QA (01/12, Dev, sem novo QA)

1. **A14:** em `route.tsx`, todo `<div>` ganhou `display: "flex"`, como o Satori exige. Pedido direto à rota num `next dev` temporário na 3201, derrubado em seguida: `GET /api/scale-card?n=1&r=6&p=272&s=2&b=2&g=🟩🟨🟥` responde 200, `image/png`, 1080×1350. O "Compartilhar" no celular não foi testado no aparelho.
2. **A13:** na revelação, a silhueta do alvo e a da referência apagada usam `keepHeight`. A altura é sempre a da régua, e só a largura estreita quando passa do limite. O limite do alvo subiu de `maxW/2` para `maxW·2/3`: 69 px no celular e 100 px a partir de 640 px. A criatura larga agora cresce e encolhe como as formas altas, um pouco mais estreita quando é grande.
3. **A15:** a fonte do Onix (`tam-032`) passou a ser a tabela da PokemonDB ("Altura da Pokédex, lida na PokemonDB."), a mesma dos outros Pokémon. A troca foi feita em `specs/tamanho/itens.json` e na cópia em `src/data/tamanho/`. Novo teste no `check-scale` (12 testes): nenhum nome, nota ou fonte cita "Size Up".

### Reteste do QA (01/12)
Nova cópia do diretório de trabalho (`prototipo/tamanho`), build na 3100. `ui-scale` (essencial): 35 ✓; `probe-grow2`: 4 ✓.
- **A14:** `/api/scale-card` devolve um PNG de 1080×1350 (58 KB). A imagem mostra o logo, "Tamanho · partida N", os pontos, as rodadas, a sequência, o recorde e os quadradinhos, sem nome do alvo nem tamanho. No celular (375 e 390), "Compartilhar" manda 1 arquivo `image/png` junto do texto.
  - Observação, só visual: o rodapé "Qual é o tamanho? aknewme.com/scale" quebra em 2 linhas, com "scale" sozinho na segunda.
- **A13:** as criaturas e formas largas crescem e encolhem na revelação a 375 e 390. Gyarados com palpite de ⅓: 48 → 61 px. Rayquaza com 3×: 75 → 62 px. Dragonite com ⅓: 35 → 48 px. Todas em cerca de 14 passos.
- **A15:** nenhum arquivo de `src/` cita "Size Up".
- **Essencial:** 3 vidas (1,9× não tira; 2,1× tira e zera a sequência), toque (tocar na barra só move; arrastar e soltar confirma) e sem rolagem a 375, 390 e 1280.

Aprovado pelo QA em 01/12/2026 (protótipo local).

## Versão da spec 06 (02/12, Dev, sem QA)

- **Feito:** um cartão em `max-w-7xl`, régua linear única, alvo ao vivo, câmera que se afasta (80%, com histerese de 50% a 85%), slider relativo (1/12 a 12×), − e + de ×1,1 e confirmação só no botão. Par de até 10× sem mínimo, vida acima de 1,5× e zero pontos em 3×.
- **Encaixar silhuetas:** pôr o arquivo e a linha em `specs/tamanho/silhuetas/silhuetas.json` e rodar `npm run silhouettes`. O script copia só o que está na lista para `public/scale/`, copia o `itens.json` e gera `src/data/tamanho/silhuetas.json`.
- **`REQUIRE_SILHOUETTE=true`** (`src/lib/scale.ts`): 15 alvos, todos Pokémon, com 10 a 15 referências possíveis cada. As referências são os outros Pokémon e a pessoa de 1,70 m (forma do projeto). As 4 torres nunca aparecem: passam de 10× de todos os alvos.
- **Escolhas do Dev:**
  - Quando cabe no par, a pessoa de 1,70 m sai em pelo menos 1 de cada 3 rodadas.
  - A referência que ainda ia sair como alvo vai para o fim do baralho, porque já mostrou o tamanho. Com só 15 alvos, isso ainda pode dar a resposta de uma rodada seguinte.
  - A régua depende da proporção do desenho do alvo (um desenho largo afasta mais), nunca do tamanho real. Por isso a U-V5 vale ao pé da letra só entre alvos que cabem pela altura.
  - A altura da área muda com a tela, para caber sem rolar. A 1280×800 fica abaixo dos 320 px da U1, porque a U8 não somava o painel. Em telas de até 900 px de altura, o título só existe para o leitor de tela.
- **Antes de qualquer deploy ou commit:** 15 silhuetas são contorno de arte oficial (só teste local) e estão em `public/scale/`, que o git não ignora. Burj Khalifa e Taipei 101 estão sem origem no json.
- **Verificado:** `npx tsc --noEmit` sem erros e `npm test` com saída 0 (`check-scale`: 19 testes, com a chave ligada e desligada). `GET /scale` e uma silhueta respondem 200 no `npm run dev` do dono.
- **Não verificado:** nada foi aberto no navegador (silhueta ao vivo, câmera, toque, linhas e textos da revelação, rolagem a 375, 390 e 1280).

## Correções K1 a K6 (02/12, Dev, sem novo QA)

- **K1** (`ScaleBoard.tsx`): a posição dos dois rótulos é calculada junta. O da linha mais alta fica acima dela e o da mais baixa, embaixo; perto do chão, empilham. No alvo medido na horizontal, um rótulo por linha de texto, no topo da vaga.
- **K2:** o ônibus entra no sorteio de referências como os outros.
- **K3:** `whitespace-pre` no "· infinito".
- **K4, K5 e K6:** `drawRound` e `pickReference`, em `src/lib/scale.ts`. A memória da partida (baralho, referências mostradas, últimos 5 alvos) fica em `Draw`.
  - A pessoa tem 12% de chance quando cabe no par.
  - A referência prefere quem não gasta um alvo que ainda vai sair: itens do mundo real e alvos que já saíram.
  - Quando o baralho acaba (15 alvos), a conta de referências mostradas recomeça, porque todos já foram revelados.
  - K6 usa a vaga medida pelo QA a 375 (151×203) e o lado maior da menor silhueta, no tamanho real, com a régua em 80%.
- **Simulação (~20.000 rodadas por tamanho de partida):**

| Partida | Pessoa | Ônibus | Alvo já visto como referência |
|---|---|---|---|
| 6 rodadas | 10,2% | 14,5% | 0% |
| 10 rodadas | 10,7% | 12,0% | 0% |
| 15 rodadas | 9,9% | 10,1% | 0% até a 13ª, 21% na 14ª, 83% na 15ª |

- **Verificado:** `npx tsc --noEmit` sem erros; `npm test` com saída 0 (`check-scale`: 22 testes). K1 e K3 não foram vistos no navegador.
- **Acabamentos depois do reteste (02/12, sem novo QA), em `ScaleBoard.tsx`:** na revelação, a régua ignora a histerese e volta a 80% para a maior entre referência, palpite e real. A guia tracejada some quando a referência é medida na horizontal (`isWide`). `npx tsc --noEmit` sem erros; `npm test` passa.

## Painel do palpite (spec 06, P1 a P7) — 02/12

- Cartão branco em `ScalePanel.tsx` (palpite e revelação) e placar em `ScaleHud.tsx` (sequência, recorde e vidas).
- O número aparece ao vivo. Os atalhos dão o múltiplo exato da referência. De 1 a 10 m o palpite agora tem 2 casas ("3,48 m").
- Comparação e artigos em `scaleTexts.ts`; os nomes femininos e os comuns estão em `src/data/tamanho/articles.ts` (o `npm run silhouettes` não mexe ali). Item novo feminino precisa entrar nessa lista.
- Celular: painel embaixo das silhuetas, sem o espaço vazio. O cálculo K6 (`phonePx`) usa uma vaga de 151 × 131 px; a altura é estimativa.
- Não conferido no navegador: alturas a 390×844, 375×667 e no computador, foco e toque.

### Correções do QA do painel — 02/12

- Altura: a linha do palpite tem altura fixa no celular (a comparação longa usa 2 linhas ao lado do número). Na revelação, o painel do palpite fica invisível no lugar e segura a altura.
- Revelação no celular e no tablet: só "Seu palpite", sem o nome.
- Medida e eixo (↔ ou ↕) embaixo da referência e do alvo, desde o palpite; também no leitor de tela.
- Esqueleto (`ScaleSkeleton.tsx`): os próprios cartões, invisíveis, dão a altura.
- Não conferido no navegador.

## Versão 07: vida real e 3 modos — 02/12 (Dev, sem QA)

- **Código:** `src/lib/scaleModes.ts` (modos e sorteios), `scalePhrases.ts` (frases), `ScaleGame.tsx` (partida e seletor), `CravarGame`, `CompareGame`, `StackGame`, `Pile`, `boardKit` e `revealParts`.
- **Banco:** 48 itens, 46 alvos (15 anime, 31 vida real). Ônibus e pessoa só de referência, porque o nome diz o tamanho.
- **Sorteio:** mundo (50/50), depois a faixa que menos saiu na partida, depois o item. A referência difere mais de 1,5× do alvo em 85% das rodadas. Em partidas muito longas o anime acaba antes (~44% em 25 rodadas).
- **Desvio no Empilhar (aprovado, spec 07, V9):** a T3 pede o alvo no tamanho real ao lado da pilha, na mesma escala. Assim bastaria igualar as alturas e a resposta sairia do desenho. Até confirmar, o alvo tem o tamanho que o palpite diz, como no Cravar.
- **Pilha:** um elemento só, com a silhueta repetida na máscara em qualquer quantidade (T8, item 6). Não há silhueta esticada acima de 30.
- **Empilhar mostra a medida de quem empilha** (T3), apesar da U-M6.
- **Qual é maior?:** par misto em ~83% das rodadas; o teto da diferença também aperta (10×, 6×, 3×). "Mesma medida" é o mesmo eixo do desenho (tamanho na Pokédex deitado com comprimento).
- **Notas do itens.json** saíram da revelação: a frase ocupa o lugar e as notas novas são anotações de pesquisa.
- **Item novo:** entra pelo silhuetas.json. Para ser empilhado, precisa do plural em `articles.ts`.
- **Não conferido no navegador:** nada desta versão.

### Ajustes antes do QA — 02/12

- Chave repetida (tam-059): vinha do esqueleto, que usa a pessoa nos dois lados do `ScaleBoard`. A chave agora é a posição. O banco não tem item repetido.
- Referências: em 35% das rodadas fora do "quase igual", a diferença é de mais de 3×.
- Empilhar: a faixa da resposta (2 a 4, 5 a 10, 11 a 25, 26 a 100) que menos saiu na partida vem primeiro, e só é alvo quem recebe 5 cópias ou mais de alguém. Saíram como alvo Kyogre, Pikachu, garrafa de vinho, mesa de pingue-pongue, Mobi e Kombi.
- Qual é maior?: `disabled-full` nas duas silhuetas; lime só na certa ("Acertou!" ou "Maior"), danger só na errada ("Errou"), branco enquanto o resultado não sai.
- Não conferido no navegador.

### Sempre anime × vida real — 02/12

Regra, 70 silhuetas e medições: fim de `07-mais-diversao.md`, "Dev: anime × vida real com as 70 silhuetas".
