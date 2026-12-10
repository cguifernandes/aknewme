# Lote 3 de animes: conferência

Estado: **preparado, não publicado** (nada foi editado em `src/`). Pedido do dono: "pode fazer os 3", spec `02-menos-repeticao.md`, mudança 3.
Arquivo do lote: `specs/catalogo/lote-03.ts`. Entradas: **30**.

## Como foi conferido
- **Popularidade e membros**: ranking "por popularidade" do MAL (`topanime.php?type=bypopularity`), páginas 1 a 6 (top 300), baixado em 04/12/2026. Jikan (`api.jikan.moe`) não respondeu.
- **Dados do anime** (ano, estúdio, gênero, episódios): AniList, consulta por `idMal`.
- **Sinopse e pistas**: escritas a partir da sinopse do AniList (em inglês), sem título nem nome de personagem, sem desfecho.
- **Aberturas**: nomes e artistas listados na página do anime no MAL (seção "Opening Theme"). Cada uma foi buscada no iTunes Search (`itunes.apple.com/search`, Japão e EUA) e conferida pelo título e pelo artista. A prévia (`audioSrc`) e o link do Apple Music (`appleMusic`) são os da faixa encontrada, e cada prévia respondeu **HTTP 206** (cabeçalho de 1 byte, sem baixar o áudio).
- **Não foi ouvida nenhuma prévia**. A conferência é por metadados.

## Tabela de conferência

