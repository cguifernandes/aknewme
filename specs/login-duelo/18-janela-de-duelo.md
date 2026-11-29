# Janela de duelo: explicação, botões com ícone e convite até meia-noite

Estado: **pedido do dono, aprovado (28/11)**. Caminho: Produto (Fofinho) → UI/UX (Burrinho) → spec → Dev → QA.
Fontes: textos e prazo do Produto; layout da UI/UX (copiado abaixo, a partir da seção "Spec de UI"). Onde esta parte de cima e a de baixo divergirem, **vale esta parte de cima**.

## A. Decisões (fecham as suposições da seção 11 da UI)

1. **Título da janela:** "Duelo de hoje" (não "Duelar"). O nome do amigo fica só no `aria-label` do `<dialog>` ("Duelar com {nome}").
2. **Ícone:** `MODE_ICON` (🎭 Emoji, 🎵 Opening, 🔎 Pistas), exportado de `game.ts`.
3. **Texto de 16 px e 48 px de altura** em todos os botões da lista de modos (`ChallengeModes`), com e sem amigo (janela "Duelar" e "Chamar pro duelo"). Substitui o 14 px da B6 da spec visual/08; todos continuam do mesmo tamanho entre si. O botão do fim de jogo (`EndCard`) e o `NextDuel` não mudam.
4. **Explicação em passos (formato B)**, acima dos cartões, no bloco "Como funciona".
5. **Erro** fica até a próxima ação, com `role="alert"`.

## B. Textos (Produto)

- Título: **"Duelo de hoje"**.
- Bloco "Como funciona":
  1. Jogue o modo antes: o duelo usa o seu resultado de hoje.
  2. Enviar duelo avisa seu amigo, que joga o mesmo desafio para superar você.
  3. O placar aparece em Duelos quando os dois terminarem.
  - Linha final, menor: "Prefere mandar por fora? Copiar link envia o mesmo duelo por outro app, sem aviso na conta dele."
- Botão por estado: não jogado = "Jogue agora"; jogado = "Enviar duelo" + "Copiar link"; enviado e esperando = **"Duelo enviado · até meia-noite"** (sem contagem); aceito = **"Duelo aceito"**; terminado = "Ver placar".
- Em `src/lib/duelTexts.ts`: `dialogTitle`, `dialogHint` (sem o nome), `sent`, `accepted` e o "expira em" de `challengedHint` (o aviso de quem recebe passa a dizer "até meia-noite").

## C. Prazo do convite: até meia-noite (Produto)

- O convite do "Enviar duelo" vale **até a meia-noite do dia do desafio, no horário de Brasília** (o mesmo fuso de `game.ts`), no lugar dos 2 min de `INVITE_SECONDS`. `expires_at` no banco e o TTL da trava no Redis passam a ser os segundos até essa meia-noite. Manter `DUEL_INVITE_SECONDS` só para os testes encurtarem o prazo.
- Continua um convite por amigo, modo e dia (trava e índice único): o prazo longo não aumenta os avisos.
- **Remover amigo** solta a trava do Redis e encerra os convites abertos entre os dois.
- Quem recebe, deslogado na hora, vê o aviso ao entrar, se ainda for o mesmo dia.
- Convite vencido some da lista (aviso da conta) à meia-noite. Não usar "perdido".
- **Investigação do Dev (28/11):** a causa do "desafio que some" é o prazo de 2 min; deslogado não há aviso. Bug extra: o "Copiar link" usa o mesmo id do convite, então, depois do prazo, o amigo logado que abre o link copiado recebe 410 no aceite e o /duel mostra "Esse convite de duelo expirou", sem jogar.
- **Correção:** o vencimento do convite só tira o aviso da conta. No /duel, um aceite recusado por prazo (410) não bloqueia o duelo: ele segue como um link comum de duelo, sem contar como aceite do convite. A mensagem **"Esse duelo já encerrou"** (sem Aceitar) só aparece quando um link comum daquele mesmo duelo também não poderia mais ser jogado.

## D. Critérios extras (além da A1–A6 da UI)

