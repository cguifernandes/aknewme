# Menos repetição no desafio do dia (dono, 04/12)

Estado: **pedido do dono, aprovado (04/12)**: "pode fazer os 3". Caminho: Produto (Fofinho) fecha os números → Bonitinho prepara os animes → spec → Dev → QA.

## Problema
O Emoji sorteia os 5 animes de cada dia sem olhar os dias anteriores (`dailyAnimes` em `src/lib/game.ts`). Dia normal sai da metade mais popular (66 de 131); segunda (fácil) do quarto mais popular (33); sábado (difícil) da metade menos popular (65). Medido do #187 (12/11) ao #209 (04/12): 115 animes, **41 (36%) já tinham saído nos 7 dias antes**. Steins;Gate saiu em 17/11, 24/11, 26/11 e 03/12; os 5 de 30/11 tinham todos saído na semana. Script da medida: `C:\Users\cguifernandes\OpenBot\Agents\agent-d2949a23-f20e-450a-95ee-722901540582\analises\emoji-repete.mjs` (rodar com `node --experimental-strip-types` dentro de `E:\Projetos\aknewme`).

## As 3 mudanças
1. **Sem repetir por um tempo:** o sorteio de um dia não usa animes que saíram nos últimos N dias do mesmo modo. Continua igual para todo mundo (determinístico, só depende do número do dia). [N por nível: Fofinho]
2. **Sorteio maior no dia normal:** em vez da metade mais popular, os 2/3 mais populares. [Fofinho confirma; fácil e difícil também?]
3. **Mais animes no catálogo:** lote novo preparado pelo Bonitinho (seção abaixo), no formato de `src/data/animes` e com as regras de `specs/catalogo/01-novos-animes.md`.

Valem para Emoji, Opening e Pistas (Opening e Pistas: 1 anime por dia, com a mesma regra 1).

## Regra que não pode quebrar
- **Dia que já começou nunca muda de anime** (arquivo, estatísticas, duelos, `/plays`, bot do X). Hoje os dias a partir do #207 sorteiam do banco inteiro (`CATALOG_V2_FROM` em `src/lib/catalog.ts`): qualquer anime novo ou regra nova mudaria os dias #207 em diante. Então: congelar o catálogo v2 (como o v1 em `catalogo-v1.ts`) e criar um corte novo (`CATALOG_V3_FROM`) a partir do qual valem as 3 mudanças.
- O valor do corte é um dia que ainda não começou quando a mudança for ao ar; fica provisório até o dono mandar publicar, e o orquestrador ajusta na hora.
- `scripts/check-live.mjs` e `scripts/check-catalog.mjs` continuam protegendo os dias anteriores ao corte.
- O bot do X (já sem repetir em 30 dias, `xposts.ts`) continua funcionando e sem repetir.

## Produto (Fofinho): fechar antes do Dev

