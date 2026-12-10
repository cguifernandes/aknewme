import type { ScaleItem } from "@/lib/scale";
import { kindOf } from "@/lib/scaleTexts";
import { BAR_GAP } from "./Board";
import type { Plot } from "./boardKit";

/** Altura da ficha (borda, padding e uma linha de 15 px no computador, 12 no celular) */
const PILL_H = { desktop: 31, phone: 22 } as const;
/** Altura reservada em cima das silhuetas: a distância do topo (W2), a ficha e 8 px de folga */
export const FACTS_H = { desktop: BAR_GAP.desktop + PILL_H.desktop + 8, phone: BAR_GAP.phone + PILL_H.phone + 8 } as const;

/**
 * Ficha de cada lado do Qual é maior? (specs/tamanho/08, W2): só o tipo ("Bicho", "Criatura"), numa linha, igual antes e depois da
 * resposta. Fica à mesma distância do topo do quadro que os botões da borda de baixo, as duas na mesma altura. O leitor de tela ouve o
 * texto do quadro.
 */
export default function ItemFacts({ item, plot, x }: { item: ScaleItem; plot: Plot; x: number }) {
  return (
    <p
      aria-hidden="true"
      data-seal-avoid
      className={`absolute z-10 w-max -translate-x-1/2 rounded-xl border-2 border-track bg-paper text-center font-bold whitespace-nowrap text-ink ${plot.wide ? "px-4 py-1 text-[15px] leading-tight" : "px-2 py-0.5 text-xs leading-tight"}`}
      style={{ left: x, top: plot.wide ? BAR_GAP.desktop : BAR_GAP.phone }}
    >
      {kindOf(item)}
    </p>
  );
}
