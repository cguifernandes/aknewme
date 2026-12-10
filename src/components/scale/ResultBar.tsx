import { verdictOf, type RoundResult, type Verdict } from "@/lib/scale";
import type { ResultText } from "@/lib/scalePhrases";
import { SCALE_TEXT } from "@/lib/scaleTexts";
import { BAR_BUTTON, BAR_SHAPE } from "./ControlBar";

// A mesma barra, depois da resposta (specs/tamanho/08, N6, P1 e P4): a cor do resultado, o veredito, a frase centralizada e
// "Próxima", tudo de uma vez (G7). Pontos e vidas vão para o selo do meio do quadro, e "Fontes", para baixo dele (P5).
// Erro em blush com texto ink, como nos outros modos (G8; 8,4:1).

/** O que a revelação precisa saber da partida */
export type RevealState = {
  last: RoundResult;
  lives: number;
  nextRef: React.Ref<HTMLButtonElement>;
  onNext: () => void;
};

const TONE: Record<Verdict, string> = {
  hit: "bg-lime text-ink",
  near: "bg-sun text-ink",
  miss: "bg-blush text-ink",
};
const BIG =
  "font-display text-[22px] leading-none font-extrabold tracking-tight whitespace-nowrap lg:text-[29px] lg:leading-none";
const SMALL =
  "text-xs leading-tight font-semibold lg:mt-1 lg:text-sm lg:leading-tight";

/**
 * Computador: grade 1fr auto 1fr, com o veredito à esquerda, a frase no centro da barra (até 520 px, 2 linhas) e "Próxima" à
 * direita. Celular (UI do resultado, seção 4): o veredito e "Próxima" na 1ª linha, o apoio e a frase centrados embaixo.
 */
export default function ResultBar({
  text,
  last,
  lives,
  nextRef,
  onNext,
  phrase = true,
}: RevealState & { text: ResultText; phrase?: boolean }) {
  const verdict = verdictOf(last);
  return (
    <div
      className={`grid grid-cols-[minmax(0,1fr)_auto] content-center gap-x-2 gap-y-1 py-2 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center lg:gap-5 lg:py-0 ${BAR_SHAPE} ${TONE[verdict]}`}
    >
      <div className="min-w-0 max-lg:contents">
        <p
          className={`self-center max-lg:col-start-1 max-lg:row-start-1 ${BIG}`}
        >
          {SCALE_TEXT.verdict[verdict]}
        </p>
        <p
          className={`min-w-0 truncate max-lg:col-span-2 max-lg:row-start-2 max-lg:text-center ${SMALL}`}
        >
          {text.support.text}
        </p>
      </div>
      {/* Z8: o Cravar fica sem a frase do meio; a coluna continua, e o "Próxima" não sai do lugar */}
      <p className="line-clamp-2 min-w-0 text-center text-xs leading-tight font-semibold empty:max-lg:hidden max-lg:col-span-2 max-lg:row-start-3 lg:max-w-[520px] lg:text-sm lg:leading-snug">
        {phrase && text.phrase.text}
      </p>
      <button
        ref={nextRef}
        type="button"
        onClick={onNext}
        className={`${BAR_BUTTON} justify-self-end bg-ink text-white transition-colors hover:bg-grape-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink max-lg:col-start-2 max-lg:row-start-1`}
      >
        {lives > 0 ? SCALE_TEXT.next : SCALE_TEXT.seeEnd}{" "}
        <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