- D1. Título "Duelo de hoje" e os 3 passos visíveis; nenhum texto visível com o nome do amigo.
- D2. Convite enviado às 10h continua visível para o amigo às 23h59 e some à 0h (Brasília); com o prazo de teste encurtado, o mesmo vale em segundos.
- D3. Amigo deslogado na hora do envio vê o aviso ao entrar no mesmo dia.
- D4. Depois do prazo do convite, abrir o link (do aviso ou do "Copiar link") se comporta igual a um link comum do mesmo duelo: dá para jogar se o link comum dá; senão, "Esse duelo já encerrou", sem Aceitar. Nunca "Esse convite de duelo expirou" bloqueando um duelo jogável.
- D5. Remover o amigo solta a trava e o convite aberto some para os dois.
- D6. `tsc` e `npm test` passam (Dev). QA: computador e celular, todos os estados, segurança das rotas de convite.

## E. Ajustes do dono depois do teste na staging (28/11)

1. **"?" ao lado do "Fechar"**, igual ao da janela de desafiar do fim de jogo (`DuelHelp`, mesmo tamanho do `CloseButton`). O "Como funciona" (os 3 passos e a linha do "Copiar link") sai do bloco lavanda fixo e passa a abrir pelo "?", no balão do `DuelHelp`. A janela abre direto nos cartões dos modos.
2. **Ícones iguais aos da home** (no lugar dos emojis 🎭/🎵/🔎 do `MODE_ICON`), em miniatura, no lugar do círculo `size-10`:
   - Emoji: a fileira de emojis da prévia da home (🦊 🍥), 2 emojis pequenos lado a lado;
   - Opening: o círculo `bg-grape` com o `faPlay` branco, igual ao da home;
   - Pistas: o leque de cartas da home em miniatura (2 cartinhas `bg-grape` inclinadas, sem texto).
   Tudo `aria-hidden`. Se uma miniatura não ficar legível em 40 px, avisar nas evidências em vez de inventar outro ícone.
3. **Janela mais larga**: de `30rem` para `36rem` (`w-[min(36rem,calc(100%-2rem))]`). No computador, "Duelo enviado · até meia-noite" cabe em uma linha ao lado do "Copiar link". No celular os botões continuam empilhados em largura total, também sem quebrar.

- E1. "?" ao lado do "X" abre e fecha o "Como funciona" (clique, Esc, teclado), sem o bloco fixo na janela.
- E2. Os três cartões com as miniaturas dos desenhos da home.
- E3. "Duelo enviado · até meia-noite" em uma linha em 1280 e em 375.

---

# Spec de UI: janela "Duelar" (lista de amigos)

Estado: **proposta** para o Dev aknewme. Pedido do dono (28/11). Sem código alterado.
Explicação do duelo: texto e formato finais do Produto (Fofinho).

## 1. O que muda

1. Botões maiores, com o ícone de cada modo.
2. Sai da janela o nome do usuário, no título e na explicação.
3. Entra um espaço para a explicação do duelo (só o lugar e o formato).

## 2. Layout da janela

- **Título:** "Duelar". [suposição: texto final pelo Produto]
- **Sem subtítulo com nome.** Hoje `ChallengeDialog.tsx:32` mostra `DUEL_TEXT.dialogHint(name)`. Sai.
- **Bloco de explicação** (acima dos cartões): `rounded-2xl bg-track p-4`, título "Como funciona" em `text-sm font-bold text-ink` [suposição], e o corpo em `text-sm text-muted`.
  - Formato A (linha curta): 1 a 2 linhas de texto.
  - Formato B (passos): 2 ou 3 itens numerados. Número em círculo `size-6 bg-grape text-white`, texto `text-sm text-ink`.
  - Hoje só existe o placeholder: `[texto do Produto]`.
- **Cartões:** os três modos, em ordem Emoji, Opening, Pistas. Lista `grid gap-3`.
- **Altura:** no celular a janela passa de 667 px com os três cartões e a explicação. A janela precisa rolar por dentro: `max-h-[calc(100dvh-2rem)] overflow-y-auto`.

## 3. Ícone de cada modo

