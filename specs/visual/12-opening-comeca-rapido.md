# Opening começa rápido (dono, 04/12)

Estado: **pedido do dono (04/12)**: "eu percebi que tem uma lentidão na hora de começar a opening". Pedido técnico: direto ao Dev, depois QA.

## Causa (medida pelo orquestrador, 04/12, localhost:3001)
`playOpening` (`src/lib/audio.ts`) cria um `new Audio(src)` só no clique do play, e o áudio é a prévia da Apple (`audio-ssl.itunes.apple.com`, .m4a). Do clique ao som: ~3 s (loadedmetadata 2,98 s; playing 2,99 s). Cada tentativa cria outro `Audio`.

## O que fazer
- O1. **Carregar antes do clique:** quando a página da Opening abre e a abertura do dia é conhecida, já começar a baixar o áudio (ex.: `<link rel="preconnect">` para o domínio da Apple e um elemento de áudio com `preload="auto"`, ou buscar o arquivo antes). O 1º play depois de ~2 s na página toca em menos de 0,5 s em rede boa.
- O2. **Reusar o mesmo áudio** nas tentativas seguintes e no "Pular" (sem baixar de novo), parando e voltando ao início do trecho.
- O3. **Se o play vier antes de terminar de carregar:** o botão mostra que está carregando (sem texto novo comprido; ícone girando ou o mesmo estado que já existe) e toca assim que puder. O tempo do trecho só conta a partir do som (como hoje).
- O4. **Não quebrar o conserto do iPhone de 01/12:** sem `#t=` na URL e sem mexer no `currentTime` antes dos metadados; a trava de tempo continua. Respeitar que o iOS só toca depois de um toque (o download antes pode acontecer; o play não).
- O5. Não pode tocar sozinho, nem baixar o áudio de outro dia ou de outra abertura (sem spoiler no Network além do que já existe hoje). Modo resgate e arquivo (`/opening?day=N`) também.
- O6. `tsc` e `npm test` passam.

## Critérios para o QA
- Do clique ao som: menos de 0,5 s depois de esperar 2 s na página, em 1280 e 375, com rede normal; com rede lenta simulada, o botão mostra carregando e toca sozinho quando chega, sem contar tempo antes do som.
- 2ª tentativa e "Pular": sem novo download do áudio.
- Trecho com `start` (silêncio no começo) continua começando no lugar certo.
- Nada toca sem clique; volume e mudo funcionam.
- Não testado em iPhone real fica anotado.

## Dev (04/12)
- O1 e O5: `prepareOpening` (src/lib/audio.ts) cria um elemento de áudio com `preload="auto"` assim que a página sabe a abertura do dia, sem tocar. Baixa só a abertura que o play tocaria (a mesma de hoje, inclusive no resgate e no arquivo). Com o jogo encerrado, não baixa. O áudio é largado ao sair da página. Não pus `<link rel="preconnect">`: o preload já abre a conexão ao carregar a página.
- O2: `playOpening` recebe esse áudio e o reusa em todas as tentativas e no "Pular". Parar só pausa, e cada tentativa volta ao `start` do trecho. Os ouvintes de cada tentativa saem ao parar. Se o áudio der erro de rede, a tentativa seguinte cria outro elemento para baixar de novo.
- O3: entre o clique e o som, o botão de play mostra um spinner (`aria-busy`, rótulo "Carregando, toque para parar") e toca sozinho quando o áudio chega. O tempo continua vindo do `currentTime`: nada conta antes do som. Parar enquanto carrega não toca depois.
- O4: sem `#t=` e sem `currentTime` antes dos metadados (quando eles ainda não chegaram, o pulo espera o `loadedmetadata`, como antes). A trava de tempo continua.
- O6: `tsc` e `npm test` passam, com o teste novo `scripts/check-opening-audio.mjs` (5 testes, com um Audio falso). Não conferido no navegador nem em iPhone real. O tempo de menos de 0,5 s fica com o QA.

## QA (04/12)

**Aprovada pelo QA em 04/12/2026.** Testei numa cópia em outra porta, com build de produção, no Chrome headless, em 1280×720 e 375×667 (toque). O cache do navegador estava desligado, para cada visita baixar de novo. `tsc`, `npm test` (inclui `check-opening-audio`, 5 testes) e `npm run build` passam. Console limpo.

- **O1 ✓** Com 2 s na página, o som começa de 7 a 17 ms depois do clique, em 3 rodadas por tamanho. O áudio (1 arquivo, ~1 MB) já tinha baixado antes do clique.
- **O2 ✓** 1º trecho, "Pular" e mais 2 tentativas usam o mesmo elemento de áudio e o mesmo pedido de rede, sem download novo.
- **O3 ✓** Com a rede lenta simulada (1,5 s de atraso, 40 KB/s):
  - O botão gira na hora, com `aria-busy` e o rótulo "Carregando, toque para parar", sem mudar de tamanho.
  - O trecho toca sozinho ~2,4 s depois do clique.
  - A onda só acende depois do som, e o spinner sai junto com o som.
  - Uma parada no meio da rede não roubou tempo: o trecho parou com 1,0 s de áudio.
  - Parar enquanto carrega: nada tocou nos 25 s seguintes.
- **O4 ✓** Trecho com `start` (Parasyte, 1,15 s, arquivo `day=206`): o som começa em 1,15 s e o 1º trecho para em 2,15 s. No código (`audio.ts`), não há `#t=` e o `currentTime` só muda depois dos metadados. Rodando, o `play()` saiu com o `currentTime` já em 1,15 porque o áudio estava carregado.
- **O5 ✓** Nada toca sem clique (0 play em 2 s). A rede só baixa a abertura certa:
  - Hoje: Jujutsu Kaisen.
  - `day=206`: Parasyte.
  - `day=150`: Naruto, "Blue Bird".
  - No resgate, nenhuma das 4 alternativas baixa áudio.
  - Jogo encerrado (hoje e `day=206`) não baixa nada.
- **Volume e mudo ✓** Mudam o áudio durante o trecho (volume 0,3 e mudo).
- **Erro de rede no áudio ✓** Aparece o aviso "Não foi possível tocar o áudio…". A tentativa seguinte baixa de novo, toca e o aviso some.
- **Regressão ✓** Partida inteira em 1280 e 375:
  - Erro e acerto hoje ("Acertou!").
  - Resgate (`day=206`, "Acertou com resgate").
  - Derrota (`day=150`), com a tela de fim.
- **Não testado:** iPhone real (Safari e iOS), Firefox, som de verdade (o Chrome headless não tem saída de som; medi pelos eventos do áudio) e rede ruim de celular real.
- **Prints:** `Shared\aknewme-prints\opening-rapido\`.