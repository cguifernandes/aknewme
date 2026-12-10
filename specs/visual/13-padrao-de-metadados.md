# Padrão de título e descrição nos metadados (dono, 07/12)

Estado: **pedido do dono (07/12)**: "valide se todos os títulos e descrição de todas as páginas tão no mesmo padrão" ("digo o título metadados"). O dono aprovou o padrão abaixo e pediu **sem QA**. Caminho: spec → Dev. Só texto de metadados (`<title>`, `description`, `og:*` e `twitter:*` seguem o mesmo texto); nada na tela muda.

## O que estava diferente (orquestrador, medido em localhost:3001)
1. Jogos em dois formatos: "Adivinhe o anime pelos emojis" (Emoji, Opening, Pistas) e "Mais ou Menos: qual anime…" / "Tamanho: …".
2. "opening"/"openings" em inglês misturado com "abertura".
3. Travessão "—" no título do Início e nas descrições do Emoji e do Opening.
4. "aknewme" repetido no Duelo ("Te desafiaram no aknewme | aknewme").
5. Painel (`/plays`) sem título nem descrição próprios; Entrar e Nova sala (e Amigos, Conta, Apelido, Sala) com a descrição do Início.
6. Final das descrições sem regra (o Tamanho não fecha com nada).

## Padrão
- **Jogos:** `Nome do modo: pergunta | aknewme`.
- **Outras páginas:** `Nome da página | aknewme`.
- **Início:** `aknewme: quiz diário de anime` (sem o sufixo).
- **Descrição:** em português ("abertura", nunca "opening" no texto; o nome do modo "Opening" fica), sem travessão, 1 ou 2 frases, até ~155 caracteres. Jogos diários fecham com "Novo desafio todo dia."; jogos infinitos fecham com "Bata seu recorde." (ou "Acerte em sequência e bata seu recorde.").
- `og:title`, `og:description`, `twitter:title` e `twitter:description` iguais ao título e à descrição da página (sem herdar os do Início).

## Textos
| Página | Título | Descrição |
|---|---|---|
| `/` | aknewme: quiz diário de anime | Quiz diário de anime: descubra o anime pelos emojis, por 1 segundo da abertura ou por pistas como ano e estúdio. Novo desafio todo dia à meia-noite. |
| `/emoji` | Emoji: que anime é esse? \| aknewme | Quatro emojis, um anime: adivinhe qual é com 3 vidas, e cada erro libera uma dica. Novo desafio todo dia. |
| `/opening` | Opening: de qual anime é essa abertura? \| aknewme | Ouça 1 segundo da abertura e adivinhe o anime. Errou ou pulou? O trecho aumenta, em até 6 tentativas. Novo desafio todo dia. |
| `/clues` | Pistas: qual é o anime? \| aknewme | Ano de estreia, estúdio, gênero, episódios e sinopse: descubra o anime com o mínimo de pistas e ganhe de 5 a 1 pontos. Novo desafio todo dia. |
| `/higher-lower` | Mais ou Menos: qual anime tem mais episódios? \| aknewme | (fica) Jogo infinito de anime: qual tem mais episódios, estreou antes, tem a maior nota ou é mais popular no MyAnimeList? Acerte em sequência e bata seu recorde. |
| `/scale` | Tamanho: qual é o tamanho disto? \| aknewme | Jogo infinito de anime: estime o tamanho de titãs, mechas e criaturas comparando com uma referência. Bata seu recorde. |
| `/duel` | Te desafiaram \| aknewme | (fica) Seu amigo jogou o desafio de anime do dia. Jogue o mesmo e compare os placares lado a lado. |
| `/archive` | (fica) Desafios anteriores \| aknewme | (fica) |
| `/support` | (fica) Apoie o projeto \| aknewme | (fica) |
| `/terms`, `/privacy` | (ficam) | (ficam) |
| `/plays` | Painel de jogadores \| aknewme | Quantas pessoas jogaram o aknewme em cada modo e em cada dia. |
| `/login` | (fica) Entrar \| aknewme | Entre com Google ou Discord para adicionar amigos e desafiá-los. Jogar não precisa de conta. |
| `/friends`, `/account`, `/handle`, `/room/new`, `/room/[id]` | (ficam) | Uma frase própria dizendo o que a página faz, no mesmo tom (o Dev escreve a partir da página; sem prometer o que a página não faz). |

- Páginas com `robots: noindex` continuam assim.
- Se algum texto não bater com a página (ex.: o `/plays` não mostra "por dia"), o Dev ajusta a frase para o que a página mostra e anota aqui.

## Critérios (o Dev confere por teste)
- M1. Todos os títulos seguem o padrão; nenhum tem "—" nem "aknewme" duas vezes.
- M2. Nenhuma descrição tem "—" nem a palavra "opening" (fora o nome do modo "Opening" no título).
- M3. Nenhuma página além do Início usa o título ou a descrição do Início (incluindo `og:*` e `twitter:*`).
- M4. `tsc` e `npm test` passam.

## Dev (07/12)
- Os textos da tabela ficam num lugar só: `PAGE_META` e `metaFor()` em `src/lib/pageMeta.ts`. Todas as páginas e layouts usam `metaFor` (Início, Emoji, Opening, Pistas, Mais ou Menos, Tamanho, Duelo, Arquivo, Apoie, Termos, Privacidade, Painel, Entrar, Amigos, Conta, Nova sala, Sala e a 404). `og:*` e `twitter:*` saem do mesmo texto (`pageMetadata`). Os `robots: noindex` continuam.
- Frases escritas pelo Dev:
  - `/friends`: "Sua lista de amigos no aknewme: aceite ou recuse pedidos e desafie um amigo no desafio do dia."
  - `/account`: "Seu perfil no aknewme: troque seu usuário, saia da conta ou exclua a conta e a sua lista de amigos."
  - `/room/new`: "Escolha o modo e chame até 3 amigos para jogar o mesmo desafio de hoje numa sala de duelo."
  - `/room/[id]`: "Veja quem entrou e quem terminou o desafio de hoje, e compare os placares lado a lado depois de jogar."
  - 404 (fora da tabela, herdava a do Início): "Esse link não existe ou saiu do ar. O desafio de hoje continua te esperando no aknewme."
- `/handle` não tem tela: só redireciona para o Início, então fica sem metadados.
- A sala (`/room/[id]`) e a 404 ficam sem canônico (antes herdavam o `/` do Início); o id da sala não vai para o `<link rel=canonical>`.
- O `/plays` mostra por modo e por dia: a frase da tabela fica.
- Ajuste do orquestrador (07/12): a 404 fica com `robots: null` (some o "index, follow" do layout; sobra só o "noindex" do Next) e o `/plays` ganha `noindex`. O `check-metadata` confere as duas regras e o `noindex` de Entrar, Conta, Amigos, salas, Duelo e Tamanho.
- `/room/new` e `/room/[id]` dão 404 em todo ambiente porque `ROOMS_ENABLED = false` (`src/lib/features.ts`); os metadados delas valem quando as salas forem ligadas.
- Teste: `scripts/check-metadata.mjs` (M1 a M3), no `npm test`. `tsc` e `npm test` passam. Não conferido no navegador (o `<head>` gerado).
