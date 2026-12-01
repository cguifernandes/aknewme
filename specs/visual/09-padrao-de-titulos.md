# 09 · Mesmo padrão de título e texto em todas as páginas (menos a home)

Pedido do dono (30/11), validando a staging no celular.

## Problema
Cada página tem um tamanho diferente de título, de selo e de texto. Exemplos do dono:
- "Desafios anteriores" (/archive): o título está grande demais no celular.
- Mais ou Menos: o título ("Compare os dois animes") está pequeno, e o selo ("Mais ou Menos", "Rodada 1") também.

## Regra
- Todas as páginas, **menos a home**, seguem o mesmo padrão de cabeçalho: selo(s) acima do título, título e subtítulo/texto de apoio. Valem os mesmos tamanhos no celular e no computador.
- Páginas que entram, pelo que existe hoje:
  - jogos: Emoji, Opening, Pistas e Mais ou Menos;
  - /archive, /duel, /friends, /account, /support, /plays, /terms, /privacy e /handle;
  - telas de erro e de não encontrado.
  O UI/UX confere a lista.
- O padrão vale também para os textos que fazem sentido padronizar, como os subtítulos de seção e o texto de apoio. O UI/UX decide o que entra.
- O login (spec 23) já tem layout próprio e fica de fora, a não ser que o UI/UX veja motivo.
- Usar as fontes, cores e componentes que já existem. Se possível, criar constantes compartilhadas (ex.: PAGE_TITLE, PAGE_BADGE, PAGE_LEAD) em vez de repetir classes.

## UI (UI/UX: pronta para o Dev)

Sem código alterado. Constantes novas em `src/components/pageHeader.ts`, ao lado de `badge.ts`. **`BADGE` não muda**: a home e o Mais ou Menos (rodadas) usam o selo pequeno e a home não pode mudar (C3). As páginas usam `PAGE_BADGE`.

### U1. Padrão do cabeçalho

| Elemento | Celular (375/390) | Computador (≥768, 1280) | Classes (constante) |
|---|---|---|---|
| Selo | 14 px, negrito, pílula, `px-3 py-1` | 14 px (igual) | `PAGE_BADGE` |
| Título | 28 px, `leading-[1.1]`, até 2 linhas | 48 px (`md:text-5xl`) | `PAGE_TITLE` |
| Texto de apoio | 16 px, `leading-snug`, `text-muted` | 18 px, `leading-relaxed` (`sm:text-lg`) | `PAGE_LEAD` |
| Selo → título | 12 px (`mt-3`) | 16 px (`sm:mt-4`) | dentro de `PAGE_TITLE` |
| Título → texto | 8 px (`mt-2`) | 12 px (`sm:mt-3`) | dentro de `PAGE_LEAD` |
| Tamanho de título entre 640 e 767 | — | 36 px (`sm:text-4xl`) | dentro de `PAGE_TITLE` |

Observação: a escala de 640 px existe para o tablet, para não pular de 28 para 48 px de uma vez.

Sugestão de código (`src/components/pageHeader.ts`):
```ts
/** Cabeçalho de página (fora da home): selo, título e texto de apoio com o mesmo tamanho em todas as páginas */
export const PAGE_BADGE = "inline-flex w-fit items-center rounded-full px-3 py-1 text-sm font-bold";
/** só o texto do título (sem margem), para quem já controla o próprio espaçamento */
export const PAGE_TITLE_TEXT = "font-display text-[28px] leading-[1.1] font-extrabold tracking-tight text-balance text-ink sm:text-4xl md:text-5xl";
/** título com a margem padrão (depois do selo) */
export const PAGE_TITLE = `${PAGE_TITLE_TEXT} mt-3 sm:mt-4`;
/** texto de apoio (depois do título) */
export const PAGE_LEAD = "mt-2 text-base leading-snug text-muted sm:mt-3 sm:text-lg sm:leading-relaxed";
/** título de seção dentro da página */
export const PAGE_SECTION = "font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl";
```
- Cor do selo: continua por quem usa (`bg-lime text-ink` para modo; `bg-track text-ink` para rodada).
- Alinhamento (centro na home-like, `text-center` em /support e erro): fica na página, não na constante.

### U2. Por que 28 px no celular
- 36 px (o que os jogos têm hoje) quebra "Desafios anteriores" e "Compare os dois animes" em telas de 375.
- Estimativa, não medida: "Desafios anteriores" a 28 px cabe em uma linha; "Compare os dois animes" tem cerca de 340 px, então quebra em 2 linhas a 375 (C2 aceita). Medir no QA.

### U3. Lista por página (arquivo:linha)

