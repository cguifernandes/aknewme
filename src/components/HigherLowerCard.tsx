"use client";

import { HL_PATH } from "@/lib/higherLower";
import GameCard from "./GameCard";
import VsPreview from "./VsPreview";

/**
 * Card do Mais ou Menos na seção "Mais jogos" da Home: prévia VS em miniatura. O selo é sempre "Modo infinito"; o recorde fica
 * dentro do jogo (specs/visual/14-home-mais-jogos.md, H4).
 */
export default function HigherLowerCard() {
  return (
    <GameCard
      href={HL_PATH}
      label="Jogar Mais ou Menos, modo infinito"
      badge="Modo infinito"
      title="Mais ou Menos"
      description="Qual tem mais episódios? Vá até errar e bata seu recorde."
      cta="Jogar"
      kana="多い少ない"
      thumb={
        <div className="scale-[0.8] sm:scale-[0.55]">
          <VsPreview />
        </div>
      }
    />
  );
}
