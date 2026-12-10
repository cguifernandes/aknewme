"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** Com os nomes inteiros, a letra diminui até 0,78 do tamanho da classe (22 px no celular, 38 no computador); abaixo disso entram os nomes curtos */
export const TITLE_FULL_MIN = 0.78;
/** O menor tamanho, com os nomes curtos: 0,45 de 22 = 10 px no celular (scripts/check-scale-modes.mjs estima que a pergunta mais longa cabe a 375 px) */
export const TITLE_MIN = 0.45;

type Fit = { brief: boolean; scale: number; done: boolean };
const START: Fit = { brief: false, scale: 1, done: false };

/**
 * A pergunta da rodada (specs/tamanho/08, N2 e W5), inteira e numa linha só, nunca quebra: mede a largura numa linha e diminui a letra
 * na conta certa para caber; se com os nomes inteiros ficaria menor que TITLE_FULL_MIN, usa os nomes curtos (e diminui o que faltar).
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
    else if (!fit.brief && ratio < TITLE_FULL_MIN) setFit({ brief: true, scale: 1, done: false });
    else setFit({ ...fit, scale: Math.max(TITLE_MIN, ratio), done: true });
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
    <h1 ref={box} className="mt-2 font-display text-[22px] font-extrabold tracking-tight text-ink lg:mt-3 lg:text-[38px]">
      {/* numa linha só (W5); enquanto mede, no tamanho cheio e invisível */}
      <span ref={text} className={`inline-block leading-[1.15] whitespace-nowrap ${fit.done ? "" : "invisible"}`} style={{ fontSize: `${fit.scale}em` }}>
        {before}
        {key}
        {after}
      </span>
    </h1>
  );
}
