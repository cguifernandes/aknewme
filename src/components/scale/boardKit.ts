"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Size } from "@/lib/scale";

// Medidas e movimento do quadro de /scale, comuns aos 3 modos (specs/tamanho/08).

/** A escala se afasta ou se aproxima em 0,4 s; na revelação, anda junto com o alvo, em 1,2 s */
export const CAMERA_MS = 400;
export const GROW_MS = 1200;
/** O palpite chega ao tamanho novo: quase na hora no arrasto, e na pilha do Empilhar */
export const LIVE_MS = 150;
/** Abaixo disso a silhueta vira um traço */
export const MIN_PX = 6;
/** No celular, na revelação do Cravar, a silhueta menor fica com pelo menos isto e ganha o aviso "Não à escala" (specs/tamanho/13, M1.3) */
export const PHONE_FLOOR_PX = 24;
/** Abaixo disto a silhueta não tem tracejado nem linhas internas, só o contorno de fora (M2 e M8) */
export const SMALL_PX = 120;
/** Qual é maior?, no celular: a perdedora escolhida (o erro) nunca fica com menos que isto de altura (M3.2 e P3) */
export const LOSER_FLOOR_PX = 72;
/** Empilhar, no celular: a largura mínima do desenho da pilha (M9) */
export const STACK_MIN_W = 28;

/** A alça de tamanho (08, Z6): círculo de 24 px no canto de cima à direita da caixa, área de toque de 44 px */
export const GRAB_PX = 24;
export const HIT_PX = 44;
/** A caixa tracejada de arrastar (Z6): 6 px de folga em volta do desenho (em cima e dos lados; embaixo é o chão) */
export const BOX_PAD = 6;
/** Etiqueta "× n" do Empilhar acima do topo da pilha (Y8): 20 px, acima da alça (que vai até 18 px) */
export const TAG_ABOVE = 20;
/** A cota de largura (`WidthMark`, que soma 4) fica 22 px acima do topo, acima da alça */
export const MARK_ABOVE = 18;
/** Cravar no celular (Y8): a vaga do palpite deixa 80 px em cima, para a etiqueta e a alça */
export const CRAVAR_PHONE_ROOM = 80;

/**
 * Arrasto com o mouse ou o dedo (08, Y2 a Y4): prende o ponteiro e chama `move` com o `dx`/`dy` desde o começo, em px. `begin` diz se
 * pode começar (rodada aberta, sem travar). O `pointerdown` e o `mousedown` não mudam o foco (Y9): o controle de baixo continua com ele.
 */
export function useDrag(begin: () => boolean, move: (dx: number, dy: number) => void) {
  const [active, setActive] = useState(false);
  const from = useRef<{ x: number; y: number; id: number } | null>(null);
  const end = (e: React.PointerEvent) => {
    if (from.current?.id !== e.pointerId) return;
    from.current = null;
    setActive(false);
  };
  const bind = {
    onMouseDown: (e: React.MouseEvent) => e.preventDefault(),
    onPointerDown(e: React.PointerEvent<HTMLElement>) {
      e.preventDefault();
      // a alça fica dentro da caixa (Z6): o arrasto dela não começa também o da caixa
      e.stopPropagation();
      if (from.current || (e.pointerType === "mouse" && e.button !== 0) || !begin()) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      from.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
      setActive(true);
    },
    onPointerMove(e: React.PointerEvent) {
      const f = from.current;
      if (f?.id === e.pointerId) move(e.clientX - f.x, e.clientY - f.y);
    },
    onPointerUp: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
  };
  return [active, bind] as const;
}
export type DragBind = ReturnType<typeof useDrag>[1];

/** `step` da revelação: 0 = palpite; 1 = travado; 2 = as silhuetas vão ao real; 3 = a barra vira o resultado */
export type RevealStep = 0 | 1 | 2 | 3;

/**
 * Vai até `target` em `ms`, em escala log: na revelação o alvo e a régua andam juntos e o produto dos dois (o tamanho na
 * tela) não passa do quadro no meio do caminho. ms = 0, primeira medida ou movimento reduzido: direto.
 */
export function useLogAnim(target: number, ms: number) {
  const cur = useRef(target);
  const [v, setV] = useState(target);
  useLayoutEffect(() => {
    const from = cur.current;
    const set = (x: number) => {
      cur.current = x;
      setV(x);
    };
    if (!ms || from <= 0 || target <= 0 || from === target || matchMedia("(prefers-reduced-motion: reduce)").matches) return set(target);
    const t0 = performance.now();
    let id = requestAnimationFrame(function tick(t) {
      const p = Math.min(1, Math.max(0, (t - t0) / ms));
      set(p === 1 ? target : from * (target / from) ** (1 - (1 - p) ** 3));
      if (p < 1) id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [target, ms]);
  return ms ? v : target;
}

const watchOf = (query: string) => (cb: () => void) => {
  const q = matchMedia(query);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};
const NARROW = "(max-width: 1023.98px)";
const watchNarrow = watchOf(NARROW);
/** Abaixo de `lg` (o celular e o deitado): os pisos de tamanho da specs/tamanho/13 valem só aqui. No servidor, false */
export const useNarrow = () => useSyncExternalStore(watchNarrow, () => matchMedia(NARROW).matches, () => false);
/** O celular deitado (specs/tamanho/13, M4): a mesma conta da variante `land` do globals.css */
const LAND = "(orientation: landscape) and (max-height: 500px)";
const watchLand = watchOf(LAND);
export const useLand = () => useSyncExternalStore(watchLand, () => matchMedia(LAND).matches, () => false);
/** No deitado, a barra do quadro vai para a coluna da direita (M4), neste lugar do ScaleGame */
export const SIDE_PANEL_ID = "scale-side-panel";

export type Plot = {
  /** a área acima do chão, à direita da faixa da régua (se houver) */
  w: number;
  h: number;
  /** quadro de computador ou de celular */
  wide: boolean;
  /** centro de cada silhueta, em px: com a faixa, o meio de cada botão do Qual é maior? (I3); sem ela, 26% e 74% */
  centers: [number, number];
  /** o maior tamanho de uma silhueta: 272 px de 428 no computador; no celular sobra o lugar da etiqueta em cima */
  slot: Size;
};

/** Mede a área das silhuetas (`strip` = o quadro tem a faixa da régua). Tudo nela é absoluto: o desenho nunca muda a altura do quadro */
export function usePlot(strip = true) {
  const ref = useRef<HTMLDivElement>(null);
  const [{ w, h }, setSize] = useState<Size>({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current!;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const wide = w >= 700;
  // os botões: metade da área, com 24 px de margem e 12 de vão no computador, 8 e 8 no celular
  const inset = wide ? 9 : 2;
  const plot: Plot = {
    w,
    h,
    wide,
    centers: strip ? [w / 4 + inset, (w * 3) / 4 - inset] : [w * 0.26, w * 0.74],
    slot: { w: w * (wide ? 0.38 : 0.46), h: wide ? h * 0.64 : Math.max(0, h - 44) },
  };
  return [ref, plot] as const;
}