- Usar o `MODE_ICON` que o site já usa para identificar o modo (`game.ts:172`, nas mensagens de compartilhar): Emoji 🎭, Opening 🎵, Pistas 🔎.
- Renderizado em `text-2xl` dentro de círculo `size-10 rounded-full bg-track`, `aria-hidden="true"`.
- **Dev:** `MODE_ICON` não é exportado. Precisa de `export` para ser usado no cartão.
- Alternativa, se o dono quiser o visual da home: Opening com o círculo `faPlay` (`page.tsx:50-53`). Emoji e Pistas não têm um ícone único na home (fileira de emojis e leque de cartas). [suposição: dono escolhe]

## 4. Cartão do modo: estados

Cartão: `rounded-2xl border-2 border-track p-4`. Cabeçalho: ícone + nome (`font-display text-lg font-extrabold text-ink`).

Botões: **altura 48 px (`min-h-12`), texto `text-base font-bold`**, pílula (`rounded-full`). Os dois se empilham no celular e ficam lado a lado no computador.

| Estado | Quando | Botão principal | Botão "Copiar link" | Cor e tokens |
|---|---|---|---|---|
| Não jogado | modo sem resultado hoje | "Jogue agora →" (link para o modo), largura total | não aparece | `bg-lime text-ink sweep-lime-deep` (LIME_DARKEN) |
| Pode enviar | jogado, sem convite | "Enviar duelo" | ativo, "Copiar link" com ícone de link | principal `bg-grape text-white sweep-lime`; secundário `border-2 border-lavender bg-paper text-grape` |
| Enviando | ao tocar em "Enviar duelo" | spinner centralizado, texto oculto, `aria-busy` | ativo | grape; botão a 60% com cursor `progress` (spec 08) |
| Enviado com contagem | convite esperando | ✓ "Duelo enviado · 1:59" (contagem regressiva), desativado | ativo | `bg-lime-deep text-ink`, cheio (exceção de `disabled-full`, spec 08) |
| Aceitou | amigo abriu o convite no prazo | ✓ "Aceitou", desativado | desativado | `bg-lime-deep text-ink`, a 60% (spec 08) |
| Ver placar | amigo já terminou | "Ver placar", abre o duelo | desativado | `bg-grape text-white` |
| Erro | falha ao enviar | X centralizado, texto oculto | ativo | `bg-danger text-white`; mensagem embaixo em `text-sm font-bold text-danger` (5,1:1) |
| Carregando | consulta dos convites ainda não chegou | dois blocos de skeleton na mesma altura e largura | — | `role="status"`, `aria-label="Carregando"` |
| Link copiado | depois de "Copiar link" | "Copiar link" vira "Link copiado!" + ✓ por 2,5 s | — | o secundário `text-grape` |

**Mudança proposta no erro:** a mensagem hoje some em 2,5 s (`FriendChallengeButton.tsx:21`, `:96`). Fica até a próxima ação, para dar tempo de ler.

## 5. Tamanho e toque

- Botões: 48 px de altura (mínimo 44 px no celular). Sobre o toque de 44 px, o 48 px dá folga para o polegar.
- Cartão: `p-4`. Ícone `size-10`. Espaço entre cartões `gap-3`.
- **Conflito com a spec 08 (B6):** lá o texto da lista ficou em 14 px (`text-sm`). Esta proposta sobe para 16 px (`text-base`). Dono confirma. [suposição]

## 6. Computador e celular

- **Celular, 375 px:** janela com 343 px de largura. Botões empilhados, largura total: "Enviar duelo" em cima, "Copiar link" embaixo, 48 px cada.
- **Computador, a partir de 640 px (`sm`):** `grid-cols-[1fr_auto]`. "Copiar link" com `sm:w-36`. O botão principal ocupa o resto (~216 px). "Duelo enviado · 1:59" é o texto mais longo: testar a 640 px, pode precisar de `truncate`.

## 7. Cores e tokens

Só tokens de `globals.css`, sem hex:
- `grape` (botão primário), `lime` e `lime-deep` (Jogue agora, enviado e aceito), `ink` (texto), `muted` (explicação), `track` (fundo do bloco de explicação e do ícone), `lavender` (borda do "Copiar link"), `paper`, `danger` (erro).
- Desativado: 60% pela regra global. Exceções: "Duelo enviado · M:SS" fica cheio (`disabled-full`). Ocupado: 60% com cursor `progress`.
- Sem hover com efeito no desativado (spec 08, B2).

