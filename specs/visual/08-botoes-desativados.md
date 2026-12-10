# Botões desativados com cara de desativados

Estado: **pedido do dono, aprovado (28/11)**. Pedido pequeno: direto ao Dev, depois QA.

## Problema

- Hoje cada botão trata o desativado do seu jeito: só alguns têm `disabled:opacity-60`. O `globals.css` só tira a "mãozinha" (`button:not(:disabled)`), então o desativado fica com a seta comum e, em vários botões, igual ao ativo.

## Regra (site inteiro)

- Uma regra global em `src/app/globals.css`, no lugar das classes soltas: todo `button:disabled`, `[role="button"][aria-disabled="true"]`, `a[aria-disabled="true"]` e `input`/`select`/`textarea` desativados ficam com **opacidade 60%** e **`cursor: not-allowed`**.
- Botão ocupado (`aria-busy="true"`, com o spinner, enquanto salva ou envia): mesma opacidade, cursor **`progress`**.
- Desativado não reage ao hover nem ao foco com efeito visual (o sweep e as trocas de cor já usam `not-disabled:`; conferir os que não usam).
- Tirar as `disabled:opacity-*` e `disabled:cursor-*` soltas que ficarem repetidas pela regra global.
- **Exceção:** botão desativado que mostra uma resposta ou resultado (ex.: alternativas já respondidas com certo/errado nos jogos, cartas do Mais ou Menos depois do palpite). Ali a cor é a informação: fica a **opacidade cheia**, só com o `cursor: not-allowed`. Listar cada exceção nas evidências.
- Texto de botão desativado não precisa passar 4,5:1 (WCAG isenta controle inativo), mas tem que continuar legível.

## Extra (dono, 28/11): mesmo tamanho de texto na lista de modos do desafio

- Na lista de modos (`ChallengeModes.tsx`), o "Desafiar no Emoji" (`ChallengeButton`, sem tamanho de texto: 16 px e `py-3`) fica maior que o "Jogue agora" (`text-sm`, `min-h-11`).
- Nessa lista, todos os botões ficam iguais: `text-sm` e `min-h-11`, como o "Jogue agora" e o `FriendChallengeButton`. Fazer isso por uma opção de tamanho no `ChallengeButton`, sem mudar o botão do fim de jogo (`EndCard`) nem os outros usos.
- B6. Na lista de modos do desafio (com e sem amigo), "Desafiar no …" e "Jogue agora" com o mesmo tamanho de texto (14 px) e a mesma altura; o botão do fim de jogo sem mudança.

## Critérios de aceite

- B1. Em todas as telas (home, os 4 jogos, duelo, /friends, /account, login, Menu, Meu perfil, janelas, paginação, apoio), todo botão desativado fica a 60% e com o cursor de bloqueado; o ocupado, com o cursor `progress`.
- B2. Nenhum desativado muda de cor ou faz o sweep no hover.
- B3. As exceções de resposta/resultado ficam com a cor cheia e o cursor de bloqueado; a lista está nas evidências.
- B4. Botões ativos sem mudança (mesma "mãozinha" e o mesmo visual).
- B5. `tsc` e `npm test` passam (Dev). QA: computador e celular.

## Evidências (28/11)

