# 07 · Tamanho: vida real e modos mais divertidos

Pedido do dono (02/12), depois de jogar o painel novo: só com Pokémon não fica divertido. Ele quer relacionar mais com a **vida real** e pensar em **modos** que deixem o jogo mais legal. Consultar Produto e Marketing antes de construir. Continua só local, na branch `prototipo/tamanho`: sem commit, push ou deploy.

## Situação de hoje
- 15 alvos, todos Pokémon, e 8 deles entre 1,2 e 2,5 m. Palpitar sempre 1,8 m escapa de perder vida em cerca de metade. O QA acha que cansa depois de ~15 rodadas.
- Coisas da vida real só entram como **referência** (pessoa, ônibus, Cristo Redentor). As torres nunca saem, porque o par vai no máximo a 10× e faltam alvos grandes.
- Silhuetas da vida real saem bem por geração própria: 8 por 1,2 crédito, sem arte de terceiros. As de personagem dependem de imagem do dono ou de IA, com a questão de direitos (06, R8).

## Ideias do orquestrador, para julgar (não são decisões)
- I1. A vida real também vira **alvo**: girafa, geladeira, moto, gol, avião, baleia. O par mistura os mundos: "Quantos metros tem o Snorlax perto da sua geladeira?".
- I2. **Comparação surpreendente** na revelação: "O Wailord é maior que um ônibus".
- I3. **Temas ou fases:** casa, rua, bichos, monumentos, anime. A dificuldade sobe com a sequência.
- I4. **Outros jeitos de jogar:** qual é maior (2 opções, rápido), ordenar 3 silhuetas, empilhar ("quantos Pikachus dão um Cristo Redentor?"), contra o relógio, desafio do dia igual para todos.

## Produto (Fofinho)

**Recomendação primeiro:** sim, a vida real entra como alvo, e a próxima versão é **v1.1: mistura de mundos + modo fácil**. Não é o modo novo nem o duelo. Proposta, o dono confirma.

**1. Vida real como alvo**
- Proporção por partida: **2 de cada 3 rodadas de anime, 1 de 3 de vida real** [proposta]. Acima de 1 em 3, o site deixa de ser de anime; abaixo, a vida real vira enfeite e não resolve a falta de variedade (só 15 alvos hoje).
- Mais divertidos: pares em que o jogador **conhece o lado real** e **não conhece o lado anime** (ou o contrário), e que cruzam de propósito o mundo dos dois.
- 8 exemplos (`referência → alvo`; tamanhos marcados [estimativa] precisam de fonte do Bonitinho antes de entrar):
  1. Ônibus de 12 m (comprimento, já no arquivo) → Baleia-azul (~25–30 m, comprimento) [estimativa].
  2. Geladeira (~1,8 m) → Girafa (~5 m) [estimativa].
  3. Gojo (1,9 m) → Boeing 737 (~12,5 m, altura no solo) [estimativa].
  4. Geladeira (~1,8 m) → Pikachu (0,4 m): o contraste de escala que já funciona.
  5. Trave de gol oficial (7,32 m de comprimento, 2,44 m de altura; regra do jogo) → Moto de estrada (~2,2 m de comprimento) [a confirmar].
  6. Boeing 737 (~12,5 m) → Colossal Titan (60 m, já no arquivo): 4,8×.
  7. Girafa (~5 m) → Gamabunta (17 m, já no arquivo) [estimativa].
  8. Pessoa de 1,70 m → Elefante africano (~3–4 m) [estimativa].

**2. Julgamento de I1–I4 e das minhas**

| Ideia | Diversão | Esforço | Encaixe | Risco | Veredito |
|---|---|---|---|---|---|
| I1 vida real vira alvo | alta | baixo–médio (silhueta própria, sem direitos de terceiros) | alto | baixo, se toda medida tiver fonte | **entra** (v1.1) |
| I2 comparação na revelação | alta | baixo (frase gerada do número, sem texto livre) | médio | médio: só com número confirmado | **entra**, em formato fixo ("2,5× o ônibus") |
| I3 temas e fases | média–alta | médio (tags e filtro) | alto (combina com dificuldade) | médio: fase muda o sorteio | depois |
| I4a "qual é maior" (2 opções) | alta, rápida | baixo–médio (tela nova) | médio | chute de 50%, muda o eixo do jogo | **modo para depois** |
| I4b ordenar 3 | média | médio | baixo | baixo | fora |
| I4c empilhar ("quantos X cabem") | alta no vídeo | alto (render de várias cópias) | médio | contagem errada vira crítica | **modo para depois** (o melhor para TikTok) |
| I4d contra o relógio | média | baixo | baixo | pior para leitor de tela e movimento reduzido | fora |
| I4e desafio do dia igual | média | médio | médio | o dono escolheu infinito | fora |
| **P1 (minha) "pessoa fixa" no modo fácil** | média | baixo (a referência fica fixa) | alto | baixo | **entra** (v1.1) |

O que **não** fazer:
- Não usar altitude (Everest e Fuji já saíram).
- Não mostrar número de vida real sem fonte, nem "maior que" sem o número confirmado.
- Não misturar altura e comprimento na mesma comparação sem o rótulo na tela.
- Não contra o relógio nesta fase.
- Não copiar a estrutura do jogo de inspiração (nem "qual é maior" com a mesma tela).
- Não trazer duelo nem desafio do dia agora: o dono já decidiu infinito.

**3. Próxima versão (v1.1): o que entra e o que fica fora**
- **Entra:** 8 a 10 alvos da vida real (silhueta própria, fonte em cada um); proporção de 1 em 3; frase de comparação gerada do número (I2); modo **Fácil** com a pessoa de 1,70 m fixa como referência em todas as rodadas (P1).
- **Fica fora:** temas e fases, contra o relógio, ordenar, duelo, desafio do dia, e qualquer silhueta de personagem com arte de terceiros.
- **Modos para depois (no máximo dois):** (a) "qual é maior" (I4a), para a versão rápida; (b) empilhar (I4c), para vídeo.

**4. Mínimo de itens e o ajuste contra "palpitar 1,8 m"**
- Faixas de tamanho: até 1 m; 1–3 m; 3–10 m; 10–50 m; acima de 50 m.
- **Mínimo: 8 alvos por faixa, 40 no total** (5 faixas). Com 15 rodadas por partida, isso evita repetição visível. Hoje a faixa de 1–3 m tem 8 dos 15 alvos.
- **Ajuste:** sortear primeiro a faixa e depois o alvo, para o tamanho não cair em 1–2 m por acaso. Hoje palpitar 1,8 m não perde vida em 53% das rodadas. Meta: **palpite fixo de 1,8 m perde vida em pelo menos 75% das rodadas**. Isso vira um teste automático, não só regra de jogo.
- A pessoa de 1,70 m continua limitada a ~10% das rodadas (K4), e a mesma referência não sai duas vezes seguidas.

**5. O que só o dono decide**
- A proporção anime × vida real (proposta: 2 para 1).
- Se a vida real entra no site, já que o site se apresenta como de anime.
- Quais fontes valem para o número: fabricante, regra oficial e órgão público (sim); wiki e site de terceiros (não, ou só com marca de "estimativa").
- Silhuetas de personagens com arte (direitos): sem arte de terceiro, o dono decide item a item.
- Se a v1.1 sai antes de o dono testar a v1 com amigos, ou depois.
- Qual dos dois modos para depois entra primeiro (qual é maior ou empilhar).

## Marketing (Lindinho)
Recomendação primeiro: **misturar vida real e anime, com a vida real como gancho e o anime como prêmio**. Começar por I1 (alvo do dia a dia) e I4 "qual é maior"; I2 como comentário; I3 só depois de haver alvos suficientes.

Legenda: [opinião] = minha leitura, sem dado. [fonte] = vem de um arquivo do projeto. Não tenho métrica de vídeo do TikTok nem do X, então nada aqui foi medido.

