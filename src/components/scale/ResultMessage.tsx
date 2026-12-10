"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { verdictOf, type RoundResult, type Verdict } from "@/lib/scale";
import { SEAL_MS, sealTop, type Box } from "@/lib/scaleModes";
import { sealOf } from "@/lib/scaleTexts";

/** Acerto lime, quase sun, erro blush, sempre com texto ink (G8: área cheia de erro é blush, nunca danger) */
const TONE: Record<Verdict, string> = {
  hit: "bg-lime",
  near: "bg-sun",
  miss: "bg-blush",
};

/**
 * Selo do meio do quadro no passo 3 (specs/tamanho/08, P2, P3 e UI do resultado, seção 3): "+N pontos" ou "−1 vida" ("Perdeu" na última vida, Z7), no centro
 * horizontal e a 45% da altura da área das silhuetas, por 1,8 s e mais 0,3 s saindo. Se ali houver etiqueta, nome ou ficha
 * (`data-seal-avoid`), sobe ou desce para o lugar livre mais perto (Q2), medido enquanto as silhuetas terminam de crescer. Não pega clique. O leitor de tela ouve a
 * frase do aviso da página (resultSaid), por isso o selo é aria-hidden. Com movimento reduzido, aparece parado.
 */
export default function ResultMessage({ result, over }: { result: RoundResult; over: boolean }) {
  const [on, setOn] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState<number | null>(null);
  // as etiquetas ainda andam até ~0,3 s depois do selo (as silhuetas crescem até 1,4 s): mede a cada quadro até lá
  useLayoutEffect(() => {
    const place = () => {
      const el = box.current;
      const plot = el?.parentElement;
      const seal = el?.firstElementChild as HTMLElement | null;
      if (!el || !plot || !seal) return;
      const p = plot.getBoundingClientRect();
      const boxes: Box[] = [...plot.querySelectorAll("[data-seal-avoid]")].map((n) => {
        const r = n.getBoundingClientRect();
        return { top: r.top - p.top, bottom: r.bottom - p.top, left: r.left - p.left, right: r.right - p.left };
      });
      setTop(sealTop({ w: p.width, h: p.height }, { w: seal.offsetWidth, h: seal.offsetHeight }, boxes));
    };
    place();
    const until = performance.now() + 450;
    let id = 0;
    const tick = () => {
      place();
      if (performance.now() < until) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => {
    const t = setTimeout(() => setOn(false), SEAL_MS);
    return () => clearTimeout(t);
  }, []);
  const text = sealOf(result, over);
  if (!text || !on) return null;
  return (
    <div
      ref={box}
      aria-hidden="true"
      className={`pointer-events-none absolute left-1/2 z-30 -translate-x-1/2 ${top === null ? "invisible" : ""}`}
      style={{ top: top ?? 0 }}
    >
      <span
        className={`flex h-13 animate-seal items-center rounded-full px-5 font-display text-[28px] leading-none font-extrabold whitespace-nowrap text-ink tabular-nums shadow-pop-lg motion-reduce:animate-none lg:h-16 lg:px-7 lg:text-[40px] ${TONE[verdictOf(result)]}`}
      >
        {text}
      </span>
    </div>
  );
}
