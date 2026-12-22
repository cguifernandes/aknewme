"use client";

import { useEffect, useId, useRef, useState } from "react";
import { dragX, fitScale, formatSize, sizeAt, spokenMeters } from "@/lib/scale";
import { clampCopies, copiesOf, dragCopies, MAX_COPIES, stackFit, stackResult, stackSlot, STACK_PRESETS, startCopies, type CopiesAnchor, type StackRound } from "@/lib/scaleModes";
import { pickText, stackLines, type ResultText } from "@/lib/scalePhrases";
import { copiesText, originOf, pillSize, SCALE_TEXT, stackedWord } from "@/lib/scaleTexts";
import Board, { At, Tag } from "./Board";
import { GRAB_PX, GROW_MS, LIVE_MS, STACK_MIN_W, TAG_ABOVE, useDrag, useLogAnim, useNarrow, usePlot } from "./boardKit";
import ControlBar, { BAR_LABEL, BAR_VALUE } from "./ControlBar";
import DragBox, { boxOf } from "./DragBox";
import LabelPill from "./LabelPill";
import ResultBar from "./ResultBar";
import Ruler from "./Ruler";
import type { ModeProps } from "./ScaleGame";
import ScaleStepper from "./ScaleStepper";
import Silhouette from "./Silhouette";

/**
 * Empilhar (specs/tamanho/08, G9): a pilha muda ao vivo, de 1 a 30, e o alvo tem sempre a altura dela; o tamanho real do alvo só
 * entra na revelação (step >= 2), com a régua e a linha no topo dele. Y1 a Y11 e Z6: a caixa tracejada arrasta a pilha na horizontal e a alça
 * do canto põe ou tira peças (`dragCopies`, de 1 a 30); fica onde foi deixada na revelação. Um componente por rodada.
 */
/** Largura da etiqueta "× 30" (14 px no computador, 11 no celular), para o limite do Y2; cálculo, sem medida no navegador */
const TAG_W = 60;
const TAG_W_PHONE = 46;

