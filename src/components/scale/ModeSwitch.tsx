"use client";

import { useRef } from "react";
import { MODES, type Mode } from "@/lib/scaleModes";
import { MODE_NAME, SCALE_TEXT } from "@/lib/scaleTexts";

/** Abas dos modos (specs/tamanho/08, N1): trilho lavanda, ativa em grape (G5); ← e → trocam, como num grupo de opções. Toque de 44 px */
export default function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const box = useRef<HTMLDivElement>(null);
  function key(e: React.KeyboardEvent) {
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const i = (MODES.indexOf(mode) + dir + MODES.length) % MODES.length;
    onChange(MODES[i]);
    box.current?.querySelectorAll("button")[i].focus();
  }
  return (
    <div ref={box} role="radiogroup" aria-label={SCALE_TEXT.modeLabel} onKeyDown={key} className="flex w-fit max-w-full gap-2 rounded-full lg:gap-3 bg-track lg:p-[3px] land:gap-1">
      {MODES.map((m) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={m === mode}
          tabIndex={m === mode ? 0 : -1}
          onClick={() => m !== mode && onChange(m)}
          className={`relative flex h-11 touch-manipulation items-center rounded-full px-3.5 text-[13px] font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grape sm:px-4 sm:text-sm land:px-2 land:text-xs lg:h-8 lg:after:absolute lg:after:inset-x-0 lg:after:-inset-y-1.5 ${m === mode ? "bg-grape text-white" : "text-ink hover:bg-lavender"}`}
        >
          {MODE_NAME[m]}
        </button>
      ))}
    </div>
  );
}