| Página | O que muda |
|---|---|
| **/archive** (`archive/page.tsx`) | :80 título `text-4xl md:text-5xl` → `PAGE_TITLE` (sem `mt-2`); :83 texto `text-lg` → `PAGE_LEAD`; :115 seção `text-2xl` → `PAGE_SECTION`. Sem selo: a página não tem rótulo de modo. |
| **Emoji** (`games/EmojiGame.tsx`) | :108 selo `BADGE` → `PAGE_BADGE` (e o `LEVEL_TAG` no :112 também); :129 título → `PAGE_TITLE`. |
| **Opening** (`games/OpeningGame.tsx`) | :127 selo → `PAGE_BADGE`; :136 título → `PAGE_TITLE`. |
| **Pistas** (`games/CluesGame.tsx`) | :71 selo → `PAGE_BADGE` (manter `block w-fit`, já coberto); :74 título → `PAGE_TITLE`. |
| **Mais ou Menos** (`games/HigherLowerGame.tsx`) | :257 e :258 selos `BADGE` → `PAGE_BADGE` (o "Rodada N" também); :261 título `text-xl sm:text-4xl md:text-5xl` → `PAGE_TITLE_TEXT`, **sem mexer no `mt-*` nem no `max-sm:short:mt-0`** (espaçamento do Dev); tirar `whitespace-nowrap` (ver U4). |
| **/plays** (`app/plays/page.tsx`) | :147 título `text-4xl` → `PAGE_TITLE`; :148–150 selo → `PAGE_BADGE` (hoje `px-4 py-1.5`); :182, :207 e as outras seções `text-xl`/`text-2xl` → `PAGE_SECTION` (PlaysChart, PlaysDays, PlaysHigherLower, PlaysPixel, PlaysXPosts, PlaysBotLog, PlaysBotStatus, `app/plays/page.tsx:65`). |
| **/support** (`app/support/page.tsx`) | :22 selo (`px-4 py-1.5 text-sm`) → `PAGE_BADGE`, mantendo `text-center w-fit`; :25 título `text-3xl` → `PAGE_TITLE` (mantendo `text-center max-w-3xl`); :28 texto `text-lg` → `PAGE_LEAD` (centralizado). |
| **/friends** (`account/FriendsPanel.tsx`) | :284 título `text-4xl md:text-5xl` → `PAGE_TITLE_TEXT` (sem o `mt` que já tem); :287 texto `mt-1 text-base` → `PAGE_LEAD`; :300, :361 seções → `PAGE_SECTION`. |
| **/account** (`account/AccountPage.tsx`) | :51 título `text-4xl` → `PAGE_TITLE`; :64, :79, :89 seções `text-xl` → `PAGE_SECTION`. |
| **/duel** (`DuelIntro.tsx`) | :146 título `text-4xl` → `PAGE_TITLE_TEXT`; :218 título do desafio `text-4xl md:text-5xl` → `PAGE_TITLE_TEXT` (mantém `mt-6 animate-enter` e `delay`); :303 seção `text-2xl` → `PAGE_SECTION`. |
| **Termos e privacidade** (`components/legal/Legal.tsx`) | :62 título `text-[32px]` → `PAGE_TITLE`; sem selo e sem texto de apoio (o conteúdo começa logo). Os `H2` de `terms/` e `privacy/` ficam como estão (seção de texto corrida, não é título de página). |
| **Erro e não encontrado** (`ErrorScreen.tsx`) | :43 selo `BADGE` → `PAGE_BADGE` (centralizado); :44 título `text-4xl md:text-5xl` → `PAGE_TITLE_TEXT`; :47 texto `text-lg` → `PAGE_LEAD`. |
| **Ajuda de conta / Passo** (`account/ui.tsx`) | :28–31 `Eyebrow` `text-[13px]` → `text-sm` (14 px); :35–38 `Title` `text-[32px]` → `PAGE_TITLE_TEXT` (mantém `mb-3.5` e `animate-reveal`); :43 `Sub` `text-base` → `PAGE_LEAD` sem `mt-2` (ver nota). Quem usa: login e passos da conta. |

Notas:
- **Login (spec 23)** fica de fora. Só `account/ui.tsx` mexe nele (`Title`/`Sub` do passo de conta). `HandleStep.tsx:63` (h2 `text-4xl` do passo 2) e `LoginCard.tsx:124`, `:180` ficam como estão nesta entrega; igualar depois, com a spec 23.
- `Sub` (`ui.tsx:43`) usa `mb-6` no fim. Com `PAGE_LEAD`, o `mt-2` entra; o `mb-6` continua por quem usa.
- **Home** (`app/page.tsx:160`, `:195`): não muda (C3).
- **Fora da lista do pedido**: `EmptyFriends.tsx:14`, `DuelsDialog`, `StatsDialog`, `ProfileDialog`, `HowToPlay`, `EndCard` e `DuelResult` são **janelas** (modal), com título próprio. Ficam fora desta entrega.