export default function StackGame({ round, first, step, reveal, recent, lastText, grabFocus, open, ready, onAnswer }: ModeProps<StackRound>) {
  const uid = useId();
  const { target, small } = round;
  const [plotRef, plot] = usePlot();
  const narrow = useNarrow();
  const [n, setN] = useState(() => startCopies());
  const field = useRef<HTMLDivElement>(null);
  const real = copiesOf(round);
  const locked = !!reveal;
  const revealing = step >= 2;
  const [text, setText] = useState<ResultText | null>(null);
  const move = (d: number) => open() && setN((c) => (locked ? c : clampCopies(c + d)));
  /** o x da pilha, em fração da área; null = o centro da metade direita (Y1) */
  const [spot, setSpot] = useState<number | null>(null);
  const from = useRef(0);
  const anchor = useRef<CopiesAnchor>({ n: 0, dy: 0 });
  const [moving, body] = useDrag(
    () => {
      from.current = x;
      return !locked && open();
    },
    (dx) => setSpot(dragX(from.current + dx, half, plot.w) / plot.w),
  );
  const [sizing, grab] = useDrag(
    () => {
      anchor.current = { n, dy: 0 };
      return !locked && open();
    },
    // Z6: para cima ou para a direita põe peças
    (dx, dy) => {
      const r = dragCopies(anchor.current, dy - dx);
      anchor.current = r.anchor;
      setN(r.n);
    },
  );

  useEffect(() => {
    if (grabFocus) field.current?.focus({ preventScroll: true });
  }, [grabFocus]);

  const one = sizeAt(small, small.meters);
  const actual = sizeAt(target, target.meters);
  const pile = { w: one.w, h: one.h * n };
  const slot = stackSlot(plot.w, plot.h);
  const to = revealing ? fitScale([actual, pile], slot) : stackFit(round, n, slot);
  // anda a altura da pilha na tela, não a escala: as peças trocam dentro dela, sem pular nem passar do topo
  const pileH = useLogAnim(to * pile.h, revealing ? GROW_MS : sizing ? 0 : LIVE_MS);
  const big = sizeAt(target, useLogAnim(revealing ? target.meters : n * small.meters, revealing ? GROW_MS : 0));
  const px = Math.min(pileH / pile.h, fitScale([big, pile], slot));
  const [left, right] = plot.centers;
  // M9 (specs/tamanho/13): no celular a pilha tem pelo menos 28 px de largura; a altura segue a escala de verdade
  const pileW = Math.max(one.w * px, narrow ? STACK_MIN_W : 0);
  const top = big.h * px;
  const above = pile.h * px + TAG_ABOVE;
  // Y2 e Z6: o centro fica entre m e a largura − m; m = metade da caixa mais a metade da alça do canto, ou metade da etiqueta
  const half = Math.max(boxOf(pileW, 0).w / 2 + GRAB_PX / 2, (plot.wide ? TAG_W : TAG_W_PHONE) / 2);
  const x = dragX(spot === null ? right : spot * plot.w, half, plot.w);
  // a linha do topo do alvo vai da referência até depois da pilha, para o lado em que ela está (Y5)
  const reach = Math.max(Math.abs(x - left) * 0.4, pileW / 2 + 8);
  const line = x >= left ? { left, right: Math.max(0, plot.w - x - reach) } : { left: Math.max(0, x - reach), right: plot.w - left };
  // a etiqueta não cobre a linha do topo do alvo: se no fim fosse cair nela, vai para cima dela
  const clash = revealing && pile.h * to + TAG_ABOVE < actual.h * to + 6 && pile.h * to + TAG_ABOVE + 30 > actual.h * to;
  const tagAt = clash ? Math.max(above, top + 6) : above;

  function confirm() {
    if (locked || !ready()) return;
    const r = stackResult(n, real);
    const t = (lastText.current = pickText(stackLines(round, n), lastText.current));
    setText(t);
    onAnswer(r, SCALE_TEXT.srGuess(copiesText(n, small)));
  }
  function key(e: React.KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const jump = e.shiftKey ? 5 : 1;
    const d = { ArrowRight: jump, ArrowUp: jump, ArrowLeft: -jump, ArrowDown: -jump, "+": 1, "=": 1, "-": -1, "−": -1, PageUp: 5, PageDown: -5, Home: -MAX_COPIES, End: MAX_COPIES }[e.key];
    if (!d) return;
    e.preventDefault();
    move(d);
  }

  /** Os atalhos 5, 10, 15 e 20: 44 × 44 px no celular; 36 px com 44 de toque (`after:`) no computador */
  const presets = (box: string) => (
    <div className={box}>
      {STACK_PRESETS.map((k) => (
        <button
          key={k}
          type="button"
          onClick={() => open() && setN(k)}
          disabled={locked}
          aria-label={copiesText(k, small)}
          aria-pressed={n === k}
          className="relative size-11 shrink-0 touch-manipulation rounded-full border-2 border-track bg-paper text-[13px] font-bold text-ink transition-colors not-disabled:hover:border-grape focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grape aria-pressed:border-grape lg:size-9 lg:after:absolute lg:after:-inset-1"
        >
          {k}
        </button>
      ))}
    </div>
  );

  return (
    <Board
      plotRef={plotRef}
      slide={!first}
      sources={reveal && [target, small]}
      recent={recent}
      result={step >= 3 ? (reveal?.last ?? null) : null}
      over={reveal?.lives === 0}
      label={
        step >= 3
          ? `${target.name}, ${originOf(target)}: ${spokenMeters(target.meters, true)}. ${copiesText(n, small)}, ${originOf(small)}: ${spokenMeters(small.meters, true)} cada. Número certo: ${real}.`
          : `${target.name} e ${copiesText(n, small)}, desenhados com a mesma altura. O tamanho real aparece depois de confirmar.`
      }
      pills={
        <>
          <LabelPill item={target} plot={plot} side={0} value={step >= 3 ? formatSize(target.meters) : "?"} origin={step >= 3} />
          {/* a referência de tamanho conhecido (pessoa, ônibus urbano) mostra o tamanho já no palpite; desde a spec 14 (A) ele não está mais no nome */}
          <LabelPill item={small} plot={plot} side={1} x={x} prefix={`${n} × `} value={step >= 3 || small.role === "reference" ? `${pillSize(small)} cada` : "?"} origin={step >= 3} />
        </>
      }
      bar={
        step >= 3 && reveal && text ? (
          <ResultBar text={text} {...reveal} />
        ) : (
          <ControlBar
            head={
              <div
                ref={field}
                role="spinbutton"
                tabIndex={locked ? -1 : 0}
                aria-label={SCALE_TEXT.copiesLabel}
                aria-valuemin={1}
                aria-valuemax={MAX_COPIES}
                aria-valuenow={n}
                aria-valuetext={copiesText(n, small)}
                aria-describedby={`${uid}-hint`}
                aria-disabled={locked}
                onKeyDown={key}
                className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-grape lg:max-w-[330px]"
              >
                {/* genérico e curto, sem o nome do item: a pergunta inteira já está no título (P6) */}
                <span className={`${BAR_LABEL} max-lg:hidden`}>{SCALE_TEXT.stackLabel}</span>
                <span className={BAR_VALUE}>{n}</span>
              </div>
            }
            label={SCALE_TEXT.stackLabel}
            confirm={SCALE_TEXT.confirm}
            onConfirm={confirm}
            disabled={locked}
            // M-C3 (reteste da spec 13): no celular, os atalhos vão para a linha do valor em 44 × 44 px de verdade, e − e + descem para
            // a linha do "Confirmar". Cabem a 360 px e na coluna de 280 px do deitado
            extra={presets("flex gap-1")}
          >
            <div className="flex items-center gap-1.5 lg:gap-2">
              <ScaleStepper dir={-1} onStep={move} disabled={locked} label={SCALE_TEXT.copiesLess} />
              <ScaleStepper dir={1} onStep={move} disabled={locked} label={SCALE_TEXT.copiesMore} />
              {presets("flex gap-2 ml-3 max-lg:hidden")}
              <p id={`${uid}-hint`} className="sr-only">
                {SCALE_TEXT.copiesHint}
              </p>
            </div>
          </ControlBar>
        )
      }
    >
      {plot.w > 0 && (
        <>
          {revealing && <Ruler plot={plot} px={px} to={to} tallest={Math.max(actual.h, pile.h)} />}
          <div className={`absolute inset-0 ${first ? "" : "animate-slide-in"}`}>
            <At x={left}>
              <Silhouette item={target} width={big.w * px} height={top} look={revealing ? "solid" : "dashed"} className="text-grape" />
            </At>
            <At x={x}>
              <Silhouette item={small} width={pileW} height={one.h * px} look="unit" copies={n} className="text-lime" />
            </At>
            {step >= 3 && <div aria-hidden="true" className="absolute border-t-2 border-dashed border-ink" style={{ ...line, bottom: top }} />}
            <Tag x={x} height={plot.h} bottom={tagAt}>
              <span className="text-lime">{revealing ? `${n} ${stackedWord(small, n)}` : `× ${n}`}</span>
            </Tag>
            {!locked && <DragBox x={x} width={pileW} height={pile.h * px} moving={moving} sizing={sizing} body={body} grab={grab} />}
          </div>
        </>
      )}
    </Board>
  );
}