## 8. Acessibilidade

- **Título da janela:** o nome sai do texto visível, mas continua no nome acessível. Trocar `aria-labelledby="challenge-title"` por `aria-label="Duelar com {nome}"` no `<dialog>` (`ChallengeDialog.tsx:21`). Assim o leitor de tela ainda diz com quem é o duelo.
- **Botões com `aria-label` que não dependem do nome visível:** "Enviar duelo no Emoji", "Copiar link do Emoji", "Jogue agora no Opening". O modo vai no rótulo, e o nome vem do título da janela.
- Ícone do modo: `aria-hidden`.
- Erro: `role="alert"` na mensagem (hoje não tem; a live region sr-only só anuncia). 02-ux, acessibilidade.
- Foco visível: `outline-2 outline-offset-2 outline-grape` (o `FOCUS` que já existe).
- Movimento reduzido: o spinner fica parado (regra global de `globals.css`).

## 9. Critérios de aceite

- A1. Nenhum texto visível da janela traz o nome do usuário.
- A2. Cada cartão tem o ícone do modo, com os 8 estados da seção 4 renderizados.
- A3. Todos os botões com 48 px de altura, e nunca abaixo de 44 px, em 375 px.
- A4. O dialog rola por dentro em 375×667 sem cortar o último cartão.
- A5. Sem cor fora dos tokens; desativados a 60%, com a exceção do "Duelo enviado".
- A6. Leitor de tela: título da janela com o nome; botões com o modo no rótulo; erro anunciado com `role="alert"`.

## 10. Diferenças para o Dev (arquivo:linha)

| Arquivo | Linha | Hoje | Proposta |
|---|---|---|---|
| `ChallengeDialog.tsx` | 21 | `aria-labelledby` no título com nome | `aria-label="Duelar com {nome}"` |
| `ChallengeDialog.tsx` | 28 | título com `dialogTitle(name)` | título "Duelar" |
| `ChallengeDialog.tsx` | 32 | `dialogHint(name)` | sai; entra o bloco de explicação |
| `lib/duelTexts.ts` | 10–11 | `dialogTitle`, `dialogHint` com nome | trocar pelos textos finais |
| `ChallengeModes.tsx` | 128 | cartão `p-3` sem ícone | `p-4` com ícone do modo |
| `ChallengeModes.tsx` | 162 | "Jogue agora" `min-h-11 text-sm` | `min-h-12 text-base` |
| `account/FriendChallengeButton.tsx` | 19 | `PILL` com `min-h-11 text-sm` | `min-h-12 text-base` |
| `account/FriendChallengeButton.tsx` | 21, 96 | erro some em 2,5 s | erro fica até a próxima ação |
| `account/FriendChallengeButton.tsx` | 204–208 | erro sem `role` | `role="alert"` |
| `game.ts` | 172 | `MODE_ICON` não exportado | `export` |

## 11. Suposições a confirmar

1. Título "Duelar" (e o texto final vem do Produto).
2. Ícone: `MODE_ICON` (recomendado) ou `faPlay` só no Opening.
3. Texto de 16 px nos botões da lista (muda a B6, que pedia 14 px).
4. Explicação em formato A (linha) ou B (2–3 passos), e a posição acima dos cartões.
5. Mensagem de erro fica até a próxima ação.

## Evidências (28/11)