1. **Misturar ajuda ou atrapalha?** [opinião] Ajuda a alcançar quem não é de anime: girafa, geladeira e ônibus são tema de todo mundo. Atrapalha se o jogo virar quiz genérico e perder a cara de anime. Sugestão: manter o anime no resultado e no nome do modo, não na pergunta.
2. **Quais rendem vídeo e comentário?**
   - I1 (vida real como alvo): [opinião] rende. "Sua geladeira é maior que o Snorlax?" se entende em 2 segundos e puxa comentário de "errei por muito".
   - I2 (comparação na revelação): [opinião] rende comentário e salvamento, mas só se o número tiver fonte citada na tela. Sem fonte, vira polêmica.
   - I3 (temas e fases): [opinião] não rende em vídeo solto. Rende como série ("Fase 2: bichos"), depois que existirem alvos suficientes.
   - I4 "qual é maior" (2 opções): [opinião] é o que rende mais: é rápido, tem resposta clara e cabe no vídeo.
   - I4 "empilhar": [opinião] rende comentário, mas precisa de animação clara.
   - I4 "contra o relógio": [opinião] pouco para vídeo curto; a tela fica confusa.
   - I4 "desafio do dia igual": [opinião] rende se a pessoa tiver motivo para voltar (o mesmo desafio do amigo).
3. **Ganchos (perguntas, sem afirmar tamanho):**
   1. Sua geladeira é maior que o Snorlax?
   2. Qual é maior: a girafa ou o ônibus?
   3. Dá para empilhar Pikachus até o Cristo Redentor?
   4. O Wailord cabe na sua rua?
   5. Você acerta o tamanho de uma girafa de primeira?
   6. Qual é maior: um gol ou um Wailord?
   7. Seu sofá é maior que um Snorlax?
   8. Quantos Pikachus você empilharia para chegar no seu teto?

   Cada resposta do jogo precisa de fonte citada antes de ir ao ar. Os ganchos 3, 4 e 6 usam personagens de terceiros (ver riscos).
4. **O que o resultado precisa mostrar para compartilhar:** [opinião]
   - a pessoa lê em menos de 2 segundos (uma frase e uma imagem);
   - os dois objetos aparecem na mesma escala, com o palpite dela e a resposta;
   - uma frase de orgulho ou de piada que ela queira repetir ("errei por muito, mas a girafa venceu");
   - um botão para desafiar um amigo no mesmo desafio do dia (ligado ao duelo que já existe).
   Nada disso pode revelar o próximo alvo.
5. **Riscos:**
   - **Direitos:** Pokémon e outros personagens são de terceiros. Sem decisão do dono, não vão ao ar em vídeo público (AGENTS.md). Para o vídeo, trocar por silhueta própria ou por referência do mundo real.
   - **Cópia do jogo de inspiração:** o jogo de comparação de tamanho já existe. Mesma mecânica está ok; mesmo visual, nome ou textos não.
   - **Público errado:** a vida real atrai quem não é de anime e pode afastar o fã que é o público atual. Medir antes de decidir o peso de cada um.
   - **Números:** tamanho de personagem muda entre fontes. Sem fonte citada, o vídeo vira erro público.
   - **Música:** só a biblioteca do próprio TikTok.

## Itens da vida real (Bonitinho)
Arquivo: `specs/tamanho/itens-vida-real.json` (02/12). Só entra item com página aberta e número lido no texto. Silhuetas não geradas (o Safadinho gera depois da conferência).

Faixas usadas: as do pedido de 02/12 (0,1–0,6 m; 0,6–3 m; 3–20 m; 20–400 m). A faixa de 3–10 m desta seção não foi usada aqui.

**Entregues: 29 de 40.** Faltam 11.

| Faixa | Pedido | Entregue | Faltam |
|---|---|---|---|
| 0,1 a 0,6 m | 8 | 5: celular, bola de futebol, bola de vôlei, tijolo, garrafa de vinho | 3 |
| 0,6 a 3 m | 12 | 9: geladeira, violão, sofá, pinguim, cavalo, piano, caixa d'água, mesa de ping-pong, São Bernardo | 3 |
| 3 a 20 m | 12 | 8: Mobi, Kombi, caminhão Accelo, elefante, orca, jubarte, girafa, Cessna 172 | 4 |
| 20 a 400 m | 8 | 7: Estátua da Liberdade, Cristo, Big Ben, Eiffel, Empire State, baleia-azul, Boeing 737-800 | 1 |

**Ficou fora, por falta de página aberta:**
- PET 2 L: o site do fabricante deu erro de certificado.
- Moto Honda CG 160: a página veio vazia.
- Maracanã e os sites oficiais do Big Ben e da Eiffel: erro 403. Usei a Wikipedia para os dois.
- Gol de futebol (7,32 m): o PDF da regra não virou texto.
- Tubarão-baleia: o PDF da NOAA não virou texto.
- Ônibus urbano de 12 m: erro 403.
- Mobi e Kombi: a ficha oficial não abriu. Usei imprensa e Wikipedia.
- Bola de basquete, lata de refrigerante e porta: não achei página aberta.

**Notas:**
- Três itens são valor máximo, não típico: baleia-azul (31 m), baleia-jubarte (18,3 m) e girafa (5,7 m, topo da faixa).
- Dois valores são cálculo nosso: diâmetro das bolas (circunferência dividida por pi) e ponto médio do São Bernardo.
- Mobi e Kombi têm valores divergentes entre fontes; a nota de cada item diz qual usei.

