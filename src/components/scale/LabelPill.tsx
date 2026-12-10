import { faArrowsLeftRight } from "@fortawesome/free-solid-svg-icons";
import { Icon } from "@/components/icons";
import { isWide, type ScaleItem } from "@/lib/scale";
import { lengthLabel, originOf, pillName, SCALE_TEXT } from "@/lib/scaleTexts";
import type { Plot } from "./boardKit";

/** Letras que cabem em 1 linha, com o "?" e a seta, a 360 px */
const LONG = 14;

/**
 * Pílula embaixo do chão (specs/tamanho/08, N5): nome e número, ou "?"; `value` vazio = só o nome. `side` 0 = a da esquerda, em
 * grape; 1 = a da direita, branca. O mundo (anime ou vida real) só aparece na revelação (F5; voltou no AB2). No celular, o nome curto
 * e, com o número, 2 linhas: o nome em cima, a medida e o mundo embaixo. Com número ou "?", o nome vai sem o tamanho (G2 e I7).
 * Nome longo no celular quebra em 2 linhas, sem corte (K5). O leitor de tela ouve o texto do quadro.
 */
export default function LabelPill({ item, plot, side, x, prefix = "", value, origin }: {
  item: ScaleItem;
  plot: Plot;
  side: 0 | 1;
  /** o centro, quando o palpite foi arrastado (Y8); sem ele, o centro da metade */
  x?: number;
  prefix?: string;
  value: string;
  origin: boolean;
}) {
  if (!plot.w) return null;
  const name = `${prefix}${pillName(item, value, !plot.wide)}`;
  // CL1 e CL5 (specs/tamanho/12): "↔ comprimento" na tela larga, "↔ compr." no celular
  const length = plot.wide ? lengthLabel(item) : isWide(item) ? SCALE_TEXT.lengthShort : "";
  // a palavra da medida ocupa a mesma linha do nome quando não há número: conta no limite, para o nome quebrar em vez de cortar
  const two = !plot.wide && value !== "" && value !== "?";
  const long = !plot.wide && name.length + (length && !two ? length.length + 1 : 0) > LONG;
  return (
    <p
      title={pillName(item, value)}
      className={`absolute flex w-max -translate-x-1/2 items-center justify-center font-bold whitespace-nowrap ${
        plot.wide ? "top-[13px] h-8 gap-2 rounded-full px-3.5 text-[15px]" : `px-2 ${long ? "top-0 h-10 gap-x-1 rounded-2xl text-[10px] leading-[1.1]" : `text-[11px] leading-[1.2] ${two ? "top-0.5 h-9 rounded-2xl" : "top-1.5 h-7 gap-1.5 rounded-full"}`} ${two ? "flex-col" : ""}`
      } ${side ? "border-2 border-track bg-paper text-ink" : "bg-grape text-white"}`}
      style={{ left: x ?? plot.centers[side], maxWidth: plot.w * (plot.wide ? 0.39 : 0.48) }}
    >
      <span className={`max-w-full min-w-0 ${long ? "text-center text-balance whitespace-normal" : "truncate"}`}>{name}</span>
      <span className={`flex shrink-0 items-center ${plot.wide ? "gap-2" : "gap-1"}`}>
        {length && (
          <span className={`flex items-center font-semibold ${plot.wide ? "gap-1.5 text-[13px]" : "gap-1"}`}>
            <Icon icon={faArrowsLeftRight} className="text-[10px]" />
            {length}
          </span>
        )}
        {value && <span className={`tabular-nums ${side ? "text-grape" : "text-lime"}`}>{value}</span>}
        {origin &&
          (plot.wide ? (
            <span className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none uppercase ${side ? "bg-track text-ink" : "bg-grape-deep text-white"}`}>{originOf(item)}</span>
          ) : (
            <span className={`text-[9px] font-semibold ${side ? "text-muted" : "text-on-grape"}`}>· {originOf(item)}</span>
          ))}
      </span>
    </p>
  );
}