- **Janela (`account/ChallengeDialog.tsx`):** título visível "Duelo de hoje"; o nome do amigo só no `aria-label` do `<dialog>` ("Duelar com {nome}"; o "Duelar" da linha do amigo também usa esse rótulo). Bloco "Como funciona" em `bg-track` com os 3 passos numerados (círculo `bg-grape` branco) e a linha final menor sobre o "Copiar link". A janela rola por dentro (`max-h-[calc(100dvh-2rem)] overflow-y-auto`).
- **Cartões (`ChallengeModes.tsx`):** `p-4`, ícone `MODE_ICON` (exportado de `game.ts`) em círculo `size-10 bg-track text-2xl`, `aria-hidden`. Todos os botões da lista com 48 px e 16 px: "Jogue agora" (`min-h-12 text-base`, `aria-label` "Jogue agora no {modo}"), o `ChallengeButton` `size="sm"` (agora `min-h-12 text-base`; substitui o 14 px da B6 da spec 08) e o `FriendChallengeButton`; Skeleton em `h-12`. O `EndCard` e o `NextDuel` não mudaram.
- **Estados (`account/FriendChallengeButton.tsx`):** "Duelo enviado · até meia-noite" (sem contagem; cor cheia, `disabled-full`); "Duelo aceito" (60%); "Ver placar" como antes. `aria-label` com o modo ("Enviar duelo no {modo}", "Copiar link do {modo}"). O erro fica até a próxima ação (Enviar duelo de novo ou Copiar link) e tem `role="alert"`.
- **Prazo (`lib/duelChallenges.ts`):** `inviteSeconds(day)` = os segundos até a meia-noite de Brasília que fecha o dia do desafio. `expires_at` e o TTL da trava no Redis usam esse valor; `DUEL_INVITE_SECONDS` vale só para os testes. Enviar depois que o dia acabou dá 410. Teste novo `scripts/check-invite.mjs` (no `npm test`): 10:00 → 14 h, 23:59 → 60 s, 0:00 → 0.
- **Remover amigo (`lib/friends.ts` → `closeInvitesBetween`):** apaga os convites abertos (não aceitos) entre os dois, nos dois sentidos, e solta as travas no Redis.
- **Cartão "Desafios":** "o placar aparece depois que você jogar · até meia-noite"; saiu a contagem por segundo.
- **/duel (`DuelIntro.tsx`), com a correção da investigação:** o aceite vai em segundo plano e um 410 por prazo não bloqueia mais. O duelo segue como link comum, sem contar como aceite (o "Copiar link" usa o mesmo id). "Esse duelo já encerrou" (com "Os duelos valem só no dia do desafio. Jogue o de hoje.", sem Aceitar) aparece quando o link é de um dia que já passou, ou seja, quando nem o link comum pode mais ser jogado. Saíram o "Esse convite de duelo expirou" e o "Conferindo o convite…".
- **D3 (deslogado na hora):** o convite fica no banco até a meia-noite; ao entrar no mesmo dia, ele aparece no cartão "Desafios" e na bolinha do Amigos (o toast ao entrar ficou fora, como decidido).
- Sem migração.
- **Checagens:** `npx tsc --noEmit` sem erros; `npm test` passa (check-replay 35, check-streak, check-catalog 5, check-hl 7, check-handle 6, check-pagination, check-live 2, check-races 3, check-invite 4). Sem build, navegador e prints: A1–A6 e D1–D5 na tela ficam para o QA.

### Evidências da seção E (28/11)

