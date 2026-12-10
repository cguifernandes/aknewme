# Modo Tamanho: requisitos do protótipo (infinito, rascunho do Produto)

Estado: **rascunho para o dono testar no computador dele**. Só protótipo local: sem deploy, sem commit e sem push. Base: `specs/tamanho/01-ideia.md`. Nada aqui copia o nome, o visual, os textos ou as regras exatas do jogo de inspiração ("Size Up").

Itens marcados **[proposta]** são minha recomendação. Números de exemplo não são dados: os tamanhos reais vêm da fonte do Bonitinho.

## Decisões do dono (01/12), mantidas

- **Infinito**, como o Mais ou Menos, e não diário.
- Nome **"Tamanho"**, rota **`/scale`** (em inglês pela regra do projeto, sem "size", para não lembrar o jogo de inspiração).
- Na home, fica em **"Mais jogos"**, junto do Mais ou Menos, e não como 4º card diário.
- Duelo fora da v1, silhueta própria no protótipo e faixa de 0,1 m a 1 000 m.

## 1. Loop do jogo

- **Referência e alvo.** Aparece uma referência com o tamanho conhecido (ex.: "Altura: 1,70 m") e um alvo sem tamanho (ex.: um titã). O jogador estima o tamanho do alvo em metros.
- **Palpite.** Campo de número em metros e controle deslizante em escala logarítmica (0,1 m a 1 000 m). Escala logarítmica é necessária: um gato e um prédio não cabem numa escala linear. A UI/UX decide a forma final.
- **Pontos da rodada.** Usa o erro em escala logarítmica, para que errar pela metade ou pelo dobro pese igual:
  - `e = |ln(palpite / real)|`
  - `pontos = round(100 × max(0, 1 − e / ln 4))` [proposta]
  - 100 no acerto exato, cerca de 93 com 10% de diferença, 50 com o dobro ou a metade, 0 com 4× ou mais.
- **Vidas.** O jogador começa com **3 vidas** [proposta]. Erro de mais de **2×** (palpite maior que o dobro ou menor que a metade do real) custa 1 vida. Com 0 vidas, a partida acaba.
  - Por que 3 vidas e não "um erro acaba": no Mais ou Menos, um erro encerra a sequência, mas numa estimativa contínua um erro só mede a distância, e acabar na primeira rodada frustra. 3 vidas dão um ritmo que cabe em vídeo e deixa o jogador errar algumas vezes antes de acabar.
- **Revelação.** Depois de cada palpite: o tamanho real, a fonte, os pontos da rodada e as vidas que sobram.
- **Fim da partida.** Quando as vidas acabam: pontuação total da partida, sequência atual, recorde e botão de compartilhar. Novo recorde aparece destacado, como o "novo recorde!" do Mais ou Menos.

## 2. Sorteio das rodadas

- **Alvo sem repetição.** Os alvos são embaralhados e saem um a um. Nenhum se repete enquanto houver alvo não usado no banco. Quando o banco acaba, ele embaralha de novo e o ciclo recomeça, sem que a primeira rodada do novo ciclo seja a última do anterior [proposta].
- **Referência.** Sorteada entre os itens do banco, diferente do alvo e com tamanho pelo menos **2×** diferente do alvo, para a comparação ter graça [proposta].
- **Sem semente diária.** Cada partida sorteia por conta própria. Não há jogo "de hoje" igual para todos, então não há comparação de placar entre pessoas; a comparação fica só com o próprio recorde.
- **Tamanho do banco.** Com 30 alvos, o ciclo se repete a cada 30 rodadas. Um jogador que chega a isso percebe a repetição. Por isso o banco deve crescer antes de o modo subir em produção [proposta].

## 3. Pontuação, sequência e recorde

