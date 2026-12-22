import { faArrowsLeftRight } from "@fortawesome/free-solid-svg-icons";
import { Icon } from "@/components/icons";
import { isWide, type ScaleItem } from "@/lib/scale";
import { lengthLabel, originOf, pillName, SCALE_TEXT } from "@/lib/scaleTexts";
import type { Plot } from "./boardKit";

/**
 * Pílula embaixo do chão (specs/tamanho/08, N5): nome e número, ou "?"; `value` vazio = só o nome. `side` 0 = a da esquerda, em
 * grape; 1 = a da direita, branca. O mundo (anime ou vida real) só aparece na revelação (F5; voltou no AB2). No celular, o nome curto
 * e, com o número, 2 linhas: o nome em cima, a medida e o mundo embaixo. Com número ou "?", o nome vai sem o tamanho (G2 e I7).
 * Nome longo no celular quebra em 2 linhas, sem corte (K5). O leitor de tela ouve o texto do quadro. Celular (specs/tamanho/13, M5 a M7):
 * 12 px, 44 px de altura, o nome em até 2 linhas na 1ª e a medida (ou "?") e o mundo na última, sem "…".
 */
export default function LabelPill({ item, plot, side, x, prefix = "", value, origin, offScale = false }: {
  item: ScaleItem;
  plot: Plot;
  side: 0 | 1;
  /** o centro, quando o palpite foi arrastado (Y8); sem ele, o centro da metade */
  x?: number;
  prefix?: string;
  value: string;
  origin: boolean;
  /**
   * o desenho deste item passou do tamanho justo (piso de 24 px no celular, M1.3): o selo "Não à escala" fica preso no canto de cima
   * da pílula dele, nas cores dela, e não acima da silhueta, onde parecia a etiqueta do palpite (M-C8 do reteste da spec 13)
   */
  offScale?: boolean;
}) {
  if (!plot.w) return null;
  const name = `${prefix}${pillName(item, value, !plot.wide)}`;
  // CL1 e CL5 (specs/tamanho/12): "↔ comprimento" na tela larga, "↔ compr." no celular
  const length = plot.wide ? lengthLabel(item) : isWide(item) ? SCALE_TEXT.lengthShort : "";
  // no celular, 2 linhas de propósito quando há medida, "?" ou a palavra do comprimento (M7)
  const stacked = !plot.wide && (value !== "" || length !== "");
  return (
    <p
      title={pillName(item, value)}
      className={`absolute flex w-max -translate-x-1/2 items-center justify-center font-bold whitespace-nowrap ${
        plot.wide ? "top-[13px] h-8 gap-2 rounded-full px-3.5 text-[15px]" : `px-2.5 text-xs leading-[1.1] ${stacked ? "top-0 h-11 flex-col rounded-2xl" : "top-1.5 h-8 rounded-full"}`
      } ${side ? "border-2 border-track bg-paper text-ink" : "bg-grape text-white"}`}
      style={{ left: x ?? plot.centers[side], maxWidth: plot.w * (plot.wide ? 0.39 : 0.48) }}
    >
      <span className={`max-w-full min-w-0 ${plot.wide ? "truncate" : "line-clamp-2 text-center break-words whitespace-normal"}`}>{name}</span>
      <span className={`flex shrink-0 items-center ${plot.wide ? "gap-2" : "gap-1"}`}>
        {length && (
          <span className={`flex items-center font-semibold ${plot.wide ? "gap-1.5 text-[13px]" : "gap-1"}`}>
            <Icon icon={faArrowsLeftRight} className="text-[11px]" />
            {length}
          </span>
        )}
        {value && <span className={`tabular-nums ${side ? "text-grape" : "text-lime"}`}>{value}</span>}
        {origin &&
          (plot.wide ? (
            <span className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none uppercase ${side ? "bg-track text-ink" : "bg-grape-deep text-white"}`}>{originOf(item)}</span>
          ) : (
            <span className={`text-[11px] font-semibold ${side ? "text-muted" : "text-on-grape"}`}>· {originOf(item)}</span>
          ))}
      </span>
      {offScale && (
        <span className={`absolute -top-2.5 right-1.5 rounded-full px-1.5 py-0.5 text-[11px] leading-none font-semibold ${side ? "border border-track bg-paper text-muted" : "bg-grape-deep text-white"}`}>
          {SCALE_TEXT.notToScale}
        </span>
      )}
    </p>
  );
}
