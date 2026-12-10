import type { ReactNode, Ref } from "react";
import { GUESS_MIN, spokenMeters } from "@/lib/scale";
import { SCALE_TEXT } from "@/lib/scaleTexts";

/**
 * O controle do palpite do Cravar (specs/tamanho/08, X1, X2 e Z5): sem número e sem rótulo na tela (o valor sem unidade não dizia
 * nada); ele envolve os − e + (`children`) e recebe o foco do teclado. Setas = um passo de 10%, Shift+setas e Page Up/Down = 10
 * passos, + e − = um passo. Enter e Espaço não fazem nada (só "Confirmar" confirma). O leitor de tela ouve o valor em metros.
 */
export default function GuessSpin({ meters, onStep, disabled, describedBy, focusRef, children }: {
  meters: number;
  /** `n` passos para cima (1) ou para baixo (−1) */
  onStep: (dir: 1 | -1, n: number) => void;
  disabled: boolean;
  describedBy: string;
  focusRef: Ref<HTMLDivElement>;
  children: ReactNode;
}) {
  function key(e: React.KeyboardEvent<HTMLDivElement>) {
    if (disabled || e.ctrlKey || e.metaKey || e.altKey) return; // Ctrl + e Ctrl − são o zoom do navegador
    const up = ["ArrowUp", "ArrowRight", "PageUp", "+", "="].includes(e.key);
    const down = ["ArrowDown", "ArrowLeft", "PageDown", "-", "−", "_"].includes(e.key);
    if (!up && !down) return;
    e.preventDefault();
    onStep(up ? 1 : -1, e.shiftKey || e.key.startsWith("Page") ? 10 : 1);
  }
  return (
    <div
      ref={focusRef}
      role="spinbutton"
      tabIndex={disabled ? -1 : 0}
      aria-label={SCALE_TEXT.guessLabel}
      aria-valuenow={meters}
      aria-valuemin={GUESS_MIN}
      aria-valuetext={spokenMeters(meters)}
      aria-describedby={describedBy}
      aria-disabled={disabled || undefined}
      onKeyDown={key}
      className="flex w-max items-center gap-3 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-grape"
    >
      {children}
    </div>
  );
}