- **Regra global (`src/app/globals.css`):** `button:disabled`, `[role="button"][aria-disabled="true"]`, `a[aria-disabled="true"]` e `input`/`select`/`textarea` desativados ficam com `opacity: 0.6` e `cursor: not-allowed`; `button`/`[role=button]`/`a` com `aria-busy="true"` ficam com `opacity: 0.6` e `cursor: progress`. A regra fica fora das camadas do Tailwind, como a da mãozinha, e por isso vale por cima de qualquer classe solta.
- **Classes soltas tiradas** (`disabled:opacity-*`/`disabled:cursor-*`) em 16 arquivos: `archive/page.tsx`, `AccountActions`, `FriendChallengeButton`, `FriendRow`, `FriendsPanel`, `IncomingRequests`, `InlineHandle`, `account/ui.tsx`, `ChallengeButton`, `DuelIntro`, `EmojiGame`, `HigherLowerGame` (os "Mais/Menos" entre rodadas: eram 50%, agora 60%), `GuessInput`, `header/SiteMenu`, `HigherLowerThemes` e `Pagination`. Busca em `src`: nenhuma sobrou.
- **Hover no desativado:** o sweep e as trocas de cor já usavam `:not(:disabled)`/`not-disabled:`; os dois que não usavam passaram a usar: o botão tracejado do Modo Emoji e o "Voltar" da confirmação de troca de usuário.
- **Exceções (cor cheia, só o cursor de bloqueado; utilidade `disabled-full`):**
  - "Como foi o #N?" (Fácil demais / Na medida / Difícil demais) e "Gostei / Não curti" depois do voto: o botão escolhido mostra a resposta. Os outros ficam a 60% (antes, uma `opacity-50` solta).
  - Janela "Duelar com": "Duelo enviado · M:SS" é o estado do convite, com a contagem. "Aceitou" fica bloqueado a 60%, como pedido em 15.
  - "Qual é maior?" do modo Tamanho (`CompareGame.tsx`, protótipo, 02/12): as duas silhuetas depois da escolha mostram a certa e a errada.
  - Sem `disabled`, de propósito: o "Enviar" do Adicionar amigo mostra enviado (lime-deep + check) e erro (danger + X) com `aria-disabled` num `button`, que a regra não pega; enviando, tem `aria-busy` e fica a 60% com o cursor `progress`. As cartas do Mais ou Menos não são botões.
- **Falha do QA, "Já chutou" (28/11):** a sugestão já chutada da lista de palpites (`GuessInput`, Pistas e Emoji) ficava a 50% e com a mãozinha: o `aria-disabled` estava só no `<li>`, e o `<button>` de dentro tinha `cursor-default opacity-50` soltos, com a mãozinha da regra global por cima. Agora o `<button>` tem `aria-disabled`, a regra global passou a pegar também `button[aria-disabled="true"]` (60% e cursor de bloqueado) e as classes soltas saíram. O clique e o Enter continuam só mostrando "Você já chutou esse anime.", e as setas seguem iguais. O "Enviar" do Adicionar amigo, que mostra enviado/erro com `aria-disabled`, ganhou `disabled-full` para seguir com a cor cheia (a cor é o resultado).
- **Extra (B6):** `ChallengeButton` ganhou a opção `size` (`"md"`, o de sempre: `py-3`, 16 px; `"sm"`: `min-h-11 py-2.5 text-sm`). A lista de modos do desafio (`ChallengeModes.tsx`, usada com e sem amigo) usa `size="sm"`: "Desafiar no …" com o mesmo tamanho e a mesma altura do "Jogue agora" e do `FriendChallengeButton`. O fim de jogo (`EndCard`) e o "Próximo duelo" (`NextDuel`) continuam no `md`.
- **Checagens:** `npx tsc --noEmit` sem erros; `npm test` passa (check-replay 35, check-streak, check-catalog 5, check-hl 7, check-handle 6, check-pagination, check-live 2, check-races 3). Sem build, navegador e prints: B1–B4 e B6 na tela ficam para o QA.

## QA (28/11)

Testado pelo bot de QA: build de produção (cópia em `next start` na 3100), branch `teste-login`, Redis local do QA e contas `qa_*` apagadas no fim (0 restantes). Sem prints. Medido em 1280×800 e 375×667, com mouse e teclado de verdade (CDP). Em cada tela e estado, um script lê todos os botões, links-botão e campos visíveis: desativados (`:disabled`/`aria-disabled`), ocupados (`aria-busy`) e os que parecem desativados sem a regra.

**✗ Falha (1)**
- **B1: a opção "já chutou" da lista de palpites escapa da regra.** Ela fica a 50% e com a mãozinha (`cursor: pointer`), quando deveria ficar a 60% e com o cursor de bloqueado. Parece clicável, mas não faz nada.
  - Reproduzir: Modo Pistas (ou Emoji), chutar um anime errado e digitar o começo do mesmo nome de novo. A sugestão "Já chutou" aparece a 50% com a mãozinha. Acontece em 1280 e 375.
  - Causa provável: `src/components/GuessInput.tsx`, linha ~195. O `aria-disabled` está no `<li role="option">` e o `<button>` de dentro não está desativado; ele usa `cursor-default opacity-50`, e a regra global `button:not(:disabled)` põe a mãozinha por cima. Pôr `disabled` (ou `aria-disabled`) no próprio botão e tirar o `opacity-50`.

