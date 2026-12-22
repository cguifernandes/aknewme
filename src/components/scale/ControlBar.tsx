import type { ReactNode } from "react";
import { LIME_DARKEN } from "@/components/buttons";

// Barra de controle do quadro (specs/tamanho/08, N6): caixa branca. No celular, 3 linhas (specs/tamanho/13, M10).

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
export const BAR_LABEL = "block truncate text-[11px] leading-tight font-bold tracking-wide text-grape uppercase lg:text-xs lg:leading-tight";
export const BAR_VALUE = "block font-display text-2xl leading-none font-extrabold tracking-tight whitespace-nowrap text-grape tabular-nums lg:text-[33px] lg:leading-none";

/**
 * `head`: rótulo e valor (no Cravar, os − e +: Z5); `children`: os outros controles, se houver; `confirm`: o texto do botão que crava.
 * `label`: só no celular, a 1ª linha (M10); o controle do modo esconde o rótulo dele ali. Celular: rótulo; valor e controles; "Confirmar"
 * na largura toda. No computador, uma linha só, como antes (o miolo usa `lg:contents`).
 * `extra` (só no celular; M-C3 do reteste da spec 13): vai na linha do valor, à direita, e `children` desce para a linha do botão, que
 * fica com o resto da largura. No Empilhar, os atalhos de 44 × 44 px ao lado do valor e o − e + ao lado do "Confirmar". No computador,
 * `extra` não aparece (quem usa põe o mesmo conteúdo em `children`).
 */
export default function ControlBar({ head, children, extra, confirm, onConfirm, disabled, label }: {
  head: ReactNode;
  children?: ReactNode;
  extra?: ReactNode;
  confirm: string;
  onConfirm: () => void;
  disabled: boolean;
  label?: string;
}) {
  const button = (wide: string) => (
    <button
      type="button"
      onClick={onConfirm}
      disabled={disabled}
      className={`${BAR_BUTTON} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-grape ${wide} ${LIME_DARKEN}`}
    >
      {confirm}
    </button>
  );
  const rest = children ? <div className={extra ? "shrink-0 lg:min-w-0 lg:flex-1" : "min-w-0 flex-1"}>{children}</div> : <div className="max-lg:hidden lg:flex-1" />;
  return (
    <div className={`flex flex-col justify-center gap-1 border-2 border-track bg-paper lg:flex-row lg:items-center py-1 lg:flex lg:gap-6 lg:py-0 ${BAR_SHAPE}`}>
      {label && (
        <span aria-hidden="true" className={`${BAR_LABEL} lg:hidden`}>
          {label}
        </span>
      )}
      <div className="flex min-h-11 min-w-0 items-center gap-2 lg:contents">
        <div className="min-w-0 shrink-0">{head}</div>
        {extra ? <div className="ml-auto shrink-0 lg:hidden">{extra}</div> : rest}
      </div>
      {extra ? (
        <div className="flex min-w-0 items-center gap-2 lg:contents">
          {rest}
          {button("max-lg:min-w-0 max-lg:flex-1")}
        </div>
      ) : (
        button("max-lg:w-full")
      )}
    </div>
  );
}
