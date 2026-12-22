"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** Com os nomes inteiros, a letra diminui até 0,78 do tamanho da classe (22 px no celular, 38 no computador); abaixo disso entram os nomes curtos */
export const TITLE_FULL_MIN = 0.78;
/**
 * O menor tamanho, em 2 linhas com os nomes curtos: 0,62 de 22 = ~14 px no celular (specs/tamanho/13, M6.1 e P6; scripts/check-scale-modes.mjs
 * estima que a pergunta mais longa cabe em 2 linhas a 375 px)
 */
export const TITLE_MIN = 0.62;

type Fit = { brief: boolean; two: boolean; scale: number; done: boolean };
const START: Fit = { brief: false, two: false, scale: 1, done: false };

/**
 * A pergunta da rodada (specs/tamanho/08, N2 e W5): mede a largura numa linha e diminui a letra na conta certa para caber. Ordem (spec 13,
 * M6.1): nomes inteiros de 1 a TITLE_FULL_MIN; nomes curtos de 1 a TITLE_FULL_MIN; se não couber, os nomes curtos em 2 linhas, com a letra
 * de no mínimo TITLE_MIN. Nunca "…".
 * `full` e `short`: antes, os nomes e depois, tudo em ink (sem destaque roxo: S1). Use `key` com o texto.
 */
export default function RoundTitle({ full, short }: { full: readonly string[]; short: readonly string[] }) {
  const box = useRef<HTMLHeadingElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const [fit, setFit] = useState<Fit>(START);

  // antes de pintar: mede a linha no tamanho cheio e acerta o tamanho (no máximo duas medidas: inteiros, depois curtos)
  useLayoutEffect(() => {
    if (fit.done) return;
    const ratio = (box.current!.clientWidth / text.current!.offsetWidth) * 0.99;
    if (ratio >= 1) setFit({ ...fit, scale: 1, done: true });
    else if (ratio >= TITLE_FULL_MIN) setFit({ ...fit, scale: ratio, done: true });
    else if (!fit.brief) setFit({ ...START, brief: true });
    // 2 linhas: metade da largura, com folga para a quebra cair entre palavras
    else setFit({ ...fit, two: true, scale: Math.min(1, Math.max(TITLE_MIN, ratio * 1.8)), done: true });
  }, [fit]);
  // a janela mudou de largura ou a fonte chegou: mede de novo (a do próprio bloco muda com a fonte e entraria em laço)
  useLayoutEffect(() => {
    let width = innerWidth;
    let on = true;
    const resized = () => {
      if (innerWidth === width) return;
      width = innerWidth;
      setFit(START);
    };
    addEventListener("resize", resized);
    if (document.fonts.status !== "loaded") document.fonts.ready.then(() => on && setFit(START));
    return () => {
      on = false;
      removeEventListener("resize", resized);
    };
  }, []);

  const [before, key, after] = fit.brief ? short : full;
  return (
    <h1 ref={box} className="mt-2 font-display text-[22px] font-extrabold tracking-tight text-ink lg:mt-3 lg:text-[38px] land:mt-1 land:text-lg">
      {/* numa linha só (W5) ou, se não couber, em 2 (M6.1); enquanto mede, no tamanho cheio, numa linha e invisível */}
      <span ref={text} className={`inline-block leading-[1.15] ${fit.two ? "whitespace-normal" : "whitespace-nowrap"} ${fit.done ? "" : "invisible"}`} style={{ fontSize: `${fit.scale}em` }}>
        {before}
        {key}
        {after}
      </span>
    </h1>
  );
}
