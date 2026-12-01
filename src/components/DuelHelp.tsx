"use client";

import { faQuestion } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "./icons";

const STEPS = [
  "Você põe seu apelido e gera o link.",
  "Seu amigo joga o mesmo desafio, sem ver as suas jogadas.",
  "No fim, os dois placares aparecem lado a lado.",
  "O link vale por 14 dias: depois disso, os placares do duelo somem.",
];

/**
 * Ícone "?" do duelo, do mesmo tamanho do "Fechar": abre o passo a passo num balão grape.
 * Abre com o mouse em cima (só mouse) ou por estado: clique/toque e Enter/Espaço abrem e fecham (aria-expanded); com o
 * balão aberto pelo hover, o 1º clique fixa e o 2º fecha.
 * Receber o foco não abre: o showModal da janela põe o foco no "?" e o balão fica fechado. Esc fecha só o balão (sem
 * fechar a janela em volta) e clique fora fecha. `steps`/`foot`: o passo a passo de quem usa (padrão: o do duelo por
 * link do fim de jogo); a janela "Duelo de hoje" passa o seu (spec 18, E). Sem animação: aparece e some na hora.
 */
export default function DuelHelp({
  className = "",
  steps = STEPS,
  foot,
}: {
  className?: string;
  steps?: readonly string[];
  /** linha menor no fim do balão */
  foot?: string;
}) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false); // aberto por clique, toque ou teclado
  const [hover, setHover] = useState(false); // mouse em cima
  const open = pinned || hover;

  // clique fora fecha
  useEffect(() => {
    if (!pinned) return;
    const out = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setPinned(false);
    };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, [pinned]);

  return (
    <div
      ref={ref}
      className={className || "relative"}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return; // fechado: o Esc segue para a janela
        e.preventDefault(); // só o balão: a janela continua aberta
        e.stopPropagation();
        setPinned(false);
        setHover(false);
      }}
    >
      <button
        type="button"
        aria-label="Como funciona o duelo"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          // aberto só pelo hover: o clique fixa (continua aberto ao tirar o mouse); fixado: o clique fecha. Toque e
          // teclado não têm hover: abrem e fecham direto
          if (pinned) setHover(false);
          setPinned(!pinned);
        }}
        className={`flex size-8 items-center justify-center rounded-full border-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grape ${
          open ? "border-grape bg-grape text-white" : "border-track bg-white text-grape"
        }`}
      >
        <Icon icon={faQuestion} className="text-sm" />
      </button>
      <ol
        id={id}
        role="tooltip"
        hidden={!open}
        className="absolute top-full right-0 z-20 mt-2 w-72 max-w-[calc(100vw-4rem)] space-y-2.5 rounded-2xl bg-grape p-4 text-left shadow-pop"
      >
        {steps.map((text, i) => (
          <li key={text} className="flex items-start gap-3 text-xs leading-snug text-white">
            <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center rounded-full bg-lime text-[10px] font-bold text-ink">
              {i + 1}
            </span>
            {text}
          </li>
        ))}
        {foot && <li className="list-none pt-1 text-[11px] leading-snug text-lavender">{foot}</li>}
      </ol>
    </div>
  );
}
