# Modo "Tamanho": dados (03)

Status: rascunho de dados, 01/12/2026, feito pela Novidades (Bonitinho). Só esta spec foi escrita. Nenhum arquivo de `src/` foi editado. Os dados abaixo são de busca na web; não houve teste com jogadores.

**Atualização (01/12, segunda rodada):** a lista completa e equilibrada, com 60 itens, está em `specs/tamanho/itens.json` (campos: id, nome, série, categoria, metros, fonte, confiança, silhueta, nota). Cada série fica até 25% do total: Pokémon 15 e Mundo real 15 (25% cada); Attack on Titan 9; Gundam 8; One Piece 3; Naruto 2; Macross 2; e 1 cada para One Punch Man, Jujutsu Kaisen, Dragon Ball Z, Mazinger Z, Code Geass e Neon Genesis Evangelion. As seções 1 a 6 abaixo são da primeira rodada (37 itens) e não refletem a lista nova.

## 1. Viabilidade

**Resposta curta:** dá para chegar a 60–100 itens, mas a maior parte viria de criaturas (Pokémon) e de wiki de fã. Personagens humanos e kaijus são o ponto fraco.

| Tipo | Itens com fonte usável | Fonte principal | Dá para 60–100? |
|---|---|---|---|
| Personagens humanos | 4 (Saitama, Luffy, Levi, Gojo) | Wiki de fã e sites de perfil | Difícil. Alturas divergem entre fontes e não há publicação oficial acessível |
| Titãs (Attack on Titan) | 6 | Wiki de fã e sites de fã | Sim, os 9 titãs de AoT cabem. Kaijus não |
| Mechas | 3 (Gundam, Mazinger Z, Lancelot) | Wiki de fã e sites de especificação | Médio. Eva e Gurren Lagann têm faixas grandes demais |
| Criaturas (Pokémon) | 17 | Pokédex, via PokemonDB e sites de terceiros | Sim. A tabela da PokemonDB tem cerca de 820 números nacionais |
| Objetos e lugares | 7 (6 do mundo real + estátua Gundam) | Sites oficiais, CTBUH, Britannica, Wikipedia | Sim, mas são do mundo real, não de anime |

Total com fonte usável: **37 itens**. Com os 5 conflitantes marcados abaixo, chega a 42. A meta de 60–100 só fecha com mais busca em Pokémon (um número maior de espécies) e com os demais titãs e mechas de AoT e de Gundam.

## 2. Lista inicial para o protótipo (~40 itens)

Confiança: **oficial** = publicado pela empresa ou órgão responsável (aqui, site oficial ou CTBUH). **Via terceiros** = dado oficial, mas lido em site de terceiros. **Enciclopédia** = Wikipedia ou Britannica. **Wiki de fã** = wiki da comunidade. **Notícia** = matéria de imprensa.

Catálogo = o título já está em `src/data/animes`.

### Personagens humanos

| Item | Anime | No catálogo? | Tamanho (m) | Fonte | Confiança |
|---|---|---|---|---|---|
| Saitama | One Punch Man | sim | 1,75 | https://onepunchman.fandom.com/wiki/Saitama | Wiki de fã |
| Monkey D. Luffy (pós-timeskip) | One Piece | sim | 1,74 | https://characterprofile.fandom.com/wiki/Monkey_D._Luffy | Wiki de fã. Antes do timeskip, 1,72 em outra fonte |
| Levi Ackerman | Attack on Titan | sim | 1,60 | https://www.superherodb.com/levi-ackerman/10-19530/ | Wiki de fã. Outra fonte dá 1,575 |
| Satoru Gojo | Jujutsu Kaisen | sim | 1,90 ("acima de 190 cm") | https://www.gojo.blog/satoru-gojo-guide/ | Wiki de fã. Texto diz "acima de 190" |

### Titãs (Attack on Titan)

| Item | Anime | No catálogo? | Tamanho (m) | Fonte | Confiança |
|---|---|---|---|---|---|
| Colossal Titan | Attack on Titan | sim | 60 | https://attackontitan.fandom.com/wiki/Colossal_Titan_(Anime) | Wiki de fã (concorda com CBR) |
| Armored Titan | Attack on Titan | sim | 15 | https://villains.fandom.com/wiki/Titans_(Attack_on_Titan) | Wiki de fã |
| Attack Titan (de Eren) | Attack on Titan | sim | 15 | https://www.cbr.com/attack-on-titan-height-ranking/ | Notícia (diz que tem o mesmo tamanho do Armored) |
| Beast Titan | Attack on Titan | sim | 17 | https://attackontitan.fandom.com/wiki/Beast_Titan | Wiki de fã |
| Female Titan | Attack on Titan | sim | 14 | https://www.attackontitan.nl/en/titans/ | Wiki de fã. Outra fonte dá 15 |
| War Hammer Titan | Attack on Titan | sim | 15 | https://www.attackontitan.nl/en/titans/ | Wiki de fã |

### Mechas