- **Sequência** = rodadas seguidas sem perder vida (uma rodada sem perder vida conta, mesmo com poucos pontos). [proposta]
- **Recorde de sequência** = a maior sequência já feita neste navegador. Guardado como o recorde do Mais ou Menos (`saveHL`, no `localStorage`, por aparelho), com a chave própria do modo.
- **Pontuação da partida** = soma dos pontos das rodadas. Mostrada no fim, sem recorde próprio na v1 [proposta]. Recorde de pontos fica para depois, se o dono quiser.
- **Medalhas.** Fora da v1. O Mais ou Menos tem medalhas por sequência; o Tamanho pode reusar a mesma ideia depois.

## 2b. Requisitos para vídeo curto (Lindinho, marketing)

- **Rodada de 10 a 15 segundos, com um gesto só:** ver a referência, arrastar ou digitar o palpite, soltar. Nada de tela extra no meio da rodada.
- **Referência e alvo no mesmo quadro,** sem rolagem, no celular e no vídeo.
- **Animação de escala no resultado:** o alvo cresce ou diminui até o tamanho real, e o palpite aparece ao lado. É a parte que o vídeo mostra.
- **Cartão compartilhável sem spoiler:** imagem gerada, com pontuação, sequência e quadradinhos. Sem nome do alvo nem tamanho real.
- **Fonte citada para cada tamanho:** mostrada na revelação, em uma linha.
- **Imagens só de silhueta ou ilustração própria.** A arte de anime é de terceiros.
- **Vídeo num modo infinito.** A "rodada do vídeo" é qualquer rodada sorteada: o vídeo mostra referência, alvo, palpite e, no fim, a revelação com a fonte. Como não há um jogo do dia, o vídeo não precisa apontar para uma data; aponta para `/scale`. Vidas no canto (3 corações) dão a sensação de jogo em vídeo sem explicar a regra. [proposta]

## 4. Encaixe no site

- **Nome:** "Tamanho". **Rota:** `/scale`.
- **Home:** card em **"Mais jogos"**, ao lado do Mais ou Menos. A seção hoje tem dois cards (Mais ou Menos e Desafios anteriores); o Tamanho entra como um card a mais, na mesma grade. A UI/UX confere a grade nos dois breakpoints.
- **Compartilhamento sem spoiler [proposta].** Texto: "Tamanho · 12 rodadas · 830 pts · recorde 14". Uma linha de quadradinhos por rodada das últimas 15 (🟩 se pontos ≥ 75, 🟨 se ≥ 40, 🟥 se a rodada custou vida). Sem o nome do alvo nem o tamanho real. Link para `/scale`, sem parâmetro de dia.
- **Estatísticas.** Partidas, recorde de sequência, pontuação média e melhor partida, no `localStorage`, como o Mais ou Menos.
- **Duelo com amigos.** **Fora da v1.** O duelo por link compara resultados por modo (função `rank` em `src/lib/challenge.ts`), e o Tamanho não tem um resultado único por dia. Entra numa v2, se o modo for aprovado.
- **Mais ou Menos e os outros modos.** Não mudam.

## 5. Requisitos dos dados (com o Bonitinho)

- **Tipos de item:** personagens (altura), titãs, mechas, criaturas, prédios e objetos de anime. Cada item tem nome, série, categoria, tamanho em metros e a fonte.
- **Unidade:** metros, sempre, com uma casa decimal quando o valor for pequeno.
- **Fonte obrigatória.** Um tamanho só entra com fonte oficial verificável (livro de dados, site oficial da série, guia oficial). Fã-site ou estimativa: o item fica como **estimativa** e fora do jogo até ser confirmado. [proposta]
- **Sem número na série, o item não entra.** Não inventar valor para encher a lista.
- **Mínimo para o protótipo:** 30 alvos com fonte, para um ciclo de 30 rodadas antes de repetir. [proposta]
- **Faixa:** o conjunto cobre de cerca de 0,1 m a cerca de 1 000 m. Itens fora da faixa ficam de fora.
- **Dados em arquivo próprio** em `src/data/tamanho/`, com campo `fonte` obrigatório e `confirmado: true/false`.

## 6. Imagens e direitos

