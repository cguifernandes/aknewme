"use client";

import { useEffect, useRef, useState } from "react";
import { HeartIcon } from "@/components/icons";
import { LIVES } from "@/lib/scale";
import { countAt } from "@/lib/scaleModes";
import { SCALE_TEXT } from "@/lib/scaleTexts";

// Placar do modo Tamanho (specs/tamanho/08, N3 e AB16): Recorde · Pontos · Vidas · Sequência, quatro caixas no mesmo estilo. O
// recorde é o de sequência do modo (o guardado, ou a sequência desta partida se já passou dele). No celular, as 4 numa linha.

const CELL =
  "flex min-w-0 flex-col justify-center rounded-xl bg-grape-deep px-2 py-1 sm:px-3 lg:px-3.5";
const LABEL =
  "text-[11px] leading-tight font-bold tracking-wide text-lavender uppercase lg:leading-tight";
const VALUE =
  "block font-display text-lg leading-none font-extrabold text-lime tabular-nums lg:text-[25px] lg:leading-none";

/**
 * Os pontos sobem contando do total antigo ao novo (P2): 900 ms, ease-out, inteiros, só enquanto `active` (o resultado na
 * tela). Fora dele, ou com movimento reduzido, ou se o total cai (partida nova), o número vai direto ao total.
 */
function useCountUp(total: number, active: boolean) {
  const [shown, setShown] = useState(total);
  const from = useRef(total);
  useEffect(() => {
    const start = from.current;
    from.current = total;
    if (
      !active ||
      total <= start ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return setShown(total);
    const t0 = performance.now();
    let id = 0;
    const tick = (now: number) => {
      const v = countAt(start, total, now - t0);
      setShown(v);
      if (v !== total) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [total, active]);
  return active ? shown : total;
}

/** `counting`: o resultado acabou de chegar e os pontos podem contar; "Próxima" desliga e o número pula para o total */
export default function ScaleHud({
  best,
  streak,
  total,
  lives,
  counting = false,
}: {
  /** o recorde de sequência do modo (AB16) */
  best: number;
  streak: number;
  total: number;
  lives: number;
  counting?: boolean;
}) {
  const points = useCountUp(total, counting);
  return (
    <div className="grid h-12 w-full shrink-0 grid-cols-4 items-stretch gap-1 rounded-2xl bg-grape p-1.5 text-white shadow-[0_4px_0_var(--color-lavender)] sm:gap-1.5 lg:h-[67px] lg:w-auto lg:min-w-80 lg:grid-cols-[auto_auto_auto_auto] lg:rounded-[20px] land:h-auto land:grid-cols-2 land:gap-1.5">
      <p className={`${CELL} ${LABEL}`}>
        {SCALE_TEXT.streakRecord}
        <strong className={VALUE}>{best}</strong>
      </p>
      <p className={`${CELL} ${LABEL}`}>
        {SCALE_TEXT.pointsLabel}
        <strong className={VALUE}>{points}</strong>
      </p>
      <div className={`${CELL} ${LABEL}`}>
        <span aria-hidden="true">{SCALE_TEXT.livesLabel}</span>
        <span
          role="img"
          aria-label={SCALE_TEXT.lives(lives)}
          className="flex h-[18px] items-center gap-1 lg:h-[25px]"
        >
          {Array.from({ length: LIVES }, (_, i) => (
            <span
              key={i}
              className={i >= lives ? "text-white/40" : "text-blush"}
            >
              <HeartIcon lost={i >= lives} />
            </span>
          ))}
        </span>
      </div>
      <p className={`${CELL} ${LABEL}`}>
        {SCALE_TEXT.streak}
        <strong className={VALUE}>{streak}</strong>
      </p>
    </div>
  );
}