| Item | Anime | No catálogo? | Tamanho (m) | Fonte | Confiança |
|---|---|---|---|---|---|
| RX-78-2 Gundam | Gundam | não | 18,0 (altura da cabeça; 18,5 com a antena) | https://gundam.fandom.com/wiki/RX-78-2_Gundam | Wiki de fã |
| Mazinger Z | Mazinger Z | não | 18 | https://mazinger.fandom.com/wiki/Mazinger_Z_(Robot)/TV | Wiki de fã |
| Lancelot (base) | Code Geass | sim | 4,49 | https://codegeass.fandom.com/wiki/Lancelot | Wiki de fã. Cita specs da Sunrise, não verificadas |

### Criaturas (Pokémon)

A altura da Pokédex é a mesma nos sites de referência. A PokemonDB não diz a fonte na página, então a confiança é "via terceiros".

| Item | Anime | No catálogo? | Tamanho (m) | Fonte | Confiança |
|---|---|---|---|---|---|
| Wailord | Pokémon | sim | 14,5 | https://pokemondb.net/pokedex/stats/height-weight | Via terceiros (Pokédex) |
| Onix | Pokémon | sim | 8,8 | https://pokesizeup.com/pokemon/onix | Via terceiros (Pokédex) |
| Rayquaza | Pokémon | sim | 7,0 | https://pokemondb.net/pokedex/stats/height-weight | Via terceiros (Pokédex) |
| Gyarados | Pokémon | sim | 6,5 | https://pokemondb.net/pokedex/stats/height-weight | Via terceiros (Pokédex) |
| Kyogre | Pokémon | sim | 4,5 | https://pokemondb.net/pokedex/stats/height-weight | Via terceiros (Pokédex) |
| Groudon | Pokémon | sim | 3,5 | https://pokemondb.net/pokedex/stats/height-weight | Via terceiros (Pokédex) |
| Lapras | Pokémon | sim | 2,5 | https://pokemondb.net/pokedex/stats/height-weight | Via terceiros (Pokédex). Outro site dá 250 cm, o mesmo valor |
| Dragonite | Pokémon | sim | 2,2 | https://pokemondb.net/pokedex/stats/height-weight | Via terceiros (Pokédex) |
| Snorlax | Pokémon | sim | 2,1 | https://pokemondb.net/pokedex/stats/height-weight | Via terceiros (Pokédex) |
| Mewtwo | Pokémon | sim | 2,0 | https://pokemondb.net/pokedex/stats/height-weight | Via terceiros (Pokédex) |
| Machamp | Pokémon | sim | 1,6 | https://pokemondb.net/pokedex/stats/height-weight | Via terceiros (Pokédex) |
| Charizard | Pokémon | sim | 1,7 | https://pokemondb.net/pokedex/stats/height-weight | Via terceiros (Pokédex) |
| Gengar | Pokémon | sim | 1,5 | https://pokemondb.net/pokedex/stats/height-weight | Via terceiros (Pokédex) |
| Lucario | Pokémon | sim | 1,2 | https://pokemondb.net/pokedex/stats/height-weight | Via terceiros (Pokédex) |
| Bulbasaur | Pokémon | sim | 0,7 | https://pokemondb.net/pokedex/stats/height-weight | Via terceiros (Pokédex) |
| Pikachu | Pokémon | sim | 0,4 | https://pokemondb.net/pokedex/stats/height-weight | Via terceiros (Pokédex) |
| Mew | Pokémon | sim | 0,4 | https://pokemondb.net/pokedex/stats/height-weight | Via terceiros (Pokédex) |

### Objetos e lugares (mundo real e referências)

| Item | Tipo | Tamanho (m) | Fonte | Confiança |
|---|---|---|---|---|
| Pessoa de 1,70 m | referência | 1,70 | [não verificado]: pedido do dono, fonte a buscar (ex.: IBGE) | — |
| Ônibus urbano | referência | [não verificado]: altura a buscar | — | — |
| Torre Eiffel | objeto | 330 (300 sem a antena) | https://en.wikipedia.org/wiki/Eiffel_Tower | Enciclopédia |
| Tokyo Tower | objeto | 333 | https://heightprofiles.com/tokyo-tower-height (confirmar na Wikipedia) | Enciclopédia (a confirmar) |
| Tokyo Skytree | objeto | 634 | https://en.tokyo-skytree.jp/about/ | Oficial (site oficial) |
| Burj Khalifa | prédio | 828 | https://www.prnewswire.com/news-releases/burj-khalifa-is-unveiled-to-the-world-and-its-official-height-is-828-metres-80657972.html | Oficial (CTBUH) |
| Cristo Redentor | estátua | 30 (38 com o pedestal) | https://www.britannica.com/topic/Christ-the-Redeemer | Enciclopédia |
| Estátua Gundam em Yokohama | objeto | 18 | https://mothership.sg/2020/08/life-sized-gundam-japan/ | Notícia |

### Conflitantes (fora do protótipo até confirmar)

