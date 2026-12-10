import type { ReactNode } from "react";
import { LIME_DARKEN } from "@/components/buttons";

// Barra de controle do quadro (specs/tamanho/08, N6): caixa branca; no celular, duas linhas.

/**
 * AB5 e AB14: a forma da barra de baixo, igual antes (controle) e depois (resultado) da resposta: largura e altura da caixa
 * reservada (`barBoxOf`), cantos de 16 px (não pílula), a sombra lavanda e 16 px dos lados no celular, 24 no computador. Só a
 * cor e o conteúdo mudam.
 */
/** A sombra lavanda da barra de baixo (e, na prova do AB17, dos cards do Qual é maior?) */
export const BAR_SHADOW = "shadow-[0_5px_0_var(--color-lavender)]";
export const BAR_SHAPE = `h-full w-full rounded-2xl px-4 ${BAR_SHADOW} lg:px-6`;
/** AB13: "Confirmar", "Próxima" e "Ver resultado" com a mesma altura (44 px no celular, 48 no computador), padding e letra */
export const BAR_BUTTON = "h-11 shrink-0 rounded-full px-5 text-base font-bold whitespace-nowrap lg:h-12 lg:px-6";
export const BAR_LABEL = "block truncate text-[10px] leading-tight font-bold tracking-wide text-grape uppercase lg:text-xs lg:leading-tight";
export const BAR_VALUE = "block font-display text-[26px] leading-none font-extrabold tracking-tight whitespace-nowrap text-grape tabular-nums lg:text-[33px] lg:leading-none";

/** `head`: rótulo e valor (no Cravar, os − e +: Z5); `children`: os outros controles, se houver; `confirm`: o texto do botão que crava */
export default function ControlBar({ head, children, confirm, onConfirm, disabled }: {
  head: ReactNode;
  children?: ReactNode;
  confirm: string;
  onConfirm: () => void;
  disabled: boolean;
}) {
  return (
    <div className={`grid grid-cols-[minmax(0,1fr)_auto] content-center items-center gap-x-3 gap-y-1 border-2 border-track bg-paper py-2 lg:flex lg:gap-6 lg:py-0 ${BAR_SHAPE}`}>
      <div className="min-w-0 lg:shrink-0">{head}</div>
      {children ? <div className="min-w-0 max-lg:order-last max-lg:col-span-2 lg:flex-1">{children}</div> : <div className="max-lg:hidden lg:flex-1" />}
      <button
        type="button"
        onClick={onConfirm}
        disabled={disabled}
        className={`${BAR_BUTTON} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-grape ${LIME_DARKEN}`}
      >
        {confirm}
      </button>
    </div>
  );
}
