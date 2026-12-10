# 10 — Pares de tamanho mais perto (dono, 09/12)

Pedido do dono: "Tem umas comparações que são muito distantes. Ficaria legal se tivesse comparações em que realmente faz sentido o usuário ter que pensar." Exemplo: Vegeta (1,64 m) × garrafa de vinho (0,30 m), 5,5×.
Caminho: Produto (Fofinho) → spec → Dev. Protótipo só local; sem QA (como os outros ajustes do Tamanho).

## Números (Fofinho, simulação de 20.000 rodadas por variante com o banco de hoje: 88 itens jogáveis)
- P1. `MAX_RATIO` 10 → **4** em `src/lib/scale.ts`. Vale no Cravar e no alargamento da faixa do "Qual é maior?" (`scaleModes.ts`): nenhum par passa de 4×.
- P2. `NEAR_SHARE` 0,15 → **0,25** (referência a até 1,5× do alvo em 25% das rodadas).
- P3. `FAR_SHARE` 0,25 → **0** (sem empurrar a referência para mais de 3×). Se `FAR` ficar sem uso, pode sair.
- P4. O resto da regra fica igual (`PERSON_SHARE`, `MIN_PHONE_PX`, sem repetir a referência anterior, mundos diferentes).

## Efeito medido
- Hoje: mediana 3,23×, 54% das rodadas acima de 3×, 19,5% entre 6× e 10×.
- Depois: mediana 2,01×, 90% até 3,4×, 21,7% acima de 3×, nada acima de 4×.
- "Qual é maior?" no começo (faixa 1,5–4×) não muda.

## Custo aceito
- 5 itens ficam sem par e saem de todos os modos até entrar item de tamanho intermediário: Tokyo Skytree, Burj Khalifa, Taipei 101, Shanghai Tower e Empire State Building (os testes de "todo alvo tem par" devem ignorar quem não tem par possível ou listar esses 5).
- O Violão fica sem par na faixa do "Qual é maior?".

## Critérios
- C1. Em 20.000 rodadas simuladas (Cravar e Qual é maior?), nenhum par acima de 4× (tolerância de arredondamento).
- C2. Cerca de 25% das rodadas do Cravar com diferença até 1,5×.
- C3. `tsc` e `npm test` passam; testes que dependiam de 10× atualizados.