| # | Anime (MAL id) | Ranking MAL | Membros MAL | Nota MAL | AniList id | Fonte dos dados | Abertura testada (iTunes) | Prévia | Observação |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Log Horizon (17265) | 143 | 1.197.996 | 7.89 | 17265 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | database (feat. TAKUMA) / MAN WITH A MISSION [database (feat. TAKUMA) - EP] | 206 | - |
| 2 | Date A Live (15583) | 165 | 1.136.102 | 7.14 | 15583 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | デート・ア・ライブ / sweet ARMS [「劇場版デート・ア・ライブ 万由里ジャッジメント」ORIGINAL SOUNDTRACK] | 206 | ver nota abaixo |
| 3 | Magi: The Labyrinth of Magic (14513) | 164 | 1.139.491 | 8.00 | 14513 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | V.I.P / シド [SID Anime Best 2008-2017] | 206 | - |
| 4 | Black Lagoon (889) | 166 | 1.135.083 | 8.04 | 889 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | Red fraction / MELL [Red fraction - Single] | 206 | - |
| 5 | Wotakoi: Love Is Hard for Otaku (35968) | 167 | 1.127.513 | 7.91 | 99578 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | フィクション / sumika [Fiction e.p] | 206 | - |
| 6 | Kanojo, Okarishimasu (40839) | 170 | 1.110.414 | 6.79 | 113813 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | センチメートル / the peggies [センチメートル - Single] | 206 | - |
| 7 | Go-toubun no Hanayome (38101) | 171 | 1.108.109 | 7.62 | 103572 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | 五等分の気持ち / 中野家の五つ子 [五等分の気持ち - EP] | 206 | - |
| 8 | Kimi ni Todoke (6045) | 172 | 1.099.376 | 8.01 | 6045 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | きみにとどけ / タニザワトモフミ [きみにとどけ] | 206 | - |
| 9 | Mahouka Koukou no Rettousei (20785) | 152 | 1.166.154 | 7.35 | 20458 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | Rising Hope / LiSA [Rising Hope - EP] | 206 | - |
| 10 | Kami no Tou: Tower of God (40221) | 175 | 1.090.333 | 7.55 | 115230 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | TOP ("Tower of God" OP) / Stray Kids [TOP - Single] | 206 | - |
| 11 | Youjo Senki (32615) | 176 | 1.085.829 | 7.96 | 21613 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | JINGO JUNGLE / MYTH & ROID [TVアニメ「幼女戦記」オープニングテーマ「JINGO JUNGLE」 - EP] | 206 | - |
| 12 | Komi-san wa, Komyushou desu. (48926) | 183 | 1.041.295 | 7.76 | 133965 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | シンデレラ / サイダーガール [シンデレラ - Single] | 206 | - |
| 13 | Kaichou wa Maid-sama! (7054) | 115 | 1.361.307 | 7.98 | 7054 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | My Secret / 水野佐彩 [My Secret - EP] | 206 | - |
| 14 | Dororo (37520) | 109 | 1.409.734 | 8.26 | 101347 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | 火炎 / 女王蜂 [火炎(Full Edition) - EP] | 206 | ver nota abaixo |
| 15 | Kobayashi-san Chi no Maid Dragon (33206) | 117 | 1.351.126 | 7.89 | 21776 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | 青空のラプソディ / fhána [青空のラプソディ 【アニメ盤】 - EP] | 206 | - |
| 16 | Sakurasou no Pet na Kanojo (13759) | 119 | 1.342.121 | 8.03 | 13759 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | 夢の続き / 鈴木このみ [TVアニメ「さくら荘のペットな彼女」オープニングテーマ「夢の続き」- EP] | 206 | ver nota abaixo |
| 17 | Deadman Wonderland (6880) | 122 | 1.333.925 | 7.13 | 6880 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | One Reason (feat. Fade) / ディー・ダブリュー・ビー [One Reason (feat. Fade) [TVアニメ「デッドマン・ワンダーランド」]] | 206 | - |
| 18 | Goblin Slayer (37349) | 135 | 1.257.259 | 7.41 | 101165 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | Rightfully(TVアニメゴブリンスレイヤーOPテーマ) / Mili [Rightfully(TVアニメゴブリンスレイヤーOPテーマ) - Single] | 206 | - |
| 19 | K-On! (5680) | 162 | 1.152.078 | 7.87 | 5680 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | Cagayake!GIRLS / 桜高軽音部 [平沢唯・秋山澪・田井中律・琴吹紬(CV:豊崎愛生、日笠陽子、佐藤聡美、寿美菜子)] [Cagayake!GIRLS - EP] | 206 | - |
| 20 | Plastic Memories (27775) | 182 | 1.051.210 | 7.92 | 20872 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | Ring of Fortune / 佐々木恵梨 [Ring of Fortune (TVアニメ「プラスティック・メモリーズ」OPテーマ) - EP] | 206 | - |
| 21 | Mushishi (457) | 230 | 924.077 | 8.65 | 457 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | The Sore Feet Song / Ally Kerr [Calling Out To You] | 206 | - |
| 22 | Serial Experiments Lain (339) | 228 | 933.537 | 8.11 | 339 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | Duvet / bôa [Twilight] | 206 | - |
| 23 | Kekkai Sensen (24439) | 214 | 961.537 | 7.59 | 20727 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | Hello,world! / BUMP OF CHICKEN [Butterflies] | 206 | - |
| 24 | Akatsuki no Yona (25013) | 215 | 956.791 | 8.04 | 20770 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | 暁の華 <TV edit> / Cyntia [暁の華 - Single] | 206 | ver nota abaixo |
| 25 | Beastars (39195) | 208 | 975.359 | 7.78 | 107660 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | Wild Side / ALI [Wild Side - EP] | 206 | - |
| 26 | Banana Fish (36649) | 203 | 985.712 | 8.44 | 100388 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | found & lost / Survive Said The Prophet [s p a c e [ s ]] | 206 | - |
| 27 | Fruits Basket (38680) | 209 | 971.970 | 8.20 | 105334 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | Again / Beverly [Again - Single] | 206 | ver nota abaixo |
| 28 | Suzumiya Haruhi no Yuuutsu (849) | 201 | 997.823 | 7.82 | 849 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | 冒険でしょでしょ? / 平野 綾 [冒険でしょでしょ? - EP] | 206 | - |
| 29 | 91 Days (32998) | 296 | 808.505 | 7.82 | 21711 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | Signal / TK from 凛として時雨 [Signal - Single] | 206 | - |
| 30 | Yofukashi no Uta (50346) | 290 | 813.945 | 7.94 | 141391 | AniList (ano, estúdio, gênero, eps.); MAL (ranking, abertura) | 堕天 - Daten / Creepy Nuts [堕天 - Daten - Single] | 206 | - |