Fechado em 04/12 por simulação (365 dias a partir do #210, 05/12; #209 já começou). Script: `analises\menos-repeticao.mjs` (no workspace do Fofinho; só lê `src/lib` e não grava nada no projeto). Os números são do banco atual (131 animes; 114 com abertura) e, como hipótese, com +30 animes novos (clones com a popularidade do banco, não animes reais; refazer com o lote do Bonitinho).

### Decisões
1. **Janela em dias corridos, não em ocorrências.** Dia N: nenhum anime sorteado nos N dias anteriores do mesmo modo (qualquer nível). Contar em ocorrências faria a janela de fácil durar 14 semanas. Dias corridos também é o que a medida do dono usou ("7 dias").
2. **Janela por nível, igual nos 3 modos** (um só quadro, mais fácil de testar):

| Nível (dias por ano) | Janela N | Fatia mínima, banco atual | Fatia mínima, +30 novos | Mediana, atual / +30 |
|---|---|---|---|---|
| Fácil, segunda (52) | **10 dias** | 13 (Emoji) · 23 (Opening) · 27 (Pistas) | 20 · 30 · 35 | 18 / 25 (Emoji) |
| Normal, dom e ter–sex (260) | **14 dias** | 26 (Emoji) · 62 · 74 | 42 · 82 · 94 | 28 / 47 (Emoji) |
| Difícil, sábado (53) | **21 dias** | 29 (Emoji) · 47 · 56 | 41 · 62 · 70 | 32 / 46 (Emoji) |

   Fatia = animes do nível que sobram depois de tirar os recentes. Pool antes da janela: fácil 33 (quarto mais popular), normal 88 (2/3, com a mudança 2), difícil 65 (metade menos popular; não muda).
3. **Mudança 2 (2/3) só no normal.**
   - Fácil não: um quarto do banco já é o fácil; 2/3 tirariam a dificuldade da segunda.
   - Difícil não: é a metade menos conhecida; 2/3 misturaria animes medianos no dia mais difícil. A janela de 21 dias já tem folga sem isso (fatia mínima 29).
   - Por que o 2/3 no normal é necessário: com a metade atual (66 animes) e janela de 14 dias, a fatia cai para 6 (mediana 7). Com 2/3, ela fica em 26 (mediana 28).
4. **Fatia abaixo de 5.** Com essas janelas, a fatia nunca cai abaixo de 13 no banco atual nem com +30 (nem nos 3 modos). Regra de segurança, para o caso de o banco encolher: se a fatia do dia ficar abaixo de 10 (2× os 5 do dia), a janela daquele dia encolhe um dia por vez até a fatia chegar a 5. Só encolhe o dia afetado; é determinística (depende só do histórico). Se nem com janela 0 a fatia der 5, o dia sorteia sem janela e o caso vai para o log (com o banco atual, não deve acontecer: a menor fatia é 13).
5. **Mesma janela nos 3 modos.** Opening e Pistas sorteiam 1 anime por dia, mas a fatia deles é maior (mínimo 23), então não precisam de janela própria.
6. **Dias antes do corte contam.** Os 21 dias anteriores ao corte entram no histórico como foram sorteados (regra antiga), porque é o que o jogador viu. Sem isso, as primeiras semanas repetiriam animes de antes.

### Meta para o QA (R1, medível)
- **0 repetições** dentro da janela do nível do dia, em 365 dias simulados a partir do corte, nos 3 modos. Medido: 0 com o banco atual e 0 com +30 (hipótese).
- **0 dias encolhidos** (a janela inteira em todos os dias) e fatia mínima ≥ 10 nos 3 modos, com o banco atual. Hoje: 13 é o pior caso (Emoji, fácil).
- Sem janela, a repetição em 7 dias (medida do dono) é 34,6% no Emoji. Com a janela de 10/14/21, é 0%. O 2/3 sozinho leva a 30,5%: a janela faz quase todo o efeito.
- Nota para o Dev: o sorteio de um dia depende dos sorteios dos N dias anteriores, então o cálculo é em sequência a partir do corte (ou guardado de forma que cada acesso dê o mesmo resultado). Não pode depender do estado de um acesso para outro.

## Critérios
- R1. Do corte em diante, nenhum anime repete dentro da janela fechada pelo Fofinho, em 365 dias simulados, nos 3 modos.
- R2. Todos os dias antes do corte dão o mesmo sorteio de hoje (3 modos, música do Opening, resgate, posts do bot).
- R3. Fatias e níveis como fechados pelo Fofinho; teste em `scripts/`.
- R4. Lote novo entra só do corte em diante, com as conferências da spec 01.
- R5. `tsc` e `npm test` passam.

## Nota do Dev (04/12/2026)
- Corte: `CATALOG_V3_FROM = 212` em `src/lib/catalog.ts`, **provisório** (#212 = 07/12). O orquestrador ajusta para um dia que ainda não começou quando publicar. O v2 ficou congelado em `src/data/animes/catalogo-v2.ts` (131 animes, como o v1), então os dias 207 até o corte − 1 não mudam. **Atualização (07/12):** o corte passou para `CATALOG_V3_FROM = 219` (segunda, 14/12), também provisório, porque o #212 já começou sem o catálogo novo; `V3_SEED` foi para 20261214. Os números do QA abaixo usam o corte antigo (#212).
- Sorteio: `dailyAnimes` em `src/lib/game.ts`. Antes do corte, igual ao de antes. Do corte em diante, `windowed()` tira da fatia do nível (normal 2/3) os animes do mesmo modo nos últimos 10/14/21 dias corridos, contando os dias antes do corte como foram sorteados, e aplica a regra de segurança (decisão 4). Calcula em sequência a partir do corte, com cache por banco, e o resultado depende só do número do dia. Servidor e navegador usam o mesmo código. Mesmas sementes de sempre.
- Bot do X: o lote novo entra nas filas no dia do corte (`addNew` em `src/lib/xposts.ts`). Sem anime novo, a fila não muda.
- Testes: `scripts/check-repeat.mjs` (R1 e R3: 365 dias × 3 modos, 0 repetições, 0 dias encolhidos, regra de segurança com banco pequeno). `check-catalog.mjs` e `check-live.mjs` agora travam os dias 1 até `CATALOG_V3_FROM − 1` (R2, R4). Menor fatia medida: Emoji 14, Opening 23, Pistas 27 (a spec dizia 13 no Emoji; a diferença deve vir de outro histórico).

## Nota do Dev: lote 03 no banco (04/12/2026)
- Os 30 animes de `lote-03.ts` estão em `src/data/animes`, cada um na sua época e em ordem de estreia. O banco tem 161 animes, 143 no Opening. Date A Live ficou sem `audioSrc` (decisão do dono), então não entra no Opening. Dororo, Sakurasou e Yona entraram com a abertura do lote.
- Para os arquivos ficarem abaixo de 500 linhas, `anos-2010.ts` foi dividido (2013–2014 em `anos-2013.ts`) e `anos-2015.ts` também (2018–2019 em `anos-2018.ts`).
- `mal.ts` recebeu o id, a nota e os membros de 04/12 para os 30, sem imagem. Até alguém rodar `npm run mal`, eles ficam fora do Mais ou Menos e o post da tarde do bot sai sem imagem. O comando não foi rodado porque regrava os números de todos os animes.
- Fatias com o banco novo: fácil 41, normal 108 (2/3), difícil 80. Menor fatia em 365 dias: Emoji 19, Opening 28, Pistas 35. Resultado: 0 repetições, 0 dias encolhidos.
- Os 30 só aparecem do `CATALOG_V3_FROM` em diante, nos 3 modos e nos posts do bot. Os dias 1 até o corte − 1 continuam iguais ao código no ar.

## QA (04/12)

**Aprovada pelo QA em 04/12/2026 (R1 a R5, com o banco atual; o lote novo terá teste próprio).**

Testei em duas cópias: o código atual (com o corte 212 e também com o corte trocado para 215) e o `origin/main` (248da29), tirado com `git archive`, sem mexer no repositório. `tsc`, `npm test`, `npm run check:data` e `npm run build` passam (131 animes, 114 no Opening).

- **R2 ✓ (o mais importante):** comparei os dias #1 a #211 do código novo com o `origin/main`, por uma conta minha (não os testes do Dev). São 211 de 211 dias iguais em:
  - Emoji (5 animes), Opening e Pistas;
  - música do Opening (nome, artista, áudio e `start`) e as 4 do resgate;
  - posts do bot (`dailyPosts`: horário, tipo, texto, resposta e imagem) e `dailyPicks`.
- **R1 e R3 ✓** Contei do meu jeito, de #212 a #576 (365 dias), contando os dias antes do corte como foram sorteados:
  - 0 repetições na janela do nível (10/14/21) nos 3 modos.
  - 0 animes fora da fatia do nível e 0 dias com nível errado (segunda = fácil, sábado = difícil).
  - 0 dias com a janela encolhida.
  - Fatias: 33/88/65 no Emoji e nas Pistas, 29/76/57 no Opening (114 com áudio).
  - Menor fatia: 14 no Emoji, 23 no Opening e 27 nas Pistas.
  - Repetição em 7 dias no Emoji: 0 de 1825.
  - Bot do X: 0 repetições em 30 dias depois do corte.
- **Regra de segurança ✓** Com bancos de teste de 40 e 24 animes, a janela encolhe e a fatia nunca fica abaixo de 5. Repetir o cálculo dá o mesmo sorteio.
  - Observação: com 12 animes, o fácil tem só 3 na fatia, e o Emoji desse dia sai com 3 animes (com aviso no log). Não acontece com o banco atual.
- **Servidor e navegador ✓** Dois servidores de teste com o relógio adiantado (#213 e #577); o navegador com o mesmo relógio.
  - Prévia OG do `/emoji` e `/api/card` (#213, #214, #577 e #578): usam os emojis do 1º anime do dia, iguais ao código.
  - `/emoji`, `/opening` (inclusive o áudio pedido) e `/clues` no #213 dão o mesmo sorteio do código.
  - Arquivo `?day=N` igual ao esperado: 205, 209 e 211 (antes do corte, iguais ao `origin/main`) e 212 (depois).
- **Desempenho ✓** 1º acesso à prévia OG no dia #577 (365 dias depois do corte): 0,51 s. No #213: 0,46 s. Em Node, sortear os dias até o #577 nos 3 modos leva cerca de 0,1 s.
- **Corte trocado para 215 ✓** `check-catalog`, `check-repeat`, `check-replay` e `check-dailygame` passam e minha conta de 365 dias dá 0. Os dias #1 a #211 continuam iguais ao `origin/main`. Só os dias a partir do #212 mudam em relação ao corte 212, porque com o corte em 215 os dias 212 a 214 ainda usam o sorteio de antes.
- **Regressão ✓**
  - Emoji de hoje: 5 acertos ("Acertou! Era Elfen Lied." na 5ª rodada).
  - Pistas: o erro conta ("Não é One Piece. Pista 2 liberada").
  - Opening: partida, resgate (arquivo #206) e rápida da spec 12 (som em 7 a 11 ms).
  - A sequência registra a partida ("1 dia seguido").
  - "Desafios anteriores" abre (pede "Seguir e liberar", como antes).
  - Console limpo.
- **Observação:** `check-live.mjs` compara com o HEAD local (hoje 709b9b2, branch `prototipo/tamanho`), não com o `origin/main`, e pula fora do git. Nas funções do sorteio, esse HEAD não difere do `origin/main`.
- **Não testado:**
  - Duelo de um dia antes do corte (precisa do banco).
  - `/api/played`, que só valida o dia e não sorteia (precisa do Redis).
  - A rota `/api/xbot` de verdade (precisa do segredo e postaria): o bot foi conferido pela biblioteca.
  - A tela de fim das Pistas depois do acerto, que não confirmei pelo texto.
  - Celular e aparelho real.- **Atualização (04/12):** as imagens dos 30 já estão em `mal.ts`. Foram buscadas só para eles, na API pública do AniList (sem chave), com o mesmo critério do `fetch-mal`: o banner na imagem deitada e o `coverImage.extraLarge` na capa em retrato. As 30 URLs responderam 200 com tipo de imagem. O `idMal` devolvido bateu com o id de cada um, e o título também (só o de Maid Dragon vem grafado "Maidragon"). Os favoritos dos 30 entraram em `anilist.ts` pela mesma API, porque o teste do Mais ou Menos exige que 90% do jogo tenha esse número. Nenhuma linha de outros animes mudou. Os 30 agora estão no Mais ou Menos.

## QA: lote 03 (04/12)
**Reprovado, por 1 falha nos dados:** 3 aberturas começam com mais de 1 s de silêncio e estão sem `start`. Todo o resto passou.

Testei numa cópia do working tree (HEAD 709b9b2 + o lote), com um `.env` falso, na porta 3100. Prints em `C:\Users\cguifernandes\OpenBot\Shared\aknewme-prints\lote-03\`.

### Falha
- **F1. Black Lagoon, Youjo Senki e Serial Experiments Lain: a etapa de 1 s não toca nada.**
  - **Passos:** baixei as 29 prévias e medi com o ffmpeg (`silencedetect` a −40 e a −50 dB, e `volumedetect` no 1º segundo).
  - **Esperado:** som desde o começo, ou um `start` que pule o silêncio. É o mesmo caso de "Let Me Hear" (Parasyte), que ganhou `start: 1.15` (spec visual/10).
  - **Visto:** o 1º segundo das 3 é silêncio total (pico de −91 dB). O som começa em:
    - Black Lagoon ("Red fraction"): 1,14 s;
    - Youjo Senki ("JINGO JUNGLE"): 1,17–1,19 s;
    - Lain ("Duvet"): 1,15–1,18 s.
  - **Quando aparece:** Black Lagoon é a resposta do Opening no #336 e no #367 (com o corte em #212).
  - **Correção sugerida:** `start` de cerca de 1,1 s nas 3.
  - **Silêncio menor, sem bloquear:** estas 5 começam com 0,4 a 0,7 s de silêncio. Na etapa de 1 s, sobra só 0,3 a 0,6 s de som. O dono decide se ganham `start`.
    - Maid-sama: 0,68 s;
    - Haruhi: 0,67 s;
    - Go-toubun: 0,59 s;
    - Deadman Wonderland: 0,49 s;
    - Kekkai Sensen: 0,41 s.

### O que passou
1. **R2 com o banco novo:** os dias #1 a #211 são idênticos ao `origin/main` (248da29) em 211 de 211 dias. Comparei:
   - Emoji, Opening e Pistas;
   - a música, com o `audioSrc` e o `start`;
   - o resgate, `dailyPosts` e `dailyPicks`.
2. **R1 e R4, 365 dias a partir do #212:**
   - Repetições na janela: 0 nos 3 modos.
   - Animes fora da fatia do nível: 0. Nível errado: 0. Dias encolhidos: 0.
   - Bot: 0 repetições em 30 dias.
   - Fatias: 41/108/80 (Opening 36/96/71). Menor fatia: Emoji 19, Opening 28, Pistas 35. Bate com a nota do Dev.
   - Os 30 nunca aparecem antes do #212 em nada: modos, resgate, posts e `dailyPicks`.
   - Do corte em diante:
     - Emoji: 30 de 30 aparecem; o primeiro sai entre o #213 e o #385.
     - Opening: 29 de 30; o que falta é Date A Live.
     - Bot (`dailyPicks`): 30 de 30 nos primeiros 30 dias.
     - Posts: 75 com anime novo, e nenhum post da tarde sem imagem.
   - Date A Live não aparece no Opening em nenhum dia, nem no resgate.
   - Fatias: os novos estão só na normal (18) e na difícil (29). Na fácil, nenhum, como esperado pela popularidade.
3. **Os 30, um por um (por script):**
   - **Banco igual ao `lote-03.ts`:** em todos. A única diferença é que Date A Live está sem áudio, por decisão do dono.
   - **Palpites:**
     - O título e cada apelido são aceitos com e sem acento e em maiúsculas.
     - Cada um aparece na busca.
     - Nenhuma chave conflita com outro anime.
     - No navegador, testei a busca por apelido: "BLOOD BLOCKADE" leva a Kekkai Sensen e "IRREGULAR AT MAGIC HIGH SCHOOL" a Mahouka.
   - **Emojis:** são 4 em cada um.
   - **Spoiler:** li os emojis, as pistas e a sinopse de cada um. Nenhum entrega o final, e nenhum texto cita o nome do anime.
   - **Pistas contra o AniList (consulta por `idMal`):**
     - O ano, o estúdio e os episódios batem nos 30.
     - O gênero é um recorte dos gêneros do AniList.
     - Formato TV em todos.
   - **Capas:**
     - Imagem e capa dos 30 respondem 200 e são do mesmo arquivo do AniList.
     - Os `webp` locais existem.
     - Os favoritos estão a menos de 5% do AniList de hoje.
   - **Aberturas (29 com áudio):**
     - A prévia responde 206.
     - Pelo id da faixa, o iTunes devolve o mesmo nome e artista do link do Apple Music, e o mesmo `previewUrl` que o `audioSrc`.
     - Na página de cada anime no MAL, o nome e o artista batem com a abertura listada.
     - Dororo usa "Kaen", que é a 1ª abertura (eps 1–12), então a dúvida do lote fica resolvida.
     - Nenhuma tem `start`; ver F1.
4. **Mais ou Menos:**
   - Os 30 têm imagem, nota, membros, favoritos, ano e episódios em número, então entram no jogo.
   - No navegador vi Akatsuki no Yona (1280) e Wotakoi (375) com imagem carregada e episódios e ano certos.
5. **Desafio #322 (27/03/2027, dia difícil), com relógio adiantado no servidor e no navegador, a 1280 e a 375 (toque):**
   - Emoji (Kekkai Sensen e Mahouka entre os 5):
     - os 5 animes são os mesmos do código;
     - os 4 emojis aparecem na rodada;
     - 5 de 5 acertos;
     - as 5 capas carregam no fim.
   - Opening (Mushishi):
     - toca a prévia certa;
     - do toque ao som leva de 6 a 12 ms (spec 12);
     - o fim mostra "The Sore Feet Song · Ally Kerr", com a imagem.
   - Pistas (Banana Fish):
     - a 1ª pista é 2018;
     - depois do erro aparece MAPPA;
     - o acerto termina a partida, com a imagem.
   - Console limpo.
6. **Regressão:**
   - Os 4 passaram: `tsc`, `npm test`, `check:data` (161 animes, 143 no Opening) e `build`.

### Dados duvidosos (para o dono decidir; não reprovam)
- **Log Horizon:** os emojis 🎮🏰⚔️🌐 repetem 3 dos 4 de Sword Art Online (🎮⚔️🥽🏰), e a premissa é parecida. Fica fácil confundir os dois.
- **Akatsuki no Yona:** usa a 2ª abertura ("Akatsuki no Hana", versão TV). A 1ª, de Kunihiko Ryo (eps 1–14), não está no iTunes.
- **Sakurasou:** usa a 2ª abertura ("Yume no Tsuzuki"). A 1ª só tem cover.
- **Haruhi:** o MAL lista primeiro "Koi no Mikuru Densetsu", só do ep. 1. A escolhida, "Bouken Desho Desho?", é a abertura de fato.
- **Kimi ni Todoke:** o 🎧 não tem ligação clara com o anime.
- **Youjo Senki:** o nome oficial em inglês completo, "The Saga of Tanya the Evil", não aparece na busca. Só "saga of tanya…" e "tanya the evil" funcionam.
- **Pistas:** 7 dos 30 não saem em 365 dias (Date A Live, Tower of God, Mushishi, Yona, Beastars, Haruhi e 91 Days). É do sorteio de 1 por dia, não é defeito.

### Não testado
- **Ouvir as aberturas:** a conferência foi por metadados e pela medida de volume.
- **Jikan (API do MAL):** não respondeu. Li as aberturas na página pública do MAL, uma vez por anime.
- **Imagens de compartilhamento e `/api/card`** de um dia com anime novo.
- **`/api/xbot` real**, que postaria.
- **Com Redis e banco de verdade:** sem o Redis local, o `/api/played` fica pendurado. Na partida longa, isso prendeu as conexões do navegador e atrasou a imagem do fim das Pistas. No teste, respondi o `/api/played` na hora. Fora do teste, isso não deve acontecer.
- **Aparelho real.**

## Consertos do lote 03 depois do QA (orquestrador, 04/12)
- D1. `start` que pule o silêncio do começo (som a partir de ~0,05 s antes de o som começar, medido como o QA fez) em: Black Lagoon "Red fraction" (~1,14 s), Youjo Senki "JINGO JUNGLE" (~1,17 s), Lain "Duvet" (~1,16 s), e também nos silêncios menores, que comem metade da 1ª etapa de 1 s: Maid-sama (0,68), Haruhi (0,67), Go-toubun (0,59), Deadman Wonderland (0,49), Kekkai Sensen (0,41).
- D2. Teste: toda abertura do lote 03 tem som no 1º segundo a partir do `start` (pode guardar o valor medido no teste; sem baixar áudio no npm test).
- D3. Log Horizon: emojis que não repitam mais de 1 dos de SAO (nem de outro anime do banco).
- D4. Kimi ni Todoke: trocar o 🎧 por um emoji ligado ao anime, sem spoiler.
- D5. Youjo Senki: apelido "The Saga of Tanya the Evil" (e sem "The") aceito na busca.
- Yona e Sakurasou com a 2ª abertura: ficam (decisão do orquestrador; o dono pode trocar).

### Nota do Dev: D1 a D5 (04/12)
- **D1.** Medi as 29 prévias com o `silencedetect` a −50 dB, numa pasta temporária fora do projeto (já apagada). O `start` ficou no começo do som menos 0,05 s:

  | Anime | Abertura | `start` (s) | Som começa em (s) |
  |---|---|---|---|
  | Black Lagoon | Red fraction | 1.09 | 1,14 |
  | Youjo Senki | JINGO JUNGLE | 1.11 | 1,17 |
  | Lain | Duvet | 1.1 | 1,16 |
  | Maid-sama | My Secret | 0.62 | 0,68 |
  | Haruhi | Bouken Desho Desho? | 0.61 | 0,67 |
  | Go-toubun | Gotoubun no Kimochi | 0.53 | 0,59 |
  | Deadman Wonderland | One Reason | 0.43 | 0,49 |
  | Kekkai Sensen | Hello,world! | 0.36 | 0,41 |

  Dororo (0,15 s) e Tower of God (0,04 s) ficaram sem `start`. Algumas prévias têm um estalo de ~0,05 s antes do silêncio; a medida ignora esse estalo.
- **D2.** O teste novo é `scripts/check-opening-start.mjs`, dentro do `npm test`. Ele usa a tabela medida, com o arquivo de cada prévia, e não baixa áudio. Confere que o `start` não corta som e que o som vem em até 0,2 s depois dele. Se a prévia mudar, o teste falha até alguém medir de novo.
- **D3.** Log Horizon agora tem os emojis 🎮👓📜🍲: o jogo, o estrategista de óculos, os contratos e a comida que ganha sabor. Divide no máximo 1 emoji com outro anime; com SAO, só o 🎮.
- **D4.** Kimi ni Todoke agora tem 👻☀️🌸💌: o ☀️ (o garoto "solar" da turma) entrou no lugar do 🎧. Divide no máximo 1 emoji com outro anime.
- **D5.** Youjo Senki ganhou os apelidos "the saga of tanya the evil" e "saga of tanya the evil".
- O `specs/catalogo/lote-03.ts` (a cópia do Bonitinho) não foi atualizado: o banco é o que vale.

## QA: reteste do lote 03 (04/12)
**Aprovada pelo QA em 04/12/2026.** D1 a D5 passaram, e a regressão também.

Testei numa cópia do working tree, com um `.env` falso, na porta 3100. Os prints estão em `C:\Users\cguifernandes\OpenBot\Shared\aknewme-prints\lote-03\`, nos arquivos `reteste-*`.

- **D1: `start` nas 8 aberturas.** Baixei as 8 prévias e medi o volume com o ffmpeg, cortando no ponto exato (`atrim`).
  - **Antes do `start`:** o trecho do 0 até `start − 0,1` fica entre −90 e −91 dB. Os últimos 0,1 s ficam entre −59 e −91 dB. Nenhuma corta o começo da música: o som começa (a −50 dB) de 0,05 a 0,06 s depois do `start`.
  - **1 s a partir do `start`:** todas têm som, com pico entre −11,8 e 0 dB.
  - **Nos primeiros 0,25 s depois do `start`:**
    - 6 já passam de −30 dB;
    - Haruhi chega a −29 dB;
    - Maid-sama tem −37,6 dB, e o volume sobe logo depois (pico de 0 dB dentro do 1º segundo).
  - **No navegador**, a 1280 e a 375:
    - Black Lagoon (#336): toca de 1,09 s a ~2,09 s;
    - Youjo Senki (#651): toca de 1,11 s a ~2,11 s.
    Nas duas, a etapa de 1 s começa no `start` e para 1 s depois.
- **D2:** `check-opening-start.mjs` roda no `npm test` e passa (29 aberturas).
- **D3 e D4: emojis novos, sem spoiler.**
  - Log Horizon 🎮👓📜🍲 divide no máximo 1 emoji com qualquer anime do banco.
  - Kimi ni Todoke 👻☀️🌸💌 também divide no máximo 1.
- **D5: Youjo Senki.**
  - "The Saga of Tanya the Evil" e "Saga of Tanya the Evil" acertam, com e sem maiúsculas, e a busca leva a Youjo Senki.
  - No navegador, digitei "The Saga of Tanya the Evil" e acertei a partida do #651.
- **Partida de Opening** no #336 (Black Lagoon) e no #651 (Youjo Senki), a 1280 e a 375:
  - do toque ao som leva de 8 a 14 ms;
  - o fim mostra nome, artista e imagem;
  - console limpo.
- **Regressão:**
  - R2: os dias #1 a #211 são iguais ao `origin/main` (248da29) em 211 de 211.
  - R1 e R4, 365 dias:
    - 0 repetições na janela e 0 dias encolhidos;
    - fatias 41/108/80;
    - os 30 só aparecem do #212 em diante, e Date A Live fica fora do Opening.
  - `tsc`, `npm test`, `check:data` e `build` passaram.
- **Não testado:**
  - Lain e as outras 5 aberturas no navegador. Lain não é a resposta do Opening em nenhum dia até o #1311; as 8 foram conferidas pelo ffmpeg.
  - Ouvir o áudio.
  - Aparelho real.

## Publicação (orquestrador, 09/12/2026)
- Publicado só esta spec (janela sem repetir, 2/3 no dia normal e o lote 03), a pedido do dono, a partir do `origin/main` (248da29). Corte final: `CATALOG_V3_FROM = 215` (quinta, 10/12/2026); `V3_SEED = 20261210`. `tsc`, `npm test` e `check:data` passaram; `check-live` confirmou os dias 1 a 214 iguais ao que estava no ar.
