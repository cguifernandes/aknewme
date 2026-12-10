"use client";

import { faMinus, faPlus } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useRef } from "react";
import { Icon } from "@/components/icons";
import { SCALE_TEXT } from "@/lib/scaleTexts";

/** Segurar o botão (08, X2): repete depois de HOLD_MS, a cada REPEAT_MS no começo, e acelera até FASTEST_MS */
const HOLD_MS = 400;
const REPEAT_MS = 160;
const FASTEST_MS = 35;

/**
 * Botão − ou + da barra, 44 × 44 px: 10% por toque no Cravar, uma unidade no Empilhar (`label`). `hold`: segurar repete e acelera
 * (Cravar, X2). O clique do teclado (Enter, Espaço) dá um passo.
 */
export default function ScaleStepper({ dir, onStep, disabled, label, hold = false, quiet = false }: {
  dir: 1 | -1;
  onStep: (dir: 1 | -1) => void;
  disabled: boolean;
  label?: string;
  hold?: boolean;
  /** dentro do controle do Cravar (Z5): fora do Tab e do leitor de tela, e o clique não tira o foco do controle */
  quiet?: boolean;
}) {
  const timer = useRef(0);
  const step = useRef(onStep);
  useEffect(() => {
    step.current = onStep;
  });
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  useEffect(() => {
    if (disabled) stop();
  }, [disabled]);

  function press(e: React.PointerEvent) {
    if (!hold || disabled || e.button !== 0) return;
    step.current(dir);
    let wait = REPEAT_MS;
    const again = () => {
      step.current(dir);
      wait = Math.max(FASTEST_MS, wait * 0.85);
      timer.current = window.setTimeout(again, wait);
    };
    timer.current = window.setTimeout(again, HOLD_MS);
  }

  return (
    <button
      type="button"
      // com `hold`, o ponteiro já deu o passo no pointerdown: o click só conta do teclado (detail 0)
      onClick={(e) => (!hold || e.detail === 0) && onStep(dir)}
      onPointerDown={press}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => hold && e.preventDefault()}
      disabled={disabled}
      tabIndex={quiet ? -1 : undefined}
      aria-hidden={quiet || undefined}
      onMouseDown={(e) => quiet && e.preventDefault()}
      aria-label={label ?? (dir > 0 ? SCALE_TEXT.more : SCALE_TEXT.less)}
      className="grid size-11 shrink-0 touch-manipulation place-items-center rounded-full bg-track text-ink transition-colors select-none not-disabled:hover:bg-lavender focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grape active:translate-y-0.5"
    >
      <Icon icon={dir > 0 ? faPlus : faMinus} className="text-xs" />
    </button>
  );
}
