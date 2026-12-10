# Tamanho: personagens novos de Hunter x Hunter, My Hero Academia e Demon Slayer (dono, 09/12/2026)

Pedido do dono: colocar no Tamanho o Gon, a estátua do Netero, o All Might, a Mt. Lady e o Gyomei (Deku e Tanjiro vêm depois).
As silhuetas já foram geradas pelo dono e recortadas pelo orquestrador. Estão em `specs/tamanho/silhuetas/` (png e svg) e no
`silhuetas.json`, com a licença "personagem de terceiros: só teste local até o dono decidir".

Caminho: orquestrador (silhuetas e spec) → Dev (dados e textos) → testes. QA dispensado pelo dono nos ajustes do Tamanho.

## Itens novos (D1)

Acrescentar em `specs/tamanho/itens.json`, no mesmo formato dos outros (`medida: "altura"`):

| id | nome | serie | categoria | metros | fonte | confianca | silhueta | nota |
|---|---|---|---|---|---|---|---|---|
| tam-155 | Gon Freecss | Hunter x Hunter | personagem | 1.54 | https://hunterxhunter.fandom.com/wiki/Gon_Freecss | wiki de fã | humanoide | Altura do guia oficial (Hunter's Guide), citada na wiki. |
| tam-156 | All Might | My Hero Academia | personagem | 2.2 | https://myheroacademia.fandom.com/wiki/All_Might | wiki de fã | humanoide | Altura do omake do volume 1, citada na wiki. |
| tam-157 | Mt. Lady (forma gigante) | My Hero Academia | personagem | 20.62 | https://myheroacademia.fandom.com/wiki/Yu_Takeyama | wiki de fã | alto | Forma normal: 1,62 m. Gigante ela tem sempre 20,62 m (capítulo 6.5). |
| tam-158 | Gyomei Himejima | Demon Slayer | personagem | 2.2 | https://kimetsu-no-yaiba.fandom.com/wiki/Gyomei_Himejima | wiki de fã | humanoide | Um dos mais altos da série. |

A coluna `silhueta` segue os tipos que já existem (humanoide, alto, largo, criatura, mecha, prédio); o Dev pode ajustar se a
regra de tipo pedir outro.

## Estátua do Netero (tam-159): pendente

A silhueta está pronta (`tam-159`), mas não há altura oficial da estátua (Hyakushiki Kannon). **Não criar o item** até o dono
decidir a medida. Enquanto isso, o `npm run silhouettes` só avisa "não está no itens.json" e ela fica fora do jogo.

## Textos (D2) em `src/data/tamanho/articles.ts`

- `FEMININE`: tam-157 (a Mt. Lady).
- `PLURAL`: tam-155 "Gons", tam-156 "All Mights", tam-157 "Mt. Ladies", tam-158 "Gyomeis".
- Nome curto ou outros mapas do arquivo: seguir o padrão dos personagens que já estão lá (ex.: tam-009 "Levi"), ou seja
  "Gon", "All Might", "Mt. Lady", "Gyomei".

## Critérios

- C1: `npm run silhouettes` copia as 4 silhuetas novas (tam-155 a tam-158) sem aviso para elas.
- C2: `check-scale` e `npm test` passam; tsc sem erro.
- C3: as frases do jogo saem certas: "a Mt. Lady", "o Gon", plural nos modos que empilham.
