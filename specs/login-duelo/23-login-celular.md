# 23 · Tela de login no celular com painel branco embaixo

Pedido do dono (30/11): no celular, a tela de login deve ficar "mais ou menos" como a referência `23-login-celular-referencia.png` (nesta pasta). O computador não muda.

## Hoje (src/components/account/LoginCard.tsx, até 800 px)
- A parte roxa (logo, título, subtítulo, 3 itens) fica em cima e a parte branca ("Entrar", botões) fica embaixo, em blocos separados, um depois do outro.

## Como deve ficar (pela referência)
- Fundo roxo na tela toda.
- No topo: só o logo, à esquerda. **Sem "Agora não"** (decisão do dono): quem quer jogar sem conta usa "Continuar jogando sem conta", no fim do painel.
- Botões com os **logos de verdade** do Google e do Discord (`GoogleLogo` e `DiscordLogo` de `ProviderLogos.tsx`, como hoje), não as letras "G" e "D" da referência (decisão do dono).
- Título, subtítulo e os 3 itens numerados em lime no roxo; a textura アニメ aparece no meio.
- Embaixo, um **painel branco** com os cantos de cima arredondados, encostado no fim da tela, com: "Entrar", "Seus duelos ficam na sua conta.", o aviso de partida sem conta (quando aparece), "Continuar com Google", "Continuar com Discord", Termos e Privacidade e "Continuar jogando sem conta".
- Na referência, o 3º item está mais curto ("Saiba quando te mandam um pedido"). O UI/UX decide se encurta.
- Passo 2 (escolher o @) e "Carregando": dentro do mesmo painel branco.

## UI (UI/UX: pronta para o Dev)