## Decisões do dono (02/12)
- Próxima versão de teste: **mistura anime + vida real** no jogo atual, mais **dois modos: "Qual é maior?" e "Empilhar"**.
- Proporção: **metade anime, metade vida real**.
- Silhuetas de titãs, mechas e personagens: o dono vai baixar as imagens para `C:\Users\cguifernandes\OpenBot\Shared\aknewme-silhuetas\`, e o orquestrador transforma. Só teste local.
- Da proposta do Produto seguem: frase de comparação gerada do número, sorteio da faixa de tamanho antes do alvo, e o ajuste contra o palpite fixo. Temas, relógio, ordenar, duelo e desafio do dia ficam fora.

## Regras dos modos (Fofinho)

Proposta do Produto para o Dev (02/12). O dono confirma.

**Ponto de atenção antes das regras:** 15 + 40 não é "meio a meio" em número de itens. O meio a meio é **por rodada** (50% anime, 50% vida real), então os números podem ser diferentes. Mas o acervo atual não aguenta: os 15 alvos de anime são Pokémon, com 1 na faixa até 1 m, 8 em 1–3 m, 5 em 3–10 m, 1 em 10–50 m e nenhum acima de 50 m. E nenhum alvo de vida real tem silhueta e fonte ainda. Sem isso, o sorteio meio a meio não sai (item 6).

**1. Escolha do modo**
- Seletor no topo do cartão, com 3 rótulos: **Cravar**, **Qual é maior?**, **Empilhar**. Rota `/scale`, com `?modo=cravar`, `?modo=maior` ou `?modo=empilhar`. Padrão: Cravar.
- **Abre primeiro: Cravar** (é o que já passou no QA). Depois, Qual é maior? e Empilhar.
- Trocar de modo zera a partida (vidas e sequência). Os recordes ficam separados (item 5).

**2. Qual é maior?**
- **Começa:** dois itens lado a lado, sem número, com o nome de cada um. A pergunta é "Qual é maior?" e há dois botões, um por item. Tecla: ← e → (ou 1 e 2), Enter confirma.
- **Mesma medida nos dois:** altura com altura, ou comprimento com comprimento. Par misto (altura × comprimento) não entra nesta versão.
- **Diferença mínima: 2×** (o maior tem pelo menos o dobro do menor) [proposta]. Por isso não existe empate.
- **Desenho sem resposta:** até responder, os dois aparecem com a medida em um tamanho igual na tela: mesma altura para altura, mesma largura para comprimento. Sem régua e sem número. Depois de responder, anima para a escala real, na mesma régua do Cravar. **Sim, as duas silhuetas aparecem do mesmo tamanho até a revelação.**
- **Acerto:** +10 pontos e a sequência sobe. **Erro:** perde 1 vida (3 vidas, como no Cravar). Sem vidas, fim.
- **Recorde:** a maior sequência de acertos neste modo.

**3. Empilhar ("quantos Pikachus dão um Cristo Redentor?")**
- **Palpite:** quantas cópias do item pequeno (A) igualam o grande (B). Número inteiro de 1 a 100, com −, +, slider e teclado (setas ±1, Shift ±10).
- **Resposta real:** B ÷ A, arredondado para o inteiro mais próximo. Só entram pares com B ÷ A entre 2 e 100.
- **Pilha:** cresce ao vivo com o palpite. Até 30 cópias são desenhadas uma a uma; acima disso, a pilha aparece como uma silhueta com o contador "× n".
- **Pontos:** a mesma fórmula do Cravar, com o erro em log e zero em 3×. Acerto exato = 100.
- **Vida:** perde se o palpite passar de 1,5× o real ou ficar abaixo de 1/1,5. Igual ao Cravar.
- **Quem empilha (A):** item pequeno e reconhecível, com silhueta própria. Empilha em pé (altura) ou lado a lado (comprimento). Exemplos: pessoa de 1,70 m, geladeira, porta, cão, gato. Não empilha o mesmo item que é B.
- **Quais itens podem ser B:** qualquer alvo com medida maior que A em pelo menos 2×.

**4. Frase de comparação (revelação)**
Cinco modelos, só com os números do arquivo. Cada item guarda `artigo` (o, a, os, as) e a medida (altura, comprimento).
- **M1 (proporção):** "{Alvo} tem {r}× {artigo} {medida} de {ref}." Ex.: "O Kyogre tem 2,1× a altura da pessoa de 1,70 m." (só quando o alvo é maior)
- **M2 (medida):** "{Alvo} mede {m} m de {medida}." Ex.: "O Gengar mede 1,5 m de altura."
- **M3 (diferença):** "A diferença entre {ref} e {alvo} é de {d} m." Ex.: "A diferença entre a geladeira e o Pikachu é de 1,4 m."
- **M4 (palpite):** "Seu palpite ficou {p}× {acima|abaixo} do real." (p = palpite ÷ real, ou real ÷ palpite, com o maior sempre ≥ 1).
- **M5 (quem é maior):** "{Maior} é {r}× maior que {artigo} {menor}." Ex.: "O Wailord é 2,2× maior que a geladeira."
- **Formato:** vírgula decimal; `×` e não `x`; 1 casa decimal abaixo de 10, inteiro a partir de 10.
- **Sem repetir:** o modelo não se repete na rodada seguinte e a frase não é igual à anterior. Se o modelo sorteado for o mesmo, troca pelo próximo.
- **Sem fonte, sem frase:** se o item não tem fonte confirmada, a frase não aparece.

**5. Recorde e compartilhamento (um por modo, sem spoiler)**
- **Recordes separados:** `cravar`, `maior` e `empilhar`, cada um guardado no navegador, como o do Mais ou Menos.
- **Cravar:** sequência de rodadas sem perder vida. Texto: "Tamanho · Cravar · 12 rodadas · 830 pts · recorde 14".
- **Qual é maior?:** sequência de acertos. Texto: "Qual é maior? · 9 acertos seguidos · recorde 14", com uma linha de quadradinhos das últimas 15 rodadas (🟩 acerto, 🟥 erro).
- **Empilhar:** sequência sem perder vida. Texto: "Empilhar · 8 rodadas · 620 pts · recorde 7".
- **Em todos:** sem nome de alvo, sem medida e sem o número real. Link `/scale?modo=...`.

**6. Meio a meio na prática**
- **Por rodada:** (1) sorteia a categoria, 50% anime e 50% vida real. (2) Sorteia a faixa de tamanho entre as faixas que têm alvo nessa categoria. (3) Sorteia o alvo, sem repetir na partida (K5).
- **Faixa vazia:** sorteia outra faixa da mesma categoria. Se a categoria inteira estiver vazia na faixa, troca de categoria e avisa no log do Dev.
- **Qual é maior?:** metade dos pares é mista (um anime e um de vida real). O resto, da mesma categoria.
- **Empilhar:** B segue o sorteio acima. A sai de qualquer categoria, entre os empiláveis.
- **Lacuna de dados:** faixa até 1 m tem só o Pikachu. Faixas 10–50 m e acima de 50 m têm só o Wailord (e nenhum com silhueta acima de 50 m). Para bater com o mínimo de 8 por faixa (07, item 4), o Bonitinho precisa trazer titãs e mechas (10–50 m e acima de 50 m) e bichos ou objetos pequenos (até 1 m).
- **Direitos:** os 15 de anime são Pokémon. Pelo item 5 da seção de riscos, eles não vão a vídeo público sem decisão do dono.

## Telas dos modos (Burrinho)

Vale sobre o 06 (painel do palpite, para o modo Cravar) e sobre as regras do Fofinho acima, que dizem o que cada modo faz. Visual do aknewme: cartão roxo (`bg-grape`), painel branco (`bg-paper`, borda `border-track`), placar grape e botão lime (`LIME_DARKEN`, `PANEL_BTN`). Nada copiado do jogo de inspiração. Textos são [suposição] até o Fofinho confirmar.

### T1. Escolha entre os 3 modos

- **Onde:** no topo. No celular, uma linha acima do placar. No computador, abaixo do título "Tamanho", à esquerda. O selo "Tamanho · infinito" sai: a pílula marcada já diz o modo.
- **Visual:** três pílulas de 44 px. Ativa: `bg-grape text-white`. Inativa: `bg-track text-ink`. Foco: `outline-grape` com offset. Texto de 13 px em negrito no celular, 14 px no computador.
- **Celular (375 e 390):** largura total, três células iguais (~110 px em 375), espaço de 6 px. "Qual é maior?" cabe em uma linha em 390. Em 375, se não couber, quebra em 2 linhas dentro dos 44 px.
- **Cabe sem rolar?** No celular a linha nova ocupa 44 px + 8 px. A folga que o QA mediu no Cravar a 375 é de 601 de 667 (66 px), então sobram ~14 px. A 390, 769 de 844. A 1280, título e seletor somam ~20 px: 719 → ~740 de 800.
- **Troca:** `?modo=cravar`, `?modo=maior` ou `?modo=empilhar` com `history.replaceState` (sem recarregar). Trocar zera vidas, sequência e a rodada. Cada modo tem o seu recorde (Fofinho 5).
- **Teclado e leitor:** `role="radiogroup"` com `aria-label="Modo de jogo"`, cada pílula `role="radio"` com `aria-checked`. ←/→ trocam o modo. Ao trocar, anuncia "Modo [nome]".
- **Vídeo (`?video=1`):** o seletor fica, porque é ele que mostra o modo no vídeo. Só o cabeçalho do site sai.

### T2. Qual é maior?

**Antes da resposta**
- Cartão roxo com duas vagas lado a lado (no celular, em cima; no computador, à esquerda do painel). Cada silhueta é um botão com a vaga inteira (≥ 150 × 170 px). Nome embaixo: `text-sm` em até 2 linhas no celular, `text-base` no computador.
- **Desenho sem resposta:** as duas cabem no mesmo quadrado (o maior lado de cada uma vira o mesmo tamanho, ~60% da vaga). Sem régua, sem número, sem medida e sem origem. A resposta sai do conhecimento, não do desenho. Mesma medida nos dois (altura com altura, comprimento com comprimento; Fofinho 2).
- A posição (esquerda ou direita) é sorteada a cada rodada.
- Painel branco: rótulo "QUAL É MAIOR?" (`LABEL`, grape) e a instrução "Toque no maior" em `text-sm text-muted`. Sem botão de confirmar: o toque na silhueta escolhe.
- **Teclado:** ←/→ (ou 1 e 2) movem a marca de foco entre as duas, com borda lime. Enter ou Espaço escolhe.

**Depois da escolha (revelação na mesma tela)**
- 0 a 0,3 s: a escolhida ganha borda lime e o texto "Você escolheu". A outra fica como está.
- 0,3 a 1,5 s: as duas vão para a escala real, na mesma régua do Cravar (regra de 80% da maior, animação de 1,2 s). Crescem ou encolhem juntas.
- 1,5 s: aparecem as medidas com o rótulo ("altura" ou "comprimento"), a origem (selo, T4), a fonte numa linha e a frase M5 (T4).
- 2,2 s: pontos ("+10") ou "Errou" com a vida perdida, e o botão "Próxima" (48 px, com foco).
- Estado final: o maior tem borda lime. Se errou, a escolhida tem borda `danger` e o texto "Errou" (nunca só cor).

**Estados extras:** carregando, com o esqueleto de dois cartões; erro, com o mesmo `Alert` do Cravar.

### T3. Empilhar

**Layout**
- Cartão roxo: à esquerda, o **alvo B** em pé, apoiado no chão. À direita, a **pilha de A** começando no chão, na mesma escala. Nome e medida embaixo de cada um. A medida de A é a régua, não a resposta: "Pikachu · 0,4 m".
- Painel branco: rótulo "QUANTOS [A, PLURAL] CABEM?" (ex.: "QUANTOS PIKACHUS CABEM?"), o número grande (`BIG`, grape) no centro, depois "−" e "+" (±1, 44 px), o slider de 1 a 100 (linear: são 100 valores e cabe no polegar), e o botão "Cravar 23" (`PANEL_BTN`, 48 px).
- **Antes da revelação, nenhum número em metros.** O número é de cópias.
- **Teclado:** setas ±1; Shift+setas ±10; Home vai a 1; End vai a 100. Enter no slider não crava (igual ao Cravar).

**Pilha ao vivo**
- Cada cópia é a silhueta de A, na mesma escala do alvo. A pilha cresce do chão para cima (A em pé) ou para a direita (A deitado, comprimento).
- **Até 30 cópias:** uma a uma, encaixadas, sem espaço (a silhueta já é recortada rente, R7).
- **Acima de 30:** a pilha vira **uma silhueta esticada**, com a altura de n × A, e o contador "× 47" em cima (`text-sm font-bold`). Não mostra as juntas, por isso o contador é obrigatório.
- **Sem travar nem virar risco:** acima de 30 é um elemento só, sem DOM por cópia. Se a pilha ficar com menos de 6 px, vira barra sólida de 6 px com o contador.
- **Ao mudar o número:** a altura muda em 150 ms (sem transição com reduzir movimento). Se a pilha passar do enquadramento, a régua se afasta, como no Cravar (80%).

**Revelação**
- 0 a 0,3 s: controles travados; a pilha do palpite fica cheia.
- 0,3 a 1,5 s: aparece a **pilha real** em contorno tracejado, ao lado da do palpite. A régua ajusta para caber o maior entre alvo, palpite e real.
- 1,5 s: o número real em lime (`BIG`), com o rótulo "Cabem 75 Pikachus", a frase M6 (T4), a origem e a fonte.
- 2,2 s: pontos (fórmula do Cravar) e "Próxima".
- O contorno real cresce de uma vez; não há animação cópia a cópia.

### T4. Frase de comparação e selo de origem

- **Frase na revelação** (`text-sm`, `text-ink`, uma linha; no máximo 2):
  - Cravar: M1 ou M2 (Fofinho 4).
  - Qual é maior: **M5**. "O Wailord é 2,2× maior que a geladeira."
  - Empilhar: **M6 [proposta, fora dos 5 modelos]**. "Cabem 75 Pikachus no Cristo Redentor." Usa o inteiro real, B ÷ A arredondado.
  - Sem fonte confirmada, a frase não aparece (Fofinho 4). Entra no lugar a linha "Referência do projeto", que já existe.
- **Selo de origem:** pílula `text-[10px] font-bold uppercase tracking-wide`, `bg-track text-ink`, com "anime" ou "vida real", ao lado do nome de cada item. **Só na revelação**, para não dar pista. [proposta; o Produto decide]
- Os textos "anime" e "vida real" vão para `scaleTexts`, como os outros.

### T5. Teclado, leitor, movimento reduzido, toque e vídeo

| Item | Cravar | Qual é maior | Empilhar |
|---|---|---|---|
| Controle | slider e ±; o botão crava | ←/→ ou 1/2 movem; Enter escolhe | slider 1 a 100; ±1; Shift ±10; Home 1; End 100 |
| Escolha ou confirmação | botão "Cravar" | toque ou Enter escolhe (sem confirmar) | botão "Cravar 23" |
| Leitor (valor) | `aria-valuetext` em metros | "[nome], escolher como o maior" | `aria-valuetext` "23 Pikachus" |
| Cartão | `role="img"` | cada silhueta é um botão | pilha `role="img"` "Pilha de 23 Pikachus" |
| Revelação lida | tamanho, fonte, pontos, vidas | frase M5, acerto ou erro | frase M6, pontos, vidas |
| Reduzir movimento | sem animação de escala | sem crescimento; medidas de uma vez | pilha sem transição; contorno real de uma vez |
| Toque | botões ≥ 44 px | vaga inteira (≥ 150 × 170 px) | ± de 44 px; área do slider de 44 px |
| `?video=1` | sem cabeçalho do site | sem cabeçalho do site | sem cabeçalho do site |

- Foco: lime sobre o roxo; `outline-grape` sobre o painel branco.
- "Próxima" e "Cravar" com 48 px ou mais.

### T6. Diferenças por arquivo:linha (`src/components/scale/`)

| Arquivo | Linha | Hoje | Proposta |
|---|---|---|---|
| `ScaleGame.tsx` | 6 | `PAGE_BADGE` importado | sai, se o selo do modo sair da tela |
| `ScaleGame.tsx` | 30–31 | `ScaleHud`, `GuessPanel`, `RevealPanel` | acrescenta `ModeSwitch`, `CompareGame` e `StackGame` |
| `ScaleGame.tsx` | 63 | estado `video` | acrescenta o estado `mode` (`cravar`, `maior`, `empilhar`) |
| `ScaleGame.tsx` | 100 | lê `?video=1` | lê também `?modo=`; troca com `history.replaceState` e zera a partida |
| `ScaleGame.tsx` | 161–167 | bloco `max-sm:sr-only` com o selo (162–165) e o título (166) | o selo sai; `ModeSwitch` entra acima do placar no celular e abaixo do título no computador |
| `ScaleGame.tsx` | 168 | `best={Math.max(best, longestStreak(counted))}` | o recorde vem do modo atual (um por modo) |
| `ScaleGame.tsx` | 173 | `ScaleSkeleton` | o mesmo esqueleto, com dois cartões (Cravar e Qual é maior) ou o da pilha (Empilhar) |
| `ScaleGame.tsx` | 191–216 | só o modo Cravar | `mode === "cravar"` mantém o código atual; `"maior"` monta `CompareGame`; `"empilhar"` monta `StackGame` |
| `ScaleGame.tsx` | 33–35 | comentário "soltar confirma" (antigo) | atualizar |
| `ModeSwitch.tsx` | novo | — | `radiogroup` de três pílulas (T1) |
| `CompareGame.tsx` | novo | — | estados antes e depois de "Qual é maior?" (T2) |
| `StackGame.tsx` | novo | — | palpite, pilha e revelação de "Empilhar" (T3) |
| `Pile.tsx` | novo | — | desenha a pilha: até 30 cópias; acima, silhueta esticada com "× n"; mínimo de 6 px |
| `OriginTag.tsx` | novo | — | selo "anime" ou "vida real" (T4) |
| `ScalePanel.tsx` | 16–21 | `CARD`, `LABEL`, `BIG` sem `export` | exporta para os modos novos |
| `ScalePanel.tsx` | 24–35 | `Heading` fixo em "SEU PALPITE PARA" | aceita o texto como prop ("QUAL É MAIOR?", "QUANTOS … CABEM?") |
| `ScalePanel.tsx` | 37–114 | `GuessPanel` com os 6 atalhos (76–90) e o slider | fica no Cravar; Empilhar usa painel próprio, sem atalhos |
| `ScalePanel.tsx` | 117–177 | `RevealPanel` (palpite, real, fonte, pontos) | reaproveita a fonte (150–165) e os pontos (166–171); acrescenta a frase e o `OriginTag` |
| `ScaleBoard.tsx` | 158–159 | chão (`border-lavender`) e área (`AREA`, `AREA_BOX`) | reaproveitados por `CompareGame` e `StackGame` |
| `ScaleBoard.tsx` | topo | classes do cartão roxo | exporta a constante do cartão roxo |
| `Silhouette.tsx` | 68 | `Silhouette({ item, width, height })` | reaproveitada para as duas silhuetas de "Qual é maior?" e para as cópias de A |
| `ScaleSlider.tsx` | 12–20 | mapeia 0 a 1000 em metros | aceita `min`, `max` e texto próprio (Empilhar: 1 a 100, linear) |
| `ScaleSlider.tsx` | 78 | `aria-valuetext` em metros | aceita o texto do modo ("23 Pikachus") |
| `ScaleStepper.tsx` | 6 | `dir`, `onStep` (×1,1 no Cravar) | aceita `step` (±1 no Empilhar); `aria-label` por modo |
| `ScaleConfirm.tsx` | 8 | `value` vira "Confirmar palpite" | aceita o rótulo ("Cravar 23"); exporta `PANEL_BTN` |
| `ScaleHud.tsx` | 12 | `streak`, `best`, `lives` | sem mudança de layout; `best` vem do modo |
| `ScaleEnd.tsx` | 18 | fim com "Tamanho" | aceita `mode`; o texto de compartilhar é de cada modo (Fofinho 5) |

Fora de `src/components/scale/` (só anoto):
- `scaleTexts`: textos dos modos, M5, M6 e "anime"/"vida real".
- `lib/scale.ts`: sorteio do Empilhar (B ÷ A entre 2 e 100) e do Qual é maior (mesma medida, razão de pelo menos 2×, metade dos pares mista).
- `src/data/tamanho`: campo `origem` ("anime" ou "vida real") em cada item.

### T7. Critérios de aceite (UI)

- U-M1. Os três modos trocam pelo seletor, pela URL e pelo teclado. Trocar zera a partida, e cada modo tem o seu recorde.
- U-M2. Cabe sem rolagem nos três modos: 375×667 (folga de ~14 px), 390×844 e 1280×800.
- U-M3. Qual é maior: antes da resposta, as duas silhuetas têm o mesmo tamanho e nenhuma medida, origem ou régua aparece.
- U-M4. Qual é maior: depois da escolha, as duas vão para a escala real na mesma régua em 1,2 s, com medidas, origem e frase M5.
- U-M5. Empilhar: a pilha cresce ao vivo; até 30 cópias uma a uma; acima, uma silhueta esticada com "× n".
- U-M6. Empilhar: palpite de 1 a 100; nenhum número em metros antes da revelação.
- U-M7. Pilha de 100 cópias não trava: acima de 30, um elemento só (teste de DOM).
- U-M8. Selo "anime" ou "vida real" só na revelação. "Errou" é texto.
- U-M9. Alvos de toque com 44 px ou mais. Enter no slider não escolhe nem crava.
- U-M10. Com reduzir movimento: nenhuma animação cópia a cópia; o resultado aparece de uma vez.

### T8. Decisões e suposições

1. **Qual é maior?: toque único ou toque e confirmar?** Recomendo toque único, um gesto só e mais rápido no vídeo. No teclado, Enter escolhe (Fofinho 2).
2. **Seletor no lugar do selo** ("Tamanho · infinito" sai). Confirmar.
3. **Origem só na revelação**, para não dar pista. Confirmar com o Produto.
4. **Frase M6 do Empilhar** está fora dos cinco modelos do Fofinho. Proposta para aprovar.
5. **Textos** ("Qual é maior?", "Toque no maior", "Cabem N", "Empilhar", "Cravar") são [suposição] até o Fofinho confirmar.
6. **Acima de 30 cópias, silhueta esticada.** É o que o Fofinho definiu. A leitura visual é mais pobre. Se o dono quiser as juntas, a silhueta pode ser repetida dentro de um elemento só (fundo repetido em CSS), sem uma DOM por cópia.

### Não verificado

- Larguras e alturas são estimativas. O QA mede a 375×667, 390×844 e 1280×800, nos três modos.
- "Qual é maior?" em 375: estimado em ~111 px para ~95 px de texto. Se não couber, quebra em 2 linhas dentro dos 44 px.
- Nada de `src/` foi editado.

## Ajustes do orquestrador para o Dev (02/12; valem sobre as seções acima)
- V1. **Vida real também é alvo.** O `itens.json` tem 22 itens novos (tam-101 a tam-129) e `silhuetas.json` tem 48 silhuetas, todas conferidas numa folha. Artigo no campo `artigo`.
- V2. **Ombro:** cavalo, São Bernardo e elefante são medidos no ombro, e o desenho tem a cabeça baixa para o ombro ser o ponto mais alto. Rótulo na tela: "altura no ombro".
- V3. **Valores máximos** (girafa, jubarte, baleia-azul): o nome diz "(máximo)", e a frase de comparação não pode afirmar "toda baleia-azul…".
- V4. **Qual é maior?:** a diferença começa em 2× e vai apertando até 1,3× conforme a sequência (ex.: 2× até 4 acertos, 1,6× até 9, 1,3× depois).
- V5. **Meio a meio** por rodada, sem repetir alvo enquanto houver outro. Em Qual é maior? e Empilhar, preferir um de anime com um da vida real: é o par mais divertido.
- V6. **Corrigidos:** Empire State passou a 443,2 m (com antena, como no desenho). Estátua da Liberdade sem pedestal, 46,05 m; a antiga tam-054 fica sem silhueta.
- V7. **Pontos em aberto do Burrinho:** toque único em Qual é maior? (sim); selo anime/vida real só na revelação (sim); frase M6 do Empilhar (pode).
- V8. **Para conferir antes de publicar:** a Kombi do desenho é a clássica, e os 4,505 m são da 2ª geração; as proporções geradas por IA.
- V9. **Empilhar, muda a T3 (aprovado pelo orquestrador, 02/12):** até confirmar, o alvo tem o tamanho que o palpite diz e cresce junto com a pilha, como no Cravar. Só na revelação ele vai ao tamanho real. Com o alvo já no tamanho real, bastaria igualar as alturas.

## QA (02/12)

**Reprovado por 3 falhas pequenas.** Os 3 modos funcionam, e as respostas, os pontos e as frases bateram com o itens.json. Build de produção numa cópia igual ao projeto (`src` e `public/scale` comparados), porta 3100, Chrome a 375×667, 390×844 e 1280×800. tsc, build e `npm test` passam.

### Falhas
1. **A página rola no celular (U-M2).** Os botões Cravar e Próxima aparecem inteiros; o que sobra é a margem de baixo. Passo: abrir /scale sem `?video=1`.
   - 375×667: Cravar e Empilhar 685 px (sobram 18), Qual é maior? 692 (sobram 25).
   - 390×844: Cravar 855 (sobram 11); os outros dois cabem.
   - 1280×800 e `?video=1`: cabem.
2. **O seletor abre marcado em "Cravar" com `?modo=maior` ou `?modo=empilhar`.** Fica assim durante todo o esqueleto, até o JavaScript montar: de 0,11 a 0,18 s aqui, e de 0,65 a 1,2 s com a CPU 4× mais lenta. Não medi no `npm run dev`; o print de 3 s combina com essa causa. Sugestão: não marcar nenhum modo no esqueleto, ou ler o modo no servidor.
3. **Textos cortados com "…".**
   - Cravar, 375 e 1280: "SEU PALPITE PARA A Estátua da Liberdade (sem pedestal)" (a 1280, também na revelação).
   - Empilhar, revelação, 375 e 390: "CABEM mesas de pingue-pongue". Dos 25 plurais, só esse.

### Para decidir
- **Trocar de modo no meio apaga o recorde em andamento.** Passo: 3 acertos em Qual é maior? (placar 3/3), tocar em Empilhar e voltar: placar 0/0, nada salvo. A spec manda zerar a partida, mas não fala do recorde que já estava na tela. Sugestão: salvar o recorde ao trocar. Não há confirmação.
- **Medidas diferentes no mesmo par de Qual é maior?** O eixo é sempre o mesmo, mas "tamanho na Pokédex" sai contra altura ou comprimento (113 pares vistos, ex.: Rayquaza × Violão). A regra do Fofinho pede a mesma medida.

- **Esqueleto sempre do Cravar:** ao abrir direto em outro modo, o conteúdo muda de altura (390: 751 px para 708 em Qual é maior? e 732 em Empilhar; 375: 607 para 614; 1280: 655 para 647). O CLS medido é 0.

### Passou
- **Seletor:** toque, setas, URL, `?modo=` inválido abre Cravar, recorde separado por modo, 44 px de altura.
- **Cravar:** 60 rodadas por tela (180), painel com a mesma altura, medidas "no ombro" e "máximo/máxima" certas nos 48 itens, foco, leitor de tela e atalhos.
- **Qual é maior?:** 135 rodadas na tela e 8.400 sorteios batem com o itens.json. Antes: mesmo tamanho, mesma cor, "?" e nenhuma medida. Um toque escolhe e o 2º não troca. Revelação na mesma escala; lime só na certa, danger só na errada, sem opacidade. Diferença mínima medida: 2× / 1,6× / 1,31×.
- **Empilhar:** 90 rodadas (23 deitadas) com 1, 2, 30 e 100 cópias: contador, alvo crescendo junto (V9), pilha dentro da vaga, pilha real, pontos e vida. Até 3 elementos na vaga. CPU 4×, 1→100→1: quadro mediano de 17 ms, pior de 31 ms. 9.000 sorteios: arredondamento certo. Plural e artigo lidos nos 25 itens.
- **Frases:** 4.000 rodadas do Cravar com números certos e sem repetir o modelo em seguida; li cerca de 100, sem absurdo.
- **Geral:** console sem erros; Enter no controle não crava; mesma altura no palpite e na revelação; movimento reduzido; `?video=1`; CLS 0.
- **Compartilhar:** texto, quadradinhos e link do modo certos, sem spoiler. No celular vai com imagem PNG; no computador, só copia o texto.

### Sem graça
- M3 com centímetros em metros: "A diferença entre a garrafa de vinho e a bola de futebol é de 0,08 m."
- M2 repete o número que já está na tela: "O Mewtwo mede 2 m de altura."
- No Empilhar, 31% das respostas são de 2 a 4. "Caixa d'água ÷ Pikachu" dá 2,42 e vira 2.
- Empilhar repete quem empilha: Pikachu (18%) e iPhone 15 (15%) são 1 em cada 3 rodadas.

### Não testado
- O desenho dentro da imagem de compartilhar e a Kombi (V8), porque não tirei prints.
- Celular real, Safari e Firefox. Leitor de tela: só a árvore de acessibilidade do Chrome.

## Correções do Dev depois do QA (02/12, não conferidas no navegador)

1. **Rolagem:** no celular, menos margem embaixo (16 → 4 px) e entre placar, silhuetas e painel (10 → 6 px cada): 20 px. Até 760 px de altura, mais 8 px da borda interna do cartão roxo (28 px), e o painel do Qual é maior? perde 8 px (36 px). A área das silhuetas não mudou.
2. **Seletor:** a página lê `?modo=` e `?video=1` no servidor, então a rota /scale passa a ser gerada a cada pedido. O esqueleto é a tela do próprio modo, com o conteúdo invisível.
3. **Textos cortados:** "(sem pedestal)" virou "altura sem pedestal" na linha da medida; o nome inteiro só aparece no Qual é maior?, antes da resposta. Na revelação do Empilhar, abaixo de 1024 px, o rótulo é só "CABEM".
4. **Trocar de modo** salva o recorde já alcançado (sem contar a partida).
5. **Medidas diferentes no mesmo eixo** em Qual é maior?: fica.
6. **M3** em cm abaixo de 1 m.
7. **M2** saiu. Quando referência e alvo têm medidas diferentes, só restava o M4, que não pode se repetir. Entrou o **M7 [proposta do Dev]**: "Seu palpite ficou 1,2 m acima do real."
8. **Empilhar:** resposta de 3 a 100 e arredondamento de até 10%. O sorteio escolhe o mundo, a faixa da resposta, quem empilha e só então o alvo. Ninguém é empilhado duas vezes na partida enquanto houver outro. Os números estão na saída do `npm test` (`check-scale-modes`).

## Orquestrador, depois da entrega dos 8 itens (02/12)
- **M7 aprovada** ("Seu palpite ficou 1,2 m acima do real."), só nos pares de medidas diferentes.
- **Antes de publicar:** /scale passou a ser gerada a cada pedido no servidor (lê `?modo=` e `?video=1`). Rever se dá para voltar a ser estática, pelo custo na Vercel.

## QA: reteste (02/12)

**Aprovada pelo QA em 02/12, com 2 ressalvas pequenas.** Build de produção numa cópia igual ao projeto, porta 3100, Chrome a 375×667, 390×844 e 1280×800. tsc, build e `npm test` passam.

### Ressalvas
1. **M7 também sai num par de mesma medida e mesmo tamanho.** Charizard (1,7 m) com a pessoa de 1,70 m: 21 de 15.000 rodadas. M1, M3 e M5 não cabem nesse par, e só restaria o M4. Foge da regra "só em medidas diferentes"; sugiro aceitar e anotar.
2. **1 px de rolagem no começo da abertura, só no Cravar a 390×844.** Ocorre no esqueleto e some sozinho. A conta bate com a animação de entrada, que começa 14 px abaixo (831 + 14 = 845 de 844). Depois não rola. A 375 a mesma conta dá 667 de 667, sem folga.

### Passou
- **1. Rolagem:** zero no palpite, na revelação e no fim, nos 3 modos e nas 3 telas. Nada cortado. Folga embaixo com o jogo parado: de 10 px (375) para cima.
- **2. Seletor:** modo certo desde o primeiro quadro em que aparece, também com a CPU 4× mais lenta. Esqueleto com a altura do modo (375: 591/590/591; 390: 743/700/724; 1280: 655/647/655, na ordem Cravar, Qual é maior?, Empilhar). Console sem erro de hidratação.
- **3. Textos:** os 48 nomes e medidas e os 25 plurais, postos na tela um a um, cabem no palpite e na revelação.
- **4. Trocar no meio:** 3 acertos, troca e volta: sequência 0, recorde 3 salvo, partida não contada.
- **5. Frases:** 15.000 rodadas com as contas refeitas: M3 em cm abaixo de 1 m, nenhum M2, M7 com a conta certa, modelo nunca repetido em seguida.
- **6. Empilhar:** 12.000 sorteios e 90 rodadas na tela: 3 a 100, arredondamento até 10%. Faixas: 3 (20%), 4–9 (25%), 10–22 (21%), 23–50 (18%), 51–100 (16%).
- **7. O que já passava:** Cravar 180 rodadas, Qual é maior? 135 rodadas na tela e 7.000 sorteios, pontos, vidas, teclado, foco, `?video=1`, compartilhar, CPU 4× (pior quadro 25 ms).

### Variedade do Empilhar
Ficou boa: 39 alvos, 25 itens empilhados, 193 perguntas vistas. Em partidas de 10, nenhum alvo se repetiu e o item empilhado se repetiu em 3% das rodadas. Quem pode cansar em várias partidas:
- 8 alvos são 56% das rodadas: Onix, Big Ben, Gyarados, Groudon, Wailord, Cristo Redentor, Estátua da Liberdade e girafa.
- As perguntas mais comuns: "Quantos iPhones 15 cabem no Onix?" (59), 3,4% das rodadas, e "Quantas Kombis cabem no Wailord?" (3), 3,0%.

### Não testado ou sem conclusão
- Se ficou visualmente apertado: medi corte e altura, mas não tirei prints.
- Celular real, Safari e Firefox.
- As 4 primeiras cargas de uma das passadas levaram cerca de 9 s para pintar. Já tinha ocorrido no teste anterior. Não se repetiu em 9 cargas medidas depois (0,14 a 0,20 s; servidor em 12 ms). Causa não identificada; pode ser o Chrome do teste.

## Sempre anime × vida real (dono, 02/12; vale sobre o "meio a meio" e a V5)
O dono jogou e viu rodadas só com vida real. O que ele quer: **toda rodada compara algo de anime com algo da vida real**, nos 3 modos.
- W1. **Cravar:** um lado é anime, e o outro, vida real. O alvo é de anime na maioria (~70%), com a vida real de régua; no resto, o contrário. Nunca anime × anime nem vida real × vida real.
- W2. **Qual é maior?:** sempre um de cada.
- W3. **Empilhar:** um de cada, nos dois sentidos ("quantos Pikachus cabem no Cristo Redentor?", "quantos iPhones cabem no Gengar?").
- W4. A pessoa de 1,70 m e o ônibus contam como vida real.
- W5. Valem os limites de proporção, a não repetição, os tetos por item e as metas contra palpite fixo. Se a regra derrubar uma meta, a regra ganha, e o número é informado.
- W6. O selo "anime" / "vida real" aparece desde o começo da rodada.
- W7. Silhuetas no mesmo padrão: preenchidas, de uma cor, corpo inteiro. Os recortes internos finos são os das atuais.

## Silhuetas no mesmo padrão (orquestrador, 02/12)
- 70 silhuetas: 37 de anime e 33 da vida real, todas preenchidas com linhas internas finas. Novas: 22 de anime (titãs, mechas e personagens) geradas por IA. Os 15 Pokémon ganharam as linhas da própria arte oficial.
- Fora: Titã Mandíbula e Martelo de Guerra (não dá para reconhecer); Titã Carroça, Wing Zero, Deathscythe, Epyon e VF-1 (não gerados).
- Nomes dos titãs em português. Mechas: antena, sabres e ombreiras podem passar do topo da cabeça, e a altura oficial costuma ir até a cabeça. Conferir antes de publicar.
- Todas as de personagem: **só teste local** até o dono decidir os direitos.

### Dev: anime × vida real com as 70 silhuetas — 02/12

- **W1 a W4:** condição dura nos 3 modos (`crossWorld`, em scale.ts): 0 pares do mesmo mundo em 20.000 rodadas por modo. Cravar: alvo de anime em ~70%. Empilhar: 50% em cada sentido. W6: selo desde o começo, também no leitor de tela.
- **Alvos / pares vistos em 120.000 rodadas:** Cravar 65 / 1.050 (1.296 possíveis), Qual é maior? 68 / 278, Empilhar 55 / 403.
- **Torres (acima de 145 m):** no Qual é maior? e no Empilhar, as 7. No Cravar, 4: Eiffel, Tokyo Tower, Empire State e Taipei 101. Skytree, Shanghai Tower e Burj Khalifa só têm a Kurama até 10×, com 13 a 17 px no celular, abaixo do mínimo de 20 px (K6): só sairiam depois de todos os outros.
- **Itens repetidos por partida de 10 / 15 rodadas:** Cravar 0,8 / 2,2; Qual é maior? 1,7 / 3,9; Empilhar 1,0 / 2,3. Alvo repetido no Cravar e no Empilhar: 0.
- **Perde vida (Cravar, partidas de 6 a 15):** melhor valor fixo 79% a 80%; igual 85%; ÷4 77%; ÷2 76%; ×2 77%; ×4 74,6% (abaixo da meta de 75%); ×8 98%. FAR_SHARE passou de 0,35 para 0,25. Empilhar, sempre "4": 69%.
- **Linhas finas:** têm 2 a 4 px no arquivo de 800 px. Calculado, sem navegador: nítidas a 300 px, a ~30% a 60% do contraste a 120 px, quase somem a 60 px (15% a 30%), e a forma continua cheia e reconhecível. Cintilação: com a redução suave do navegador a tinta muda até 6% de um tamanho para o outro (pior: Big Ben); sem ela, até 21%. Falta ver em tela.
- **Evangelion Unidade 01** está como "estimativa": fica sem frase na revelação.
- Plurais dos 22 novos em articles.ts. Não conferido no navegador.

## QA: anime × vida real e 70 silhuetas (02/12)

**Reprovado por 1 falha: as silhuetas afundam no chão no Cravar.** A regra anime × vida real passou. Build de produção numa cópia igual ao projeto (`src` e `public/scale` comparados), porta 3100, Chrome a 375×667, 390×844 e 1280×800 (o chão também a 1905×950). tsc, build e `npm test` passam.

### Falha
1. **Silhuetas abaixo do chão no Cravar, durante a câmera.** Passo: tocar num atalho que deixa o alvo mais alto que a área (×2, ×4 ou ×8, conforme a rodada).
   - Aconteceu em 39 de 72 toques a 375, 33 de 72 a 390, 18 de 30 a 1280 e 15 de 30 a 1905.
   - São vários quadros, não um só: o último quadro cortado veio entre 9 e 186 ms depois do toque. Depois disso, até 2 s, nenhum quadro cortado, e a guia fica no topo da referência.
   - Pior caso (×8): as duas descem 288 px a 375 e 1.052 px a 1905, e a referência some. Enquanto isso, a guia não desce junto.
   - Causa provável, lida no código: o alvo cresce na hora e a régua leva 0,4 s; a linha da grade da área (`ScaleBoard.tsx`) cresce com o alvo e empurra os dois para baixo. Sugestão, não testada: travar a altura da linha, com `grid-rows-[minmax(0,1fr)]`.
   - Não reproduzi o corte a 1,5 s. Com a animação congelada no início, o print mostra o mesmo defeito; a captura pode ter parado a animação. Se o Pikachu era o alvo em ×2, ficar acima da guia é o esperado: ela marca o topo da referência.

### Ressalvas
- **M7 em mesma medida:** 44 de 15.000 rodadas. São Charizard × pessoa (já relatado) e a Evangelion como referência de Big Ben, Cristo e Estátua da Liberdade. Ela é "estimativa", e só sobram M4 e M7.
- **Cravar a 390×844:** continua o 1 px de rolagem no começo da abertura.
- **Rede lenta (375):** só baixam as silhuetas da rodada (2), não as 70. Com 1,6 Mbps, primeira pintura em 1,9 s e silhuetas prontas em 4,2 a 4,8 s. Com 750 kbps, 3,9 s e 8,7 a 9,7 s. Rodada seguinte: 0,3 a 0,6 s e 1,0 a 2,2 s depois de Próxima. A pasta toda tem 4,2 MB; a maior tem 172 KB. Baixar as da próxima rodada antes ajudaria.

### Passou
- **Regra:** 0 pares do mesmo mundo em 15.000 sorteios do Cravar, 12.000 do Empilhar e 7.000 do Qual é maior?, e nas rodadas de tela: 90, 54 e 90. Alvo de anime no Cravar: 69% a 70%. Empilhar: 50% a 51%.
- **Selos:** certos desde o começo, nos 3 modos e no leitor de tela. Os 70 nomes, as medidas e os plurais, postos na tela um a um, cabem no palpite e na revelação.
- **Artigos e plurais dos 22 novos:** lidos um a um; gênero e número certos. A Evangelion usa "a"; dá para discutir.
- **Geral:** sem rolagem com o jogo parado, mesma altura nas fases, console limpo, teclado, `?video=1`, compartilhar, recordes, CPU 4× (pior quadro 118 ms, com 4 testes ao mesmo tempo).
- **Arquivos:** nenhum com margem vazia acima de 1%: os pés encostam no chão.

### Linhas finas
- Não vi nem medi cintilação forte, em imagens paradas: 12 silhuetas, de 50 a 61 px e de 100 a 111 px, de 1 em 1 px. Só 5 mudaram de tamanho nas duas faixas. Nelas, o maior salto de tinta entre vizinhos foi 8,8% no Big Ben e 5,2% no Empire State, a 50–61 px; a 100–111 px, até 5%. Não vi em movimento.
- A 60 px quase todas as linhas internas somem, e a forma continua clara. A 34 px se reconhecem pelo contorno.

### Silhuetas para rever (minha leitura das folhas de 230, 70 e 34 px)
- **Difíceis de reconhecer sem o nome:** Satoru Gojo e Levi (homem genérico), São Bernardo (parece urso), Taipei 101 (sem os degraus), Kurama (parece coelho em pé, com 8 caudas visíveis, e são 9), Titã Bestial (sem linhas e quase sem rosto), Kyogre em tamanho pequeno.
- **Fora do padrão das linhas (W7):** Unicorn, Barbatos, Exia e Lancelot quase não têm linhas internas, ao lado de RX-78-2 e Zaku com muitas. Em pequeno, os quatro se confundem. O Unicorn tem um risco solto perto da antena.
- **Proporção estranha:** caixa d'água estreita (0,74 m de largura para 0,97 m de altura); geladeira larga (0,98 m). Os números da largura saem do arquivo; as larguras reais são de memória, não conferidas.

### Não testado
- Celular real, Safari e Firefox. O chão no arrasto do controle (só os atalhos). Os direitos das silhuetas.
- O corte no chão nos modos Qual é maior? e Empilhar.

## Silhuetas refeitas depois do QA (orquestrador, 02/12)
- Refeitas, com linhas mais marcadas: Kurama (raposa), Gojo, Levi, Titã Bestial, Unicorn, Barbatos, Exia e Lancelot. Contorno do pinguim suavizado.
- Na Kurama, uma cauda passa um pouco das orelhas, e a altura conta até ela. Conferir antes de publicar.
- Para rever depois: São Bernardo, Taipei 101, caixa d'água (estreita) e geladeira (larga).

### Dev: chão no Cravar e pré-carga — 02/12

- **Chão:** a linha da área não cresce mais (`AREA_SLOTS`, `grid-rows-[minmax(0,1fr)]`, em boardKit.tsx), e o desenho que sobrar é cortado em cima. Além disso, a régua desenhada cede na hora (`capScale`): a maior silhueta não passa de 85% da vaga, nos atalhos e no arrasto. O alvo do Cravar chega ao tamanho do palpite em 0,15 s (antes, na hora), para a referência não saltar.
- **Empilhar:** lido no código, tinha o mesmo defeito (mesma grade, alvo em 0,15 s e régua em 0,4 s). Mesma correção; na revelação, o contorno da pilha real cresce do palpite ao real, junto com o alvo. Exceção: na pilha deitada, o contador pode ser cortado em cima por um instante no começo da revelação.
- **Qual é maior?:** não tinha: a área é flex de altura fixa, e cada silhueta anda entre dois tamanhos que cabem.
- **Pré-carga:** a próxima rodada é sorteada na resposta, e as 2 silhuetas dela baixam na revelação, como máscara num elemento de 0 px. Na última vida, vale para a 1ª rodada de "Jogar de novo". Trocar de modo descarta o sorteio.
- Não conferido no navegador.

## QA: reteste do chão e da pré-carga (02/12)

**Aprovada pelo QA em 02/12, com 1 ressalva: a pré-carga a 750 kbps.** Build de produção numa cópia igual ao projeto, porta 3100, Chrome a 375×667, 390×844, 1280×800 e 1905×950. tsc, build e `npm test` passam.

### Ressalva
- **A 750 kbps, nem sempre as silhuetas da próxima rodada estão prontas.** Tocando em Próxima no instante em que ela aparece: 4 de 24 rodadas com silhueta atrasada (2 chegaram 30 e 128 ms depois do toque; 2 ainda baixavam 150 ms depois). Uma passada anterior, com outros testes rodando, não entrou na conta. A 1,6 Mbps: 24 de 24 prontas, de 0,9 a 6,8 s antes. São até 174 KB por arquivo (mediana 64 KB; 20 dos 70 acima de 90 KB): reduzir os maiores deve resolver. Não testei essa redução.

### Passou
- **Chão:** 0 px abaixo do chão e 0 px acima do topo, em todos os quadros, nas 4 telas, no Cravar (atalhos, inclusive ÷4 → ×8, arrasto rápido, botões e revelação) e no Empilhar (arrasto, botões e revelação; 18 pilhas deitadas e 16 em pé). A guia fica colada no topo da referência (0 px).
- **Referência:** nos atalhos (a 1905) muda sempre no mesmo sentido, sem vai e volta. O maior passo entre quadros de 5 ms foi 1,22×. De ÷4 para ×8 ela encolhe rápido, quase tudo em 0,15 s (382 → 51 px), por causa da velocidade do alvo. Só com cliques a cada 5 ms, que ninguém faz, o passo chegou a 1,7×; a cada 90 ms não há salto.
- **Contador da pilha deitada:** cortado em 1 de 18 revelações (Wailord e mesa de pingue-pongue, palpite 1, a 375): dos 307 aos 318 ms, até 6 de 14 px. O rótulo cortado era o do contorno, ainda vazio: nenhum número some.
- **Pré-carga:** nenhum arquivo baixado duas vezes, nenhum erro de rede, e 5 trocas de modo seguidas, no meio da pré-carga, sem erro.
- **Silhuetas trocadas (002, 009, 014, 016, 020, 021, 022, 027 e 109):** respondem sem erro e sem margem vazia. Muito melhores: Kurama é raposa, Titã Bestial tem pelo e rosto, Levi tem o equipamento, Gojo a venda e o gesto, e os mechas têm linhas. O pinguim ficou liso.
- **Passada rápida:** 3 modos, 116 verificações certas: sem rolagem com o jogo parado, mesma altura, pontos, teclado, recordes, compartilhar e console limpo.

### Pontos menores
- A 34 px, Levi e Gojo ainda parecem um homem qualquer, e Unicorn, Barbatos, Exia e Lancelot se confundem; a 70 px já se distinguem melhor. Vi em folhas feitas do arquivo, não em prints do jogo no celular.
- Continua o 1 px de rolagem no começo da abertura do Cravar a 390×844.

### Não testado
- Celular real, Safari e Firefox.
