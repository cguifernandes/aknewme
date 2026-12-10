# 14 — Home: "Mais jogos" com 2 cards e "Desafios anteriores" no Menu

Pedido do dono, 08/12. Ajuste pequeno, vai direto ao Dev. Sem QA, a pedido do dono.

## H1. "Desafios anteriores" sai da home
- Tirar o `ArchiveCard` da seção "Mais jogos" de `src/app/page.tsx`. O componente pode ser apagado se ninguém mais usar.
- A página /archive continua igual, com a mesma regra de acesso de hoje. O link do fim de jogo (`EndCard`) também fica.

## H2. "Desafios anteriores" volta ao Menu, para todos
- Item "Desafios anteriores" com `href: "/archive"` no Menu do cabeçalho (`SiteHeader.tsx`). Aparece **com conta e sem conta**.
- Posição: logo depois de "Como jogar", antes de "Estatísticas" e da divisória.
- Atualizar o comentário que dizia que ele saiu do Menu, citando esta spec. Se `specs/login-duelo/09-menu-perfil.md` disser o contrário, anotar lá: "trocado pela spec visual/14".

## H3. Os 2 cards de "Mais jogos" lado a lado
- "Mais ou Menos" e "Tamanho" lado a lado a partir de `lg`, em 2 colunas de mesma largura. No celular, um embaixo do outro, como hoje.
- Conferir que a prévia e o texto de cada card não ficam esticados nem vazios com a largura maior.

## H4. Sem "Recorde" no selo dos cards
- No `HigherLowerCard` e no `ScaleCard` da home, o selo de cima não mostra mais "Recorde N". Fica sempre "Modo infinito".
- O recorde continua salvo e aparece dentro do jogo, como hoje.
- O `aria-label` do card também não fala mais do recorde.

## H5. Texto do card do Tamanho do mesmo tamanho que o do Mais ou Menos (dono, 08/12)
- `cardDescription` em `src/lib/scaleTexts.ts` passa a ser: "Qual é mais alto? Compare os tamanhos e bata seu recorde." (57 caracteres, igual a "Qual tem mais episódios? Vá até errar e bata seu recorde.").