## Links do Apple Music (faixa conferida)
- Log Horizon: https://music.apple.com/jp/album/database-feat-takuma/1537461566?i=1537461567&uo=4
- Date A Live: https://music.apple.com/jp/album/%E3%83%87%E3%83%BC%E3%83%88-%E3%82%A2-%E3%83%A9%E3%82%A4%E3%83%96/1629368981?i=1629369028&uo=4
- Magi: The Labyrinth of Magic: https://music.apple.com/jp/album/v-i-p/1536503596?i=1536503602&uo=4
- Black Lagoon: https://music.apple.com/jp/album/red-fraction/1804684868?i=1804684870&uo=4
- Wotakoi: Love Is Hard for Otaku: https://music.apple.com/jp/album/%E3%83%95%E3%82%A3%E3%82%AF%E3%82%B7%E3%83%A7%E3%83%B3/1537460855?i=1537461096&uo=4
- Kanojo, Okarishimasu: https://music.apple.com/jp/album/%E3%82%BB%E3%83%B3%E3%83%81%E3%83%A1%E3%83%BC%E3%83%88%E3%83%AB/1536319029?i=1536319030&uo=4
- Go-toubun no Hanayome: https://music.apple.com/jp/album/%E4%BA%94%E7%AD%89%E5%88%86%E3%81%AE%E6%B0%97%E6%8C%81%E3%81%A1/1447573386?i=1447573390&uo=4
- Kimi ni Todoke: https://music.apple.com/jp/album/%E3%81%8D%E3%81%BF%E3%81%AB%E3%81%A8%E3%81%A9%E3%81%91/399348589?i=399348590&uo=4
- Mahouka Koukou no Rettousei: https://music.apple.com/jp/album/rising-hope/1537788872?i=1537788873&uo=4
- Kami no Tou: Tower of God: https://music.apple.com/us/album/top-tower-of-god-op/1608256891?i=1608257046&uo=4
- Youjo Senki: https://music.apple.com/jp/album/jingo-jungle/1197271344?i=1197271760&uo=4
- Komi-san wa, Komyushou desu.: https://music.apple.com/jp/album/%E3%82%B7%E3%83%B3%E3%83%87%E3%83%AC%E3%83%A9/1587259900?i=1587259902&uo=4
- Kaichou wa Maid-sama!: https://music.apple.com/jp/album/my-secret/1801629815?i=1801629824&uo=4
- Dororo: https://music.apple.com/jp/album/%E7%81%AB%E7%82%8E/1538107064?i=1538107067&uo=4
- Kobayashi-san Chi no Maid Dragon: https://music.apple.com/jp/album/%E9%9D%92%E7%A9%BA%E3%81%AE%E3%83%A9%E3%83%97%E3%82%BD%E3%83%87%E3%82%A3/1523588630?i=1523588639&uo=4
- Sakurasou no Pet na Kanojo: https://music.apple.com/jp/album/%E5%A4%A2%E3%81%AE%E7%B6%9A%E3%81%8D/600448802?i=600448820&uo=4
- Deadman Wonderland: https://music.apple.com/jp/album/one-reason-feat-fade/1683295514?i=1683295726&uo=4
- Goblin Slayer: https://music.apple.com/jp/album/rightfully-tv%E3%82%A2%E3%83%8B%E3%83%A1%E3%82%B4%E3%83%96%E3%83%AA%E3%83%B3%E3%82%B9%E3%83%AC%E3%82%A4%E3%83%A4%E3%83%BCop%E3%83%86%E3%83%BC%E3%83%9E/1442179443?i=1442179516&uo=4
- K-On!: https://music.apple.com/jp/album/cagayake-girls/311578878?i=311578992&uo=4
- Plastic Memories: https://music.apple.com/jp/album/ring-of-fortune/6776585151?i=6776585152&uo=4
- Mushishi: https://music.apple.com/jp/album/the-sore-feet-song/131943423?i=131944614&uo=4
- Serial Experiments Lain: https://music.apple.com/jp/album/duvet/1596227761?i=1596227762&uo=4
- Kekkai Sensen: https://music.apple.com/jp/album/hello-world/1464636014?i=1464636016&uo=4
- Akatsuki no Yona: https://music.apple.com/jp/album/%E6%9A%81%E3%81%AE%E8%8F%AF-tv-edit/962673141?i=962673144&uo=4
- Beastars: https://music.apple.com/jp/album/wild-side/1537780573?i=1537780574&uo=4
- Banana Fish: https://music.apple.com/jp/album/found-lost/1538283055?i=1538283060&uo=4
- Fruits Basket: https://music.apple.com/jp/album/again/1456591672?i=1456591674&uo=4
- Suzumiya Haruhi no Yuuutsu: https://music.apple.com/jp/album/%E5%86%92%E9%99%BA%E3%81%A7%E3%81%97%E3%82%87%E3%81%A7%E3%81%97%E3%82%87/1880589916?i=1880589917&uo=4
- 91 Days: https://music.apple.com/jp/album/signal/1535544243?i=1535544244&uo=4
- Yofukashi no Uta: https://music.apple.com/jp/album/%E5%A0%95%E5%A4%A9-daten/1631125189?i=1631125195&uo=4