- **"?" ao lado do "Fechar" (`ChallengeDialog.tsx`):** o `DuelHelp` do fim de jogo, mesmo tamanho do `CloseButton`, agora recebe os passos e a linha final por props (`steps`, `foot`). A janela passa os 3 passos e a linha do "Copiar link"; o fim de jogo segue com o passo a passo dele. Abre com o mouse em cima, com o foco ou com o toque; fecha ao sair, com um 2º clique no "?" e com Esc (o Esc fecha só o balão, não a janela). Saiu o bloco lavanda fixo: a janela abre direto nos cartões.
- **Miniaturas (`ChallengeModes.tsx`, `ModeMini`)**, 40 px e `aria-hidden`: Emoji = 🦊🍥 lado a lado (`text-lg`); Opening = círculo `bg-grape` com o `faPlay` branco; Pistas = 2 cartinhas `bg-grape` inclinadas (a da frente com contorno branco para separar as duas). Valem também no "Chamar pro duelo", que usa a mesma lista. Sem teste no navegador, não dá para garantir que as três ficam legíveis em 40 px; a do Pistas (cartinhas de 18×24 px) é a mais arriscada: QA confere.
- **Largura:** 36rem (`w-[min(36rem,calc(100%-2rem))]`). No celular, a 16 px, "Duelo enviado · até meia-noite" com o check não cabe em 375 px (conta: ~274 px de conteúdo para ~235 px). Para ficar em uma linha sem baixar o tamanho: no celular, o espaço interno da janela vai a `p-4`, o do cartão a `p-3` e o do botão a `px-3`, o check desse estado some (`max-sm:hidden`), e o texto tem `whitespace-nowrap` + `truncate` por segurança (no computador, tudo como antes, com o check). Pela conta, cabe com pouca folga: QA mede em 375.
- **Checagens:** `npx tsc --noEmit` sem erros; `npm test` passa (9 suítes, com check-invite). Sem build, navegador e prints: E1–E3 ficam para o QA.
- **Botões de volta ao padrão da 08 (28/11, a pedido do dono):** "Jogue agora", "Desafiar no …"/"Enviar duelo" (`ChallengeButton size="sm"`) e o `FriendChallengeButton` voltaram a 44 px (`min-h-11`), 14 px e `px-4`, todos iguais. O ✓ do "Duelo enviado" aparece também no celular e saiu o `px-3` só do celular. Janela (`p-4` no celular) e cartão (`p-3`) ficam com o espaço menor, porque a 14 px a conta dá ~269 px para ~267 com o espaço anterior e ~283 com o atual. O `truncate` segue de segurança. QA mede em 375.
- **"?" por estado e em grape (28/11, a pedido do dono):** o `DuelHelp` (janela "Duelo de hoje" e janela de desafiar do fim de jogo) não abre mais pelo foco: o foco automático do `showModal` no "?" deixa o balão fechado. Abre com o mouse em cima (só mouse) e abre/fecha por estado com clique, toque e Enter/Espaço (`aria-expanded`, `aria-controls`). Esc fecha só o balão (com o balão fechado, o Esc segue fechando a janela) e clique fora fecha. Cor: "?" aberto e balão em `grape` no lugar de `ink`. Contraste: branco sobre grape 8,0:1, lavender do rodapé sobre grape 5,5:1, número ink sobre a bolinha lime 12,8:1 (a bolinha contra o grape: 6,4:1).
- **Prazo no "?" (28/11, a pedido do dono):** o botão enviado fica só "Duelo enviado" com o ✓ (computador e celular). O prazo foi para o passo 2 do "?": "Enviar duelo avisa seu amigo, que tem até meia-noite para jogar o mesmo desafio e superar você." O cartão "Desafios" de quem recebe segue com "até meia-noite". Com o texto curto, a janela volta a `p-6` e o cartão a `p-4` no celular: a 14 px, "Duelo enviado" com o ✓ ocupa ~154 px para ~259 em 375. O `truncate` fica de segurança.
- **D5, remover amigo encerra os convites (28/11):** em `closeInvitesBetween` (`src/lib/duelChallenges.ts`), faltavam as aspas em `'duel_challenge'`. A consulta falhava e o erro era engolido, então remover um amigo não encerrava nada. Corrigido, e a falha agora vai para o log com o código (`[duel] close invites`), como nas outras consultas. Procurei o mesmo problema nas outras consultas de `src/` (`type`/`role`/`status` sem aspas): não há outro. Teste no teste-login com o `removeFriend` de verdade: duelo_bia (Emoji enviado, não aceito) → o convite some e a trava `duelinv:…` sai do Redis; duelo_caio → sai o Opening em aberto e fica o Emoji já aceito (só os não aceitos encerram); duelo_hugo (2 convites recebidos) → somem os dois. Depois, seed remontado (`scripts/seed-duel-states.mjs`).

## QA (28/11)

Testado pelo bot de QA: build de produção do código de 28/11 à tarde, já com a spec 19 (cópia em `next start` na 3100). Branch `teste-login`, Redis local do QA e contas `qa_*` próprias, apagadas no fim (0 restantes). A massa da @guiizitos não foi usada nesta spec. Sem prints. Medido em 1280×800 e 375×667, com mouse, toque e teclado de verdade (CDP).

Os cartões (visual, os estados, 48 px/14 px, o kana no lugar das miniaturas de E2 e "Duelo enviado ✓" numa linha de E3) seguem a spec 19, que vale por cima, e foram testados lá.