**✓ Passou**
- **B1:** 48 controles desativados ou ocupados conferidos, todos a 60%:
  - desativados com `not-allowed`: "Enviar" vazio do Adicionar amigo, seta da paginação na ponta, Recusar durante o aceite, "Salvar" do Meu perfil com usuário tomado, "Salvar usuário" do passo 2, "Cancelar" enquanto exclui, Mais/Menos entre as rodadas do Mais ou Menos, campo do palpite no fim do jogo, Discord enquanto o Google entra, "Enviar" e "Copiar link" da janela "Duelar com";
  - ocupados com `progress`: "Aceitar" durante o aceite, "Continuar com Google" entrando, "Excluir para sempre" excluindo.

  Telas cobertas: home, arquivo, apoio, Pistas, Emoji, Opening, Mais ou Menos, fim de jogo, login e passo 2, /friends, Menu, Meu perfil, janela "Excluir sua conta?", janela Duelos (com e sem conta) e "Duelar com".
- **B2:** no computador, nenhum desativado muda de cor nem faz o sweep no hover. O único ✗ do script foi um botão ativo da janela de fim de jogo, que está por cima do campo desativado; não é falha.
- **B3, as exceções fazem sentido:**
  - "Como foi o #N?" e "Gostei/Não curti" depois do voto: o escolhido fica com cor cheia e `not-allowed`, os outros a 60%.
  - "Duelo enviado · M:SS" fica com cor cheia e `not-allowed`. "Aceitou" fica a 60%.
  - O "Enviar" do Adicionar amigo fica fora da regra de propósito (mostra enviado e erro com `aria-disabled`).
- **B4:** todos os botões ativos das telas acima têm a mãozinha e opacidade 1.
- **B6:** na lista de modos, "Desafiar no …"/"Enviar duelo" e "Jogue agora" têm o mesmo tamanho entre si (14 px e 44 px), sem conta, com conta e com amigo. O "Copiar link" segue igual. O botão do fim de jogo continua com 16 px e 48 px. Os números vão mudar na login-duelo/18, por isso só conferi que são iguais.
- **B5:** `tsc`, `npm test`, `check:data` e o build passam.

~~Não aprovada: falta corrigir a opção "já chutou" (1 item).~~ Corrigida: veja o reteste abaixo.

### Reteste (28/11)

Build de produção novo, em 1280 e 375. Ele já traz também o código da login-duelo/18, que mexe na janela "Duelar com".

- **"Já chutou" (Pistas e Emoji):**
  - Fica a 60%, com `cursor: not-allowed` e sem mudança no hover.
  - O clique só mostra "Você já chutou esse anime.", o foco fica no campo e nenhum ponto é gasto.
  - O Enter com o "Já chutou" destacado faz o mesmo. Como controle, o Enter numa sugestão normal chuta normalmente.
  - As setas andam pela lista, passando também pelo "Já chutou".
- **Regra mais larga (`button[aria-disabled="true"]`):**
  - Na carga de `/`, `/friends`, `/account`, nos 4 jogos, `/archive`, `/support` e `/login`, nenhum botão com `aria-disabled` aparece.
  - Os que usam `aria-disabled` (o "Enviar" do Adicionar amigo e o botão da janela "Duelar com") ficaram certos. No build sem a 18, o erro da janela "Duelar com" ("Vocês não são mais amigos.") ficava a 60%. Com a 18, o botão de erro deixa de ter `aria-disabled`: fica com cor cheia e clicável, para tentar de novo.
- **"Enviar" do Adicionar amigo:**
  - Erro: danger com X e cor cheia (`disabled-full`, `not-allowed`).
  - Enviando: 60% com `progress`.
  - Enviado: `lime-deep` com check e cor cheia.
- **B6:** com a 18, os botões da lista passam a ter 16 px e 48 px, todos iguais entre si. Os números são conferidos na 18.
- `tsc`, `npm test` (com o `check-invite`) e o build passam.

Aprovada pelo QA em 28/11/2026.