| Item | Anime | O que se sabe | Por que fica de fora |
|---|---|---|---|
| Eva Unit-01 | Neon Genesis Evangelion (sim) | 40 m é a cifra mais citada, de um documento de proposta. Super Robot Wars dá uma faixa de 40 a 200 m | Não há altura oficial fixa |
| Gurren Lagann | Tengen Toppa Gurren Lagann (sim) | Lagann de 1,5 m a 154 cm; forma combinada de 10 a 15 m; outra fonte diz 10 milhões de anos-luz | Faixa grande demais, e a fonte mais alta é um fórum |
| Eren Yeager | AoT (sim) | 170 cm na adolescência; 183 cm na fase adulta | Divergente. Escolher a idade |
| Goku | Dragon Ball Z (sim) | 175 cm numa postagem de rede social; 170 cm em outro site | Sem fonte oficial |
| Kaiju No. 8 (Kafka) | Kaiju No. 8 (sim) | Forma kaiju de uns 10 m, em Q&A de site. Não achei fonte confiável | Sem fonte |

## 3. Imagens: de onde viriam e o risco

| Opção | Risco de direitos | Recomendação |
|---|---|---|
| Capas do catálogo (já em uso no site) | Médio. É arte de terceiros, com direitos das editoras e dos estúdios. Para vídeo do TikTok o risco sobe | Só em teste interno |
| Ilustração própria em silhueta (SVG, sem arte oficial) | Baixo. Forma geral, sem o desenho oficial | **Recomendada** para o modo público |
| Arte oficial de Pokémon, Gundam, AoT | Alto. Marcas e personagens de empresas | Não usar |
| Referências do mundo real (torres, prédios) | Baixo, na forma de silhueta | Usar silhueta própria |

Fato: os tamanhos não dependem da imagem. Dá para jogar só com o texto e uma silhueta de proporção.

## 4. Riscos

1. **Mangá e anime divergem.** Female Titan (14 ou 15 m), Levi (1,60 ou 1,575 m), Luffy (antes e depois do timeskip) e Eren (170 ou 183 cm). Escolher uma versão e dizer qual.
2. **Wiki de fã é a maioria das fontes.** Para personagens e mechas, o dado é de wiki da comunidade, não de publicação oficial. A confiança aparece no jogo, ou o item fica de fora.
3. **Altura não é comprimento.** Gundam tem 18,0 m de cabeça e 18,5 m com a antena. Onix é longo, mas a altura é 8,8 m. Padronizar "altura total" em cada item.
4. **Formas alternativas.** Pokémon com forma regional ou gigamax mudam de altura. Usar só a forma base.
5. **Fonte que não existe.** Kaiju No. 8, Goku e Eren ficam fora até ter fonte.
6. **Pessoa de 1,70 m e ônibus não verificados.** As referências reais precisam de fonte antes de publicar.

## 5. Recomendação

- **Dá para fazer, mas com cuidado.** Para o protótipo, a base certa é: 17 Pokémon (fonte de tabela), 6 titãs, 4 personagens, 3 mechas e 7 referências. Total: 37 itens com fonte usável.
- **Para o protótipo, marcar a confiança em cada item** e mostrar isso no jogo, ou ao menos na tela de resultado.
- **Não usar os 5 conflitantes** até confirmar, e não usar kaijus até achar fonte.
- **Imagens:** silhuetas próprias, sem arte oficial.
- **Próximo passo para chegar a 60–100:** ampliar a tabela de Pokémon (são cerca de 820 números nacionais, com a fonte já mapeada) e buscar os demais titãs e mechas de AoT e Gundam. Os personagens humanos ficam mesmo como o ponto fraco.

## 6. O que não consegui checar

- A altura de cada Pokémon foi lida na tabela da PokemonDB e em sites de terceiros. Não abri pokemon.com.
- Não consegui uma fonte oficial para Saitama, Luffy, Levi, Gojo, Goku ou Eren. Os valores vêm de wikis de fã e sites de perfil.
- Não verifiquei a altura de um ônibus urbano nem a de uma pessoa de 1,70 m (IBGE, a fazer).
- Não verifiquei a Tokyo Tower na Wikipedia; o valor de 333 m veio de um site de perfil.
- A tabela da PokemonDB foi lida só até o número 820. Os números acima disso não foram conferidos.

## Nome genérico com o modelo na fonte (dono, 09/12)
- tam-115 passa a se chamar **"Carro popular"** (artigo "o"; plural em `src/data/tamanho/articles.ts`: "carros populares"). O modelo medido sai do nome.
- Campo novo e opcional no `itens.json`: `"fonteRotulo"`. Quando existe, a lista de fontes (`Sources.tsx`) mostra o rótulo antes do site no link: "Fiat Mobi · car.blog.br". Sem o campo, fica só o site, como hoje.
- tam-115: `"fonteRotulo": "Fiat Mobi"`. A medida (3,596 m) e a URL não mudam.