**✗ Falhas (2)**
1. **"?" com o mouse: o clique fecha o balão que o hover acabou de abrir.** Quem usa mouse passa por cima do "?" (o balão abre), clica e o balão fecha. Para deixar aberto, é preciso clicar de novo. A seção E pede "fecha com um 2º clique no '?'": o 1º clique deveria fixar o balão.
   - Reproduzir: 1280, /friends → "Duelar" → mover o mouse até o "?" e clicar. Depois do clique, `aria-expanded="false"`. O mesmo acontece no "?" da janela de desafiar do fim de jogo.
   - Teclado e toque funcionam: Enter abre, Espaço fecha, e no celular o toque abre e o toque fora fecha.
   - Arquivo: `src/components/DuelHelp.tsx`, no `onClick` (`setPinned(!open)` com `open = pinned || hover`). Com o hover ativo, o clique deveria fixar (`setPinned(true)`), e não alternar.
2. **"Esse duelo já encerrou" não aparece para link de um dia que já passou.** Links de duelo dos dias 202 (ontem), 201 e 193 abrem a tela normal do convite, com "Desafio #N" e "Aceitar desafio", com e sem conta.
   - Reproduzir: abrir `/duel?m=pistas&day=201&vs=Ana&g=🟩⬜⬜⬜⬜&w=1&id=<qualquer>`.
   - A evidência da spec diz que esse link deveria mostrar "Esse duelo já encerrou" sem Aceitar.
   - Causa provável: em `src/components/DuelIntro.tsx` (~linha 122), a condição `linkDay < playDay()` nunca é verdadeira, porque o `playDay()` lê o `?day` da própria URL (`src/lib/challenge.ts`).

**✓ Passou**
- **D1:** o título visível é "Duelo de hoje". O nome do amigo só aparece no `aria-label` do `<dialog>` ("Duelar com …"), nunca no texto.
- **E1:**
  - A janela abre direto nos cartões, sem o bloco fixo.
  - O "?" recebe o foco ao abrir, mas o balão fica fechado.
  - Enter abre, Espaço fecha, Esc fecha só o balão e o 2º Esc fecha a janela. Hover abre e sair fecha. Clique fora fecha.
  - No celular, o toque abre e o balão fica dentro da tela (borda direita em 292 px).
- **"?" em grape nas duas janelas:** aberto, o "?" e o balão são rgb(75, 43, 214), na janela "Duelo de hoje" e no fim de jogo.
- **Passo 2 do "?":** "Enviar duelo avisa seu amigo, que tem até meia-noite para jogar o mesmo desafio e superar você." Mais os passos 1 e 3 e a linha do "Copiar link".
- **Enviado:** "Duelo enviado ✓", sem contagem, desativado e com cor cheia.
- **C, prazo até meia-noite:**
  - `expires_at` = 03:00 UTC do dia seguinte (meia-noite de Brasília) e a trava do Redis com TTL até lá (30925 s para 30926 s faltando).
  - A diferença de 5 s no `expires_at` vem do relógio desta máquina, que está 5 s atrás do banco (medido). Na Vercel o relógio é sincronizado.
  - O POST válido devolve `expiresIn` em segundos até a meia-noite. Convite de um dia que já acabou = 410.
- **D2 (com o prazo encurtado no banco, como o `DUEL_INVITE_SECONDS` faria):** o convite fica visível no cartão "Desafios" e some sozinho no fim do prazo (21 s para ~22 s), sem recarregar.
- **D3:** com Bia fora na hora do envio, ao entrar no mesmo dia ela vê "… te desafiou no Pistas #203", "o placar aparece depois que você jogar · até meia-noite" e a bolinha no Menu.
- **D4:**
  - O link do convite vencido abre como link comum ("Aceitar desafio", sem "Esse convite de duelo expirou"). Dá para jogar, e o resultado vai para a conta ligado a quem desafiou, sem gravar aceite do convite.
  - O mesmo link aberto por outra conta, ou sem conta, também abre normal.
- **D5:**
  - Remover o amigo pela tela encerra os convites não aceitos nos dois sentidos e mantém o aceito (3 convites → 1, o aceito).
  - As travas do Redis saem (`duelinv:…` de cada lado: 1 → 0). O convite some para quem recebeu.
