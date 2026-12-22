import { useRef } from "react";
import { formatSize } from "@/lib/scale";
import { MARK_GAP, marksOf, nextStep } from "@/lib/scaleRuler";
import { rulerShort } from "@/lib/scaleTexts";
import type { Plot } from "./boardKit";

/**
 * As marcas da régua (specs/tamanho/08, seção 4): número e traço em lime na faixa grape, e a linha tracejada, da faixa até o
 * fim do quadro (I4). `numbers` = false: só as marcas e as linhas, sem os números (antes da resposta, S4). `px` = px por metro agora; `to` = onde a câmera vai parar; `tallest` = altura da maior silhueta, em metros.
 */
export default function Ruler({ plot, px, to, tallest, numbers = true }: { plot: Plot; px: number; to: number; tallest: number; numbers?: boolean }) {
  const step = useRef(0);
  if (!(px > 0)) return null;
  step.current = nextStep(step.current, px, plot.wide ? MARK_GAP.desktop : MARK_GAP.phone, Math.abs(px / to - 1) < 0.001);
  return (
    <div key={step.current} aria-hidden="true" className="absolute inset-y-0 right-0 -left-9 transition-opacity duration-150 starting:opacity-0 lg:-left-[83px]">
      {marksOf(step.current, tallest, px, plot.h - 10).map((m) => (
        <div key={m} className="absolute inset-x-0 h-0" style={{ bottom: m * px }}>
          <span className="absolute right-0 left-9 border-t border-dashed border-lavender lg:left-[83px]" />
          <span className="absolute top-0 left-0 flex w-9 -translate-y-1/2 items-center justify-end gap-0.5 text-[11px] leading-none font-bold tracking-tight text-lime tabular-nums lg:w-[83px] lg:gap-1.5 lg:text-xs lg:leading-none lg:tracking-normal">
            {/* S4: antes da resposta, a marca sem o número (o espaço fica: a faixa não pula quando ele entra) */}
            <span className={`bg-grape whitespace-nowrap transition-opacity duration-300 ${numbers ? "" : "opacity-0"}`}>
              {/* M1.1 (specs/tamanho/13): no celular, até 4 caracteres, com "k" a partir de 1000 m */}
              <span className="lg:hidden">{rulerShort(m)}</span>
              <span className="max-lg:hidden">{formatSize(m)}</span>
            </span>
            <span className="h-[3px] w-1.5 shrink-0 bg-lime lg:w-3" />
          </span>
        </div>
      ))}
    </div>
  );
}
