import AnimeImage from "@/components/AnimeImage";
import type { Anime } from "@/data/animes";
import { cardFacts, type Category, type Fact } from "@/lib/higherLower";

// Ficha na carta do Mais ou Menos (specs/mais-ou-menos/01-ficha-favoritos-temas.md, seções 1 e 6): etiquetas sobre a
// imagem, lado a lado: "ano · estúdio" e o gênero; do sm para cima, também os episódios. O dado comparado na rodada
// nunca entra (cardFacts): na rodada de ano a etiqueta traz só o estúdio; na de episódios, não há a de episódios.

/** Os dados pedidos, na ordem de `keys` (o que a rodada escondeu fica de fora). */
const pick = (facts: Fact[], keys: Fact["key"][]) => keys.flatMap((k) => facts.filter((f) => f.key === k));
const TAG = "max-w-full truncate rounded-full px-2 py-0.5 text-[10px] font-bold md:px-3 md:py-1 md:text-xs";

/**
 * Faixa do topo da carta: a imagem do anime (banner do AniList; link em src/data/animes/mal.ts), só com os cantos
 * arredondados, e as etiquetas no canto de baixo. Se a imagem não carregar, some e fica a cor de fundo (`bg`).
 * Altura: 112 px no celular (os dois cards e os botões cabem em 375×667 sem rolar), 176 px do md para cima. No celular pequeno (abaixo
 * do sm), a caixa tem 2,4:1 e a imagem fica um pouco acima do centro (specs/tamanho/13, M12): para cobrir 125 px de altura, o banner
 * (~4,8:1) precisa de ~600 px de largura, por isso o `sizes` pede 600px (o arquivo de 1200 nas telas de densidade 2).
 * M-C18 (reteste da spec 13): no celular deitado (land) a caixa também tem 2,4:1, com até 480 × 200 px; para nenhuma tela de
 * densidade 3 esticar a imagem mais de 1,5×, há o arquivo de 1900 px e o `sizes` pede a largura que o recorte precisa (altura × 4,75):
 * ~198vw no celular em pé (caixa de 100vw − 40 px), 950 px no deitado.
 */
const BANNER_SIZES = "(orientation: landscape) and (max-height: 500px) 950px, (min-width: 768px) 828px, (min-width: 640px) 540px, 198vw";
export function Banner({ anime, cat, bg, tag }: { anime: Anime; cat: Category; bg: string; tag: string }) {
  const facts = cardFacts(anime, cat);
  const groups = [pick(facts, ["year", "studio"]), pick(facts, ["genre"]), pick(facts, ["episodes"])];
  return (
    <div className={`relative h-28 shrink-0 overflow-hidden rounded-2xl max-sm:aspect-[2.4/1] max-sm:h-auto md:h-44 md:rounded-[20px] land:mx-auto land:aspect-[2.4/1] land:h-auto land:w-full land:max-w-[30rem] ${bg}`}>
      <AnimeImage anime={anime} sizes={BANNER_SIZES} className="max-sm:object-[50%_35%] land:object-[50%_35%]" />
      <ul className="absolute inset-x-1.5 bottom-1.5 flex flex-wrap gap-1 md:inset-x-2.5 md:bottom-2.5 md:gap-1.5" aria-label="Ficha">
        {groups.map(
          (g, i) =>
            g.length > 0 && (
              // os episódios (3ª etiqueta) só do sm para cima: no celular não cabem numa linha
              <li key={g[0].key} className={`${TAG} ${tag} ${i === 2 ? "max-sm:hidden" : ""}`}>
                {g.map((f, k) => (
                  <span key={f.key}>
                    {k > 0 && " · "}
                    <span className="sr-only">{f.label}: </span>
                    {f.text}
                  </span>
                ))}
              </li>
            ),
        )}
      </ul>
    </div>
  );
}