Sem "Agora não" e com os logos reais, por decisão do dono (30/11). Tokens: `paper` (#ffffff) é o branco do painel; `on-grape` (#ddd6ff) é o texto de apoio no roxo. Sem código alterado. A variante `short:` já existe em `globals.css` (altura até 760 px), e 375×667 entra nela.

### U1. Medidas do painel (até 800 px)
- Fundo: `bg-grape` na tela toda (`main`), com altura mínima de `min-h-dvh`.
- Topo roxo: só o logo, à esquerda. Padding `px-6 pt-6`. Sem link no topo.
- Painel: `bg-paper`, `rounded-t-[28px]` (o mesmo raio de `ModeCard`), sem sombra, encostado no fim da tela (`mt-auto`), largura total.
- Painel: padding `px-6 pt-8 pb-10`. O conteúdo fica com `max-w-[380px]` como hoje.
- Espaço entre o topo roxo e o painel: sobra vira roxo (a textura アニメ fica nessa área, por isso o bloco roxo é `flex-1`).
- Sem sombra e sem borda: a diferença de cor já marca o painel.

### U2. Tela baixa (375×667, `short:`)
- Não cabe tudo sem rolar: o cálculo estimado dá cerca de 850 px de altura (não medido). A página rola (`min-h-dvh` cresce), e o painel fica no fim.
- Para aproximar os botões da primeira tela (estimativa): título `short:text-[28px]`, topo `short:pt-5`, e margens do painel `short:mb-5` no lugar de `mb-7`. Com o aviso de partida sem conta, o "Continuar com Discord" fica logo abaixo da dobra; sem o aviso, cabe.
- Nada é cortado: o último link ("Continuar jogando sem conta") fica acessível rolando.

### U3. Tela alta (390×844 e maiores)
- Sem rolagem. O painel fica no fim e o roxo ocupa o resto, com o título, o subtítulo e os 3 itens acima do painel.
- Os itens e o título não mudam de tamanho acima de 760 px.

### U4. Terceiro item
- Encurtar para **"Saiba quando te mandam um pedido"**, como na referência. [suposição: texto do Produto]. Motivo: "…pedido de amizade" ocupa duas linhas a 375 px; o texto curto cabe em uma.

### U5. Passo 2 e "Carregando" dentro do painel
- O passo 2 (escolher o @) e o `Loading` ficam dentro do `bg-paper`, no lugar dos botões, com a mesma largura do painel.
- O roxo continua aparecendo em cima durante os dois.
- Erros continuam no toast do canto superior direito (`SignInToast`, `place: "top-right"`), como hoje: não entram no painel.

### U6. Botões e links no painel
- Botões do Google e do Discord: os logos de `ProviderLogos.tsx` (`GoogleLogo`, `DiscordLogo`), como hoje. Altura de `BTN_GOOGLE`/`BTN_DISCORD`: `min-h-[50px]` (`ui.tsx:14`), acima dos 44 px.
- "Continuar jogando sem conta": área clicável de `py-3` (48 px), como hoje.
- Termos e Privacidade: como hoje.

### U7. Foco e leitura
- Foco visível: o que já existe (`focus-visible:outline-lime`). Sem novo foco.
- Ordem de leitura: logo, título, itens, "Entrar", aviso, botões, termos, "Continuar jogando sem conta". Não muda.

### U8. Computador (acima de 800 px)
- Nada muda: duas colunas (`min-[801px]:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]`), sem painel branco, sem raio, sem rolagem extra.

### U9. Diferenças para o Dev (arquivo:linha)
| Arquivo | Linha | Hoje | Proposta |
|---|---|---|---|
| `account/LoginCard.tsx` | 113 | `grid min-h-screen` nos dois tamanhos | `flex min-h-dvh flex-col bg-grape` até 800 px; `min-[801px]:grid` mantém as colunas |
| `account/LoginCard.tsx` | 115–117 | seção da marca com `px-6 pt-7 pb-8` | `max-[800px]:flex-1` e `pt-6`; o resto igual |
| `account/LoginCard.tsx` | 148–151 | seção de entrar com `px-5 pt-9 pb-12`, sem fundo | até 800 px: `max-[800px]:mt-auto max-[800px]:rounded-t-[28px] max-[800px]:bg-paper max-[800px]:px-6 max-[800px]:pt-8 max-[800px]:pb-10`; acima de 800 px, o que já existe |
| `account/LoginCard.tsx` | 176 | título "Entrar" | `short:` não muda o tamanho (já é 28 px); só margens |
| `account/LoginCard.tsx` | 179 | subtítulo com `mb-7` | `short:mb-5` |
| `account/LoginCard.tsx` | 46 | 3º item "Saiba quando te mandam um pedido de amizade" | "Saiba quando te mandam um pedido" (texto do Produto) |
| `account/LoginCard.tsx` | 113–145, 175–236 | sem alteração de estrutura | os logos (`GoogleLogo`, `DiscordLogo`), o aviso, os termos e "Continuar jogando sem conta" ficam como estão |

### U10. Critérios de aceite (UI)
- U-L1. A 375 e a 390 px: roxo na tela toda, logo no topo à esquerda, painel `bg-paper` com cantos de cima de 28 px, e nenhum "Agora não".
- U-L2. A 375×667: tudo acessível, com rolagem; o último link fica visível rolando.
- U-L3. A 390×844: sem rolagem; o painel fica no fim e o roxo ocupa o resto.
- U-L4. Botões com os logos de Google e Discord.
- U-L5. Passo 2 e "Carregando" dentro do painel; erros no toast do canto superior direito.
- U-L6. Acima de 800 px: visual igual ao de hoje.

### Não verificado
- Alturas e a dobra a 375×667 são estimativas (não medidas). O QA mede em 375×667 e 390×844.
- Contraste: branco sobre roxo e `on-grape` sobre roxo estão nos tokens (`on-grape` é para o subtítulo, já usado hoje); não medido em navegador.

## Critérios de aceite
- C1. A 375 px e a 390 px, a tela fica como a referência: fundo roxo e painel branco arredondado embaixo, sem cortar nada. Não aparece "Agora não".
- C2. Em tela baixa (ex.: 375 × 667), tudo continua acessível, com rolagem se precisar.
- C3. Os botões mostram os logos de verdade do Google e do Discord.
- C4. Acima de 800 px, nada muda.
- C5. O passo 2, o "Carregando" e os erros continuam funcionando.
- C6. `tsc` e `npm test` passam.

## Fluxo
UI/UX → Dev → QA (só a tela de login, celular e computador).

## Evidências (30/11)

Implementado pelo Dev em `src/components/account/LoginCard.tsx`, seguindo a U9. Sem build, navegador e prints: U-L1 a U-L6 ficam com o QA.

- **`main`:** até 800 px, `flex min-h-dvh flex-col bg-grape`; acima, `min-[801px]:grid` com as mesmas colunas e o `min-h-screen` de antes.
- **Marca:** `pt-6`, `short:pt-5` e `max-[800px]:flex-1`, para o roxo ocupar a sobra.
- **Painel de entrar:** até 800 px, `mt-auto rounded-t-[28px] bg-paper px-6 pt-8 pb-10`. O passo 2 e o `Loading` já ficam dentro dessa seção, então ficam no painel. Os erros seguem no toast.
- **Subtítulo:** `short:mb-5`.
- **3º item:** "Saiba quando te mandam um pedido".
- **"Agora não":** não existia no código do login; nada a tirar.
- **Logos e computador:** os logos (`ProviderLogos`) e o computador não mudaram.
- **Título:** a U2 pede `short:text-[28px]` no título do roxo, mas a U9 não lista esse ajuste; ficou como está (34 px). O QA mede em 375×667.
- **Checagens:** `npx tsc --noEmit` sem erros. O `npm test` para no `check-live`, sem relação com o login: hoje já é o desafio #205, igual ao corte provisório `CATALOG_V2_FROM = 205`, e o teste exige um corte que ainda não começou. As outras 12 suítes passam (as 6 depois dela rodadas à parte).

## QA (30/11)

Testado pelo bot de QA (teste curto, ~15 min): build de produção (cópia em `next start` na 3100), branch `teste-login`, Redis local do QA e contas `qa_*` apagadas no fim (0 restantes). Medido em 375×667, 390×844, 1280×800 e 1280×720. Sem prints. A porta 3000 estava livre antes do teste e não foi tocada.

**✗ Falhas (2)**
- **U-L5 / C1: a 375 e a 390, o passo 2 (escolher o @) passa da largura da tela.**
  - Reproduzir: conta sem @, `/login?done=1&next=/friends`, a 375×667.
  - O bloco do passo 2 fica com 420 px (`w-full max-w-[420px]`) dentro de um painel de 375 (327 px úteis). A página fica com 484 px de largura (a 390, 469 px), e o celular reduz o zoom ou rola para o lado. O título, o campo, o botão e os textos ficam todos com 420 px.
  - Causa provável: o `grid place-items-center` da seção de entrar deixa a coluna crescer até o conteúdo. Provavelmente já existia antes desta spec (essa classe não mudou), mas agora está dentro do painel. Sugestão: `grid-cols-1` (ou `grid-cols-[minmax(0,1fr)]`) na seção, ou `min-w-0` no bloco do passo 2.
  - Os botões, o "Carregando" e os erros cabem na largura.
- **C4 / U-L6: no computador com a janela baixa (altura até 760 px), o login mudou.**
  - O `short:` vale para qualquer largura. A 1280×720: o topo da marca cai de 72 para 20 px (`short:pt-5`), e a margem do "Seus duelos ficam na sua conta." cai de 28 para 20 px (`short:mb-5`).
  - A 1280×800 está igual. Notebooks costumam ter a janela do navegador com menos de 760 px de altura.
  - Sugestão: `max-[800px]:short:pt-5` e `max-[800px]:short:mb-5`.

**✓ Passou**
- **U-L1 / C1 (375 e 390):**
  - Roxo na tela toda (`main` e marca em grape).
  - Painel branco com os cantos de cima de 28 px, sem raio embaixo e sem sombra. Ele encosta no fim da tela, tem a largura toda e padding de 32/24/40/24.
  - Logo no topo, à esquerda (x = 24). Sem "Agora não" e sem rolagem lateral nos botões.
  - Os 3 itens ficam acima do painel, sem sobrepor, cada um em 1 linha (28 px). O 3º é "Saiba quando te mandam um pedido".
  - Contraste no roxo: subtítulo 5,79:1 e título 8,03:1.
- **U-L2 / C2 (375×667):** a página rola: 785 px sem o aviso e 868 px com o aviso. Rolando, o "Continuar jogando sem conta" fica visível.
- **U-L3 (390×844):**
  - Sem o aviso: sem rolagem (844 px).
  - Com o aviso: rola 36 px (880 px). O último link termina em 840 e cabe; só sobra o padding de baixo. Observação, não falha.
- **U-L4 / C3:** os logos de verdade (svg) no Google e no Discord. Os botões têm 50 px; "Continuar jogando sem conta", 48 px.
- **U-L5 / C5:**
  - O "Carregando" fica dentro do painel branco, no lugar dos botões.
  - Com @, a volta do login segue para `next`.
  - O passo 2 fica dentro do painel, com o roxo em cima (mas veja a falha de largura).
  - Os erros (`?error=OAuthCallbackError` e `/api/me` com 500) aparecem no toast fixo em cima, fora do painel, e os 2 botões voltam.
- **U7:** o foco segue esta ordem: logo, Google, Discord, Termos, Privacidade, "Continuar jogando sem conta". O anel de foco aparece em todos.
- **U-L6 / C4 (1280×800):** duas colunas, sem painel branco e sem raio, `main` sem fundo e sem rolagem. O topo tem 72 px, o título 56 px e a margem do subtítulo 28 px.
- **C6:**
  - `tsc`, o build e o `npm test` passam, já com o corte do catálogo no #212.
  - Na cópia do QA, sem o `.env.development.local`, o `check-notifv` e o `check-dailygame` pularam os testes de banco.

**Medidas da primeira tela (375×667) e o título de 34 px**

| | Painel começa em | Google termina em | Discord termina em |
|---|---|---|---|
| Sem o aviso | 357 | 525 | 587 (cabe, 80 px de folga) |
| Com o aviso (56 px) | 357 | 608 | **670 (3 px abaixo da dobra)** |

- O título de 34 px ocupa 2 linhas, com 69 px de altura.
- Com o `short:text-[28px]` da U2, o título perde cerca de 12 px, e o Discord com o aviso entra na primeira tela (cerca de 658).
- Recomendação: diminuir só em tela baixa (`max-[800px]:short:text-[28px]`). Na tela real do celular, as barras do navegador tiram mais altura que isso.

~~Não aprovada: 2 itens (largura do passo 2 a 375/390; `short:` mudando o computador com a janela baixa).~~ Corrigido: veja o reteste abaixo.
- **Correções do QA (30/11):**
  1. **Passo 2 mais largo que a tela:** a seção de entrar ganhou `grid-cols-1`. A coluna implícita do `grid place-items-center` crescia até os 420 px do bloco. O bloco do passo 2 ganhou `min-w-0`; continua com `w-full max-w-[420px]` e agora cabe nos 327 px do painel, sem rolagem para o lado.
  2. **Computador com janela baixa:** os ajustes de tela baixa ficaram só no celular (`max-[800px]:short:pt-5` e `max-[800px]:short:mb-5`). A 1280×720 volta ao de antes.
  3. **Título do roxo:** `max-[800px]:short:text-[28px]`, para o "Continuar com Discord" caber na primeira tela a 375×667, mesmo com o aviso.
  - `npx tsc --noEmit` sem erros; `npm test` passa nas 13 suítes. O corte já está em `CATALOG_V2_FROM = 212`, mudado por outra pessoa. Sem navegador.

### Reteste (30/11)

Build de produção novo, com as correções do Dev (`grid-cols-1`, `min-w-0`, `max-[800px]:short:` e título de 28 px em celular baixo). Contas `qa_*` apagadas (0 restantes). A porta 3000 estava livre antes do teste e não foi tocada. 96 ✓ no `ui-23`.

- **Passo 2 a 375 e a 390:** o bloco cabe no painel, e nada passa da borda fora de um corte proposital (o @ longo no "Assim te veem" usa `truncate`). A página não rola para o lado: `scrollX` fica em 0.
  - Observação: na emulação de celular do Chrome headless, a janela do passo 2 fica com 16 px a mais (391 a 375; 406 a 390), mesmo sem a animação e sem nenhum elemento visível passando da borda. Não confirmei num celular de verdade.
- **Computador:** a 1280×720 e a 1280×800, o login está igual ao de antes: topo de 72 px, margem do subtítulo de 28 px, título de 56 px, duas colunas, sem painel e sem rolagem.
- **Primeira tela a 375×667:** o título do roxo tem 28 px (57 px de altura, 2 linhas). O Discord termina em 574 sem o aviso e em 658 com o aviso: cabe nos dois.
- **A 390×844:** o título continua com 34 px, e a página não rola sem o aviso. Com o aviso, rola 36 px, como antes (observação).
- **O que já tinha passado:** o painel, os logos, os botões de 50 px, o foco, o "Carregando", o passo 2 dentro do painel e os erros no toast seguem passando.

Aprovada pelo QA em 30/11/2026.

## Ajuste 2 (dono, 30/11): tela cheia sem rolagem
O dono achou a tela "esquisita" na staging. No celular (até 800 px), com os botões de entrar:
- A tela ocupa **exatamente 100% da altura do telefone** (`h-dvh`), **sem rolagem**. O painel branco fica no fim, e o roxo ocupa o resto.
- **Roxo maior e mais arejado:** mais espaço entre logo, título, subtítulo e os 3 itens. O bloco do título e dos itens fica distribuído na altura do roxo (por exemplo, `justify-between`/`justify-center`), sem ficar tudo grudado.
- **Painel branco mais compacto**, diminuindo botões e textos o quanto precisar:
  - título "Entrar" com ~24 px;
  - subtítulo com 14 px;
  - aviso de partida sem conta com 12–13 px e menos padding;
  - botões do Google e do Discord com 44 px de altura (mínimo de toque) e texto de 15 px;
  - termos com 12 px;
  - divisória e margens menores;
  - "Continuar jogando sem conta" com 15 px e área de toque de 44 px;
  - padding do painel com ~24 px em cima e embaixo, mais a área segura do iPhone (`env(safe-area-inset-bottom)`).
- **Telas muito baixas** (altura visível de até ~620 px, como o iPhone SE no Safari): se mesmo assim não couber, esconda os 3 itens numerados do roxo, antes de deixar rolar ou cortar algo.
- **Passo 2 (escolher o @) e "Carregando":** podem rolar se precisar (`min-h-dvh`), porque o passo 2 é mais alto.
- **Computador (acima de 800 px):** não muda.

### Critérios do ajuste 2
- A2-1. A 390×844, 375×667 e 375×560 (SE no Safari), com e sem o aviso de partida sem conta: sem rolagem vertical (`scrollHeight` = altura da janela), nada cortado, e "Continuar jogando sem conta" visível.
- A2-2. Espaços no roxo visivelmente maiores que antes a 390×844; os 3 itens aparecem a 390×844 e a 375×667.
- A2-3. Botões e links com pelo menos 44 px de toque.
- A2-4. O passo 2 e o "Carregando" continuam funcionando, rolando se precisar.
- A2-5. A 1280×720 e a 1280×800, igual ao de antes.

### Evidências do ajuste 2 (30/11)
Em `src/components/account/LoginCard.tsx`, só até 800 px; o computador não mudou (as classes novas têm `max-[800px]:`). Tela muito baixa: `@custom-variant tiny` (altura até 620 px) em `globals.css`.

- **Altura:**
  - O `main` segue `min-h-dvh` com o roxo em `flex-1`. Quando o conteúdo cabe, a página tem exatamente a altura da tela (sem rolagem), e o roxo ocupa a sobra. Se a conta estiver errada em algum aparelho, a página rola em vez de cortar texto.
  - O passo 2 e o "Carregando" usam o mesmo `main` e rolam se precisar.
  - Usei `min-h-dvh` e não `h-dvh` de propósito: com `h-dvh` + `overflow-hidden`, qualquer erro de conta cortaria o "Continuar jogando sem conta".
- **Roxo:**
  - `pt-8 pb-8 gap-6`, com `justify-between`, que espalha logo, título e itens na altura que sobra.
  - Em tela baixa (`short:`): `pt-5 pb-4 gap-2.5`, título de 28 px em largura total (2 linhas), subtítulo de 15 px (1 linha) e itens com `gap-1.5`.
  - Em tela muito baixa (`tiny:`), nos botões, os 3 itens somem.
- **Painel:**
  - padding `pt-6` e `pb = 24 px + env(safe-area-inset-bottom)` (`short:` 20 px);
  - "Entrar" com 24 px e `mb-1`; subtítulo com 14 px e `mb-4` (`short:` `mb-3`);
  - aviso com 12 px, `py-1.5 px-2.5` e `mb-3`;
  - botões com 44 px (`min-h-11`), 15 px e `gap-2`;
  - termos com 12 px e `mt-3`; divisória com `my-2.5`;
  - "Continuar jogando sem conta" com 15 px e 44 px de toque (`inline-flex min-h-11`).
- **Conta das alturas** (estimada, não medida; o aviso tem 2 linhas, os termos também; logo de 34 px):

  | Tela | Roxo (mín.) | Painel sem / com aviso | Total sem / com aviso | Sobra |
  |---|---|---|---|---|
  | 390×844 | 420 | 327 / 384 | 747 / 804 | 97 / 40 px de roxo |
  | 375×667 (`short`) | 278 (título em 2 linhas) | 315 / 372 | 593 / 650 | 74 / 17 px |
  | 375×560 (`short` + `tiny`, sem os itens) | 172 | 315 / 372 | 487 / 544 | 73 / 16 px |

  Com o aviso, a 375×667 e a 375×560 a folga é pequena (16–17 px). O QA mede o `scrollHeight` nas três, com e sem o aviso. Se passar, a página rola alguns pixels; nada é cortado.
- **Checagens:** `npx tsc --noEmit` sem erros; `npm test` passa.

### QA do ajuste 2 (30/11)

Testado pelo bot de QA (teste curto): build de produção (cópia em `next start` na 3100), branch `teste-login` e contas `qa_*` apagadas (0 restantes). A porta 3000 estava livre antes do teste e não foi tocada. `ui-23c`: 49 ✓; os 6 ✗ são o A2-3 do logo, descrito abaixo.

- **A2-1:** sem rolagem nas 3 telas, com e sem o aviso. A página tem a altura exata da tela, e o "Continuar jogando sem conta" fica a 20–24 px do fim. Nada é cortado e não há rolagem lateral.

  | Tela | Folga sem o aviso | Folga com o aviso |
  |---|---|---|
  | 390×844 | 156 px | 99 px |
  | 375×667 | 75 px | 18 px |
  | 375×560 | 74 px | 17 px |

- **A2-2:**
  - A 390×844, o roxo tem 517 px de altura (antes, 408). Há 102 px entre o logo e o título e 102 px entre o título e os itens; com o aviso, 74 px.
  - A 375×667, os espaços são de 48 px sem o aviso e de 19 px com o aviso.
  - Os 3 itens aparecem a 390×844 e a 375×667 e somem a 375×560.
- **A2-3:**
  - Google e Discord têm 44 px, e "Continuar jogando sem conta" também (15 px de letra).
  - Fora do painel: o logo tem 34 px de altura (135 px de largura). Termos e Privacidade têm 14 px de altura, porque são links no meio da frase.
  - Os dois já eram assim antes do ajuste e passam do mínimo de 24 px da WCAG 2.5.8 (o link no meio da frase é exceção). O dono decide se quer 44 px também no logo.
- **Tamanhos no painel:** "Entrar" 24 px, subtítulo 14 px, botões 15 px, termos 12 px; padding de 24/24 (20/20 em tela baixa).
- **A2-4:**
  - O "Carregando" fica no painel e depois segue para `next` (375×560 e 390×844).
  - O passo 2 aparece e rola até o "Salvar usuário" (a página fica com 895 px a 375×560).
- **A2-5:** a 1280×800 e a 1280×720, o login está igual ao de antes:
  - topo de 72 px, título de 56 px, "Entrar" de 32 px;
  - subtítulo de 16 px com margem de 28 px, termos de 13 px;
  - botões de 50 px e último link de 48 px;
  - 2 colunas, sem painel e sem rolagem.

Aprovado pelo QA em 30/11/2026, com a observação do logo e dos links no meio da frase (A2-3).