## Dúvidas para o dono e para o Safadinho
- **Date A Live**: A prévia achada é a faixa da trilha do filme '万由里ジャッジメント' (sweet ARMS), não o disco da série. Confirmar se é a mesma abertura antes de publicar.
- **Dororo**: MAL lista 'Kaen' e 'Dororo' na seção de aberturas. Usei 'Kaen' por ser a primeira listada; confirmar a ordem no vídeo da abertura.
- **Sakurasou no Pet na Kanojo**: Segunda abertura da série (MAL). A primeira, 'Kimi ga Yume wo Tsuretekita', só tem cover no iTunes.
- **Akatsuki no Yona**: MAL lista 'Akatsuki no Yona' (Kunihiko Ryo) como abertura, mas essa faixa não apareceu no iTunes. Usei a 2ª listada, 'Akatsuki no Hana' (TV edit).
- **Fruits Basket**: Esta é a versão de 2019 (1ª temporada). A de 2001 não está no catálogo e, se entrar, precisa de alias próprio.
- Estúdio e ano seguem o AniList. Se o dono preferir outra fonte, o campo muda.
- **Brasil**: não achei ranking de anime por título no Brasil. Usei o ranking do MAL como proxy de popularidade. Pela busca de 04/12, a ANIQuim (resumo em [Omelete](https://www.omelete.com.br/mangas-animes/comedia-e-drama-lideram-preferencia-fas-brasileiros-de-anime-aniquim)) diz que comédia e drama são os gêneros preferidos no Brasil. Li só o resumo da busca, não a página inteira. 23 dos 30 do lote têm comédia ou drama no gênero.
- `npm run mal` ainda não rodou: falta a nota e a imagem do AniList para estes 30 (o gerador de `mal.ts` preenche).

## Fora do lote, e por quê
- **Dragon Ball (1986, MAL 223)**: alias "dragon ball" já é de Dragon Ball Z. Conflito.
- **Fullmetal Alchemist (2003, MAL 121)**: mesmo mangá que Brotherhood; o título conflita com o catálogo. Decisão do dono.
- **Fairy Tail (2014, MAL 22043)**: mesmo título do Fairy Tail que já está no catálogo (versão 2009). Conflito.
- **ReLIFE (MAL 30015)**: é ONA, não TV. Decisão do dono (formato).
- **Nichijou (MAL 10165)**: não achei a abertura original no iTunes (só remix, covers e música de caixinha). Sem prévia confirmada, fica de fora.
- **Gekkan Shoujo Nozaki-kun (MAL 23289)**: a abertura original (2014) não está no iTunes; só aparece a regravação de 2026 e covers. Fica de fora.
- **Free! (MAL 18507)**: "Rage on" (OLDCODEX) achada só em singles recentes; não confirmei a faixa original da série. Fica de fora.
- **Hellsing (2001, MAL 270)**: só achei "Logos Naki World (ft. Lzzy Hale)", versão nova. Fica de fora.
- **Baccano! (MAL 2251)**: "Gun's & Roses" (Paradise Lunch) não apareceu no iTunes. Fica de fora.
- **Continuações** (não contam como item novo): Shingeki no Kyojin S2/S3/Final, Boku no Hero S2 em diante, Code Geass R2, Tokyo Ghoul √A e re, SAO II e Alicization, Overlord II/III, Kimetsu (arcos), Dragon Ball Super, High School DxD New, Naruto Shippuden, Kaguya-sama Ultra Romantic, e os demais títulos que já têm a 1ª temporada no catálogo.
- **Filmes** (sem abertura, formato não cabe): Kimi no Na wa (MAL 32281), Sen to Chihiro (199), Koe no Katachi (28851), Mononoke Hime (164), Howl (431), Totoro (523), Akira (47), Perfect Blue (437), Tenki no Ko (38826), Hotarubi no Mori e (10408), entre outros. Decisão do dono.
- **OVA**: Hellsing Ultimate (777), FLCL (227). Decisão do dono.
- **Reservas prontas** (não entraram por causa do número): Golden Time (MAL 17895; abertura "Golden Time", Yui Horie; iTunes achou a faixa), Rakudai Kishi no Cavalry (MAL 30296; "アイデンティティ", Mikio Sakai; iTunes achou), Sakamoto desu ga? (MAL 32542; "COOLEST", Customi Z; iTunes achou).

## Checagem automática
- 30 entradas; 4 emojis e 2 pistas em todas.
- Nenhum título ou alias igual a um já no catálogo (checado nos arquivos de época, sem `catalogo-v1.ts`).
- Nenhum MAL id repetido com `mal.ts`.
- Problemas encontrados: nenhum.