### U4. Título que quebra
- `Compare os dois animes` (Mais ou Menos, :261) tem `whitespace-nowrap`. Com 28 px no celular, pode quebrar em 2 linhas: é o comportamento aceito pelo C2. Tirar o `nowrap` só nesse título; o `text-balance` do `PAGE_TITLE_TEXT` evita quebra feia. [decisão do Dev: se o HUD dele não couber, trocar o título para 26 px só no celular]

### U5. Critérios de aceite (UI)
- U-T1. Em todas as páginas da lista, o selo é 14 px, o título 28 px no celular e 48 px no computador (36 px entre 640 e 767), e o texto de apoio 16 px no celular e 18 px no computador.
- U-T2. Margens: selo → título 12 px no celular e 16 px no computador; título → texto 8 px no celular e 12 px no computador.
- U-T3. Nenhum título passa de 2 linhas em 375 nem corta.
- U-T4. A home (`app/page.tsx`) e o `BADGE` da home não mudam.
- U-T5. O espaçamento de topo do Mais ou Menos (`mt-*` e `max-sm:short:mt-0` do `HigherLowerGame.tsx:261`) não muda.
- U-T6. `tsc` e `npm test` passam (Dev).

### Não verificado
- Larguras estimadas (340 px para "Compare os dois animes" a 28 px) não foram medidas. O QA mede em 375 e 1280.
- Os tamanhos de selo a 14 px não foram testados no HUD do Mais ou Menos em 375.

## Critérios de aceite
- C1. Em todas as páginas da lista, título, selo e texto de apoio têm os mesmos tamanhos e margens, no celular e no computador.
- C2. Nenhum título quebra de forma estranha no celular: no máximo 2 linhas e sem cortar.
- C3. A home não muda.
- C4. `tsc` e `npm test` passam.

## Fluxo
UI/UX → Dev → QA, sem prints (pedido do dono).

## Evidências (30/11)
- **Constantes:** `src/components/pageHeader.ts` com `PAGE_BADGE`, `PAGE_TITLE_TEXT`, `PAGE_TITLE`, `PAGE_LEAD` e `PAGE_SECTION`, como a U1. A mais: `PAGE_LEAD_TEXT` (o texto de apoio sem a margem), para o `Sub` de `account/ui.tsx`, que já controla o próprio espaçamento.
- **Aplicado, como a U3:**
  - /archive (título, texto de apoio e seção);
  - Emoji, Opening e Pistas (selo, nível e título);
  - Mais ou Menos: só o tamanho dos selos e do título (`PAGE_TITLE_TEXT`), sem o `whitespace-nowrap`; o espaçamento do topo (`mt-1 sm:mt-3 md:mt-5`, sem os `max-sm:short:` que já tinham saído) não mudou;
  - /plays: título, selo e as seções da página e de `PlaysChart`, `PlaysDays`, `PlaysHigherLower`, `PlaysPixel`, `PlaysXPosts`, `PlaysBotLog` e `PlaysBotStatus`;
  - /support: selo, título e texto de apoio, centralizados; saiu o `gap-y-2`, e as margens vêm das constantes;
  - /friends: título, texto de apoio e a seção "Seus amigos";
  - /account: título e 3 seções;
  - /duel: os 2 títulos e a seção;
  - termos e privacidade (`Legal.tsx`): título;
  - erro e não encontrado (`ErrorScreen.tsx`): selo, título e texto de apoio;
  - `account/ui.tsx`: `Eyebrow` com 14 px, `Title` e `Sub`.
- **Não mudou:**
  - a home e o `BADGE`;
  - o login (spec 23), o `HandleStep` e as janelas;
  - em /friends, o rótulo pequeno "Enviados" (`SECTION_TITLE`, maiúsculas em `text-muted`). A U3 pede `PAGE_SECTION` nele, mas é um rótulo, não um título de seção: com 24 px, ficaria maior que "Seus amigos". O QA confere.
- **Checagens:** `npx tsc --noEmit` sem erros; `npm test` passa. Sem navegador: U-T1 a U-T3 ficam com o QA.

## QA (30/11)

Testado pelo bot de QA, sem prints (pedido do dono): build de produção (cópia na 3100), 375×667 e 1280×800, contas `qa_*` apagadas. A porta 3000 estava livre e não foi tocada. `ui-v09`: 117 ✓, 8 ✗; os ✗ são os 3 itens abaixo e a /plays.