- **Protótipo sem imagem licenciada.** O alvo aparece com nome e uma silhueta desenhada no próprio projeto (formas simples). [proposta]
- **Se o dono quiser imagens depois,** usar as capas e banners que o site já usa do AniList, com crédito como o Mais ou Menos faz, ou arte própria. Nenhuma imagem de fã-site ou de loja entra sem licença.

## 7. Critérios de aceite do protótipo

- **A1.** `npm run dev` abre `/scale`, e a partida roda até as 3 vidas acabarem, sem deploy.
- **A2.** Cada rodada mostra a referência (nome e tamanho), o alvo (nome e silhueta), o palpite e a revelação com o tamanho real, a fonte, os pontos e as vidas que sobram.
- **A3.** A pontuação segue a fórmula da seção 1. Testes: acerto exato = 100; 10% de diferença ≈ 93; dobro ou metade = 50; 4× ou mais = 0. Palpite zero ou negativo é recusado.
- **A4.** Vidas: erro de mais de 2× tira 1 vida; erro dentro de 2× não tira. Com 0 vidas, a partida acaba e mostra o fim. (Testes com os dois lados: palpite 2,1× e 1,9× o real.)
- **A5.** O sorteio não repete alvo enquanto houver alvo não usado; ao acabar o banco, recomeça sem repetir a última rodada (teste com banco pequeno).
- **A6.** Sequência e recorde: sequência zera ao perder vida; recorde de sequência é guardado no `localStorage` e sobrevive a recarregar a página.
- **A7.** O compartilhamento e o cartão não mostram o nome do alvo nem o tamanho real.
- **A8.** Só itens com fonte e `confirmado: true` aparecem no jogo (teste que falha com item sem fonte).
- **A9.** `tsc`, `npm test`, `npm run check:data` e `npm run build` passam localmente.
- **A10.** Nenhum modo existente muda. O Mais ou Menos e os outros cards de "Mais jogos" seguem iguais; só entra um card novo na grade.
- **A11.** Uma rodada, do aparecer da referência à revelação, cabe em 10 a 15 segundos com um gesto (cronometrado no protótipo).
- **A12.** Referência e alvo no mesmo quadro, sem rolagem, em 375 px e 1280 px.
- **A13.** A animação de escala roda no resultado e termina no tamanho real (teste manual).
- **A14.** O cartão compartilhável é gerado com pontuação, sequência e quadradinhos, sem nome do alvo nem tamanho real.
- **A15.** Nenhuma tela usa o nome, o visual ou os textos do jogo de inspiração.

## 8. Riscos

- **Dados errados.** Um tamanho errado vira crítica pública. Mitigação: fonte obrigatória, marca de confirmado e revisão do Bonitinho antes de cada conjunto.
- **Repetição no infinito.** Com banco pequeno, o jogador percebe o ciclo em pouco tempo. Mitigação: banco crescer antes de subir em produção.
- **Direitos de imagem.** Silhueta própria no protótipo; imagens licenciadas só depois, com crédito.
- **Confusão com o jogo de inspiração.** O nome "Tamanho", o universo de anime, a rota `/scale` e a fórmula própria reduzem o risco. Revisar frases, cores e ícones. Não usar o nome do jogo em tags do TikTok.
- **Escala de pontos injusta em extremos.** A escala logarítmica resolve a maior parte; testar itens muito pequenos e muito grandes.
- **Vídeo mostrando resposta cedo.** O roteiro do vídeo esconde o tamanho real até a revelação.
- **Limite de 2× para perder vida.** Se for severo demais ou leve demais, a partida acaba rápido ou demora. Ajustar com o teste do dono.

## 9. Pontos para o dono confirmar no teste

1. **3 vidas** e o limite de **2×** para perder uma vida [proposta].
2. **Sequência** como rodadas sem perder vida, com o recorde de sequência (e não de pontos) como recorde principal [proposta].
3. **Quadradinhos no cartão:** últimas 15 rodadas [proposta].
4. **Medalhas** fora da v1 [proposta].