- **A4:** em 375×667 a janela rola por dentro (`overflow-y: auto`, 778 px de conteúdo em 635 px). O último cartão aparece inteiro e não há rolagem lateral.
- **Segurança das rotas:**
  - Convite: sem sessão 401, outra origem 403, não amigo 403, placar inventado 409, um por amigo/modo/dia (409 `pending`).
  - Aceite: sem sessão 401, outra origem 403, quem não recebeu 404.
  - GET sem sessão 401; outra conta não vê os convites alheios.
- **D6:** `tsc`, `npm test` (9 suítes, com o `check-invite`), `check:data` e o build passam.

~~Não aprovada: 2 itens (o clique do "?" com o mouse e "Esse duelo já encerrou").~~ Os dois foram corrigidos: veja o reteste abaixo.
- **Falhas do QA (28/11), corrigidas:**
  - **"?" com o mouse (`DuelHelp.tsx`):** com o balão aberto só pelo hover, o 1º clique agora fixa o balão (ele continua aberto ao tirar o mouse) e o 2º fecha. No toque e no teclado não há hover: o clique, Enter e Espaço abrem e fecham direto, como antes. Vale para as duas janelas.
  - **"Esse duelo já encerrou":** a regra real é que um link de dia passado abre e é jogado como o desafio daquele dia (arquivo). O `playDay()` aceita o `?day` do link e o `readChallenge` aceita o dia, então abrir o #202 com "Aceitar desafio" está certo. O placar vale no duelo por link (respostas no Redis por 14 dias). Na conta (`link_duels`), só entra o duelo do dia ±1.
  - A condição antiga (`linkDay < playDay()`) nunca era verdadeira, porque o `playDay()` vinha do próprio `?day`. Agora o "encerrou" aparece quando o link comum também não vale: `dailyNumber() - day >= LINK_DAYS` (14, `src/lib/challenge.ts`), comparando com o dia de hoje. O link do dia D vale até D + 13; hoje (#203), o #189 encerra e o #190 abre.
  - O texto de ajuda passou a "O link de um duelo vale por 14 dias. Jogue o de hoje.". O texto anterior ("só para link de um dia que já passou" / "valem só no dia do desafio") estava errado.
  - "Duelo apagado" não dá para saber no navegador sem consultar o servidor (um duelo sem respostas não tem nada no Redis), então fica de fora.
  - `npx tsc --noEmit` sem erros; `npm test` passa (9 suítes). Sem navegador: QA confere de novo o "?" com mouse e os links #202 (abre) e #189 (encerrou).

### Reteste (28/11)

Build de produção novo (cópia em `next start` na 3100), contas `qa_*` apagadas no fim (0 restantes). A @guiizitos não foi usada. Medido em 1280×800 e 375×667, com mouse, toque e teclado de verdade (CDP). `tsc`, `npm test` (9 suítes, com o `check-invite`) e o build passam.

- **"?" com o mouse, nas duas janelas ("Duelo de hoje" e desafiar do fim de jogo):**
  - O hover abre; o 1º clique fixa e o balão fica aberto ao tirar o mouse; o 2º clique fecha (`aria-expanded`: true → true → true → false).
  - Fixado, o clique fora fecha e a janela continua. O balão é grape rgb(75, 43, 214).
- **Teclado:**
  - O foco automático da janela "Duelo de hoje" vai para o "?" e o balão fica fechado. No fim de jogo, o "?" também não abre sozinho.
  - Enter abre, Espaço fecha, Esc fecha só o balão, e o 2º Esc fecha a janela.
- **Toque (375):** o toque abre o balão grape; o toque fora (ou o Esc) fecha e a janela continua.
- **Links de dias passados (regra de 14 dias, `LINK_DAYS`), com e sem conta:**
  - O #202 e o #190 abrem com "Aceitar desafio". O #202 aceito abre o jogo daquele dia ("Modo Pistas · desafio #202").
  - O #189 e o #183 mostram "Esse duelo já encerrou" e "O link de um duelo vale por 14 dias. Jogue o de hoje.", sem Aceitar.
- **D4 de novo:** o link de um convite vencido abre como link comum ("Aceitar desafio", sem "expirou"). Dá para jogar, e o resultado vai para a conta ligado a quem desafiou, sem gravar aceite do convite.

Aprovada pelo QA em 28/11/2026.