**✓ Passou (U-T1 a U-T3, C1 e C2)**
- **Títulos:** 28 px no celular e 48 px no computador (`leading 1.1`) em /archive, Emoji, Opening, Pistas, Mais ou Menos, /support, /friends, /account, /duel (o "Esse desafio não abriu"), /terms, /privacy e a de não encontrado.
- **Selos:** 14 px em todas. Do selo ao título: 12 px no celular e 16 px no computador.
- **Texto de apoio:** 16/18 px, a 8/12 px do título, em /archive, /support, /friends e na de não encontrado.
- **A 375:** nenhum título passa de 2 linhas, nada é cortado e não há rolagem lateral. Opening, Pistas e /support ficam em 2 linhas; o resto, em 1.

**Observações (não bloqueiam)**
- **Mais ou Menos:** do selo ao título há 4 px no celular e 20 px no computador, não 12/16. É o espaçamento que a U-T5 mandou manter, mas a 375 fica mais apertado que nas outras páginas.
- **/duel na tela de erro ("Esse desafio não abriu"):** o texto embaixo do título fica com 16 px e a 8 px também no computador (as outras páginas têm 18 px e 12 px). A U3 não pedia esse texto; vale passar para `PAGE_LEAD`.
- **/terms e /privacy:** o 1º parágrafo fica com 16 px e a 8 px no computador. Está certo pela U3: lá não há texto de apoio, o conteúdo começa logo.
- **"Enviados" em /friends:** pelo código, é um rótulo de 12 px em maiúsculas cinza (`SECTION_TITLE`) dentro do bloco de pedidos, e "Seus amigos" é um título de 20/24 px. Como rótulo, faz sentido e não fica estranho. Com `PAGE_SECTION`, ficaria do tamanho de "Seus amigos". Não vi na tela: a conta de teste não tinha pedido enviado.
- **Home (C3):** `app/page.tsx` e `badge.ts` não mudaram nesta entrega (a última alteração foi em 27/11 e 26/11). O título da home tem 36/48 px e o selo "Desafio diário", 11/12 px.

**Não testado**
- /plays: sem a chave do dono, a página dá "não encontrado".
- /duel com um desafio válido e /handle.
- A tela de erro (`error.tsx`): usa o mesmo `ErrorScreen` da página de não encontrado, que passou.

Aprovada pelo QA em 30/11/2026, com as observações acima.
- **QA (30/11), 2 ajustes:**
  1. Mais ou Menos: do selo ao título, 12 px também no celular (`mt-3`; era `mt-1`). O computador continua com `md:mt-5`, e entre 640 e 767 px nada muda (`mt-3`).
  2. /duel, "Esse desafio não abriu": o texto embaixo do título usa `PAGE_LEAD` (16 px a 8 px no celular, 18 px a 12 px no computador).
  - `npx tsc --noEmit` sem erros; `npm test` passa.

### Reteste dos 2 ajustes (30/11)
- **Mais ou Menos a 375:** do selo ao título, 12 px.
- **/duel, tela "Esse desafio não abriu":** o texto de apoio tem 16 px a 8 px do título a 375 e 18 px a 12 px a 1280 (`PAGE_LEAD`).

As duas observações anteriores estão resolvidas.
- **Título sobre fundo roxo (01/12):** o título do convite em /duel (`DuelIntro.tsx`, "Não acertou o desafio #206. Consegue bater?") estava em ink sobre o cartão roxo. O `PAGE_TITLE_TEXT` traz `text-ink`, e juntar `text-white` na mesma classe brigaria pela ordem do CSS. Agora há a variante `PAGE_TITLE_LIGHT` (`pageHeader.ts`, mesmo tamanho, branco), usada nesse título. Conferi os outros usos de `PAGE_TITLE*`/`PAGE_LEAD`: "Esse desafio não abriu" (`DuelIntro`) e o `ErrorScreen` ficam sobre o fundo claro da página, então o ink está certo. Nenhum outro uso fica sobre roxo.
- **"Como foi o #N?" no celular (`DailyFeedback.tsx`, 01/12):** a 375 px cada cartão das 3 colunas tem ~85 px úteis, e "Difícil demais" em negrito precisa de ~95–100 px. Por isso, no celular, os 3 níveis viram 3 linhas iguais, com nome e dica numa linha, sem quebra, e 44 px de altura. "Os animes de hoje" fica em cima, e "Gostei" e "Não curti" ficam lado a lado com 44 px. A partir de `sm`, igual a antes.

### QA do título branco no /duel (01/12)
- **Convite com "Não acertou o desafio #N. Consegue bater?":** o título fica branco (`rgb(255, 255, 255)`) sobre o cartão roxo, com 28 px a 375 e 48 px a 1280.
- Os outros títulos não foram medidos de novo nesta rodada; a constante deles não mudou.

Aprovado pelo QA em 01/12/2026.
