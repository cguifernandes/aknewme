"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cravarResult, dragGuess, dragX, fitScale, formatSize, isWide, metersOf, sizeAt, spokenMeters, startSlider, stepGuess, type ScaleItem } from "@/lib/scale";
import type { CravarRound } from "@/lib/scaleModes";
import { cravarLines, pickText, type ResultText } from "@/lib/scalePhrases";
import { measureSpoken, originOf, pillSize, SCALE_TEXT, withoutSize } from "@/lib/scaleTexts";
import Board, { At, WidthMark } from "./Board";
import { CAMERA_MS, CRAVAR_PHONE_ROOM, GRAB_PX, GROW_MS, LIVE_MS, MARK_ABOVE, MIN_PX, PHONE_FLOOR_PX, useDrag, useLogAnim, usePlot } from "./boardKit";
import ControlBar, { BAR_VALUE } from "./ControlBar";
import DragBox, { boxOf } from "./DragBox";
import GuessSpin from "./GuessSpin";
import LabelPill from "./LabelPill";
import ResultBar from "./ResultBar";
import Ruler from "./Ruler";
import type { ModeProps } from "./ScaleGame";
import ScaleStepper from "./ScaleStepper";
import Silhouette from "./Silhouette";

/**
 * Cravar (specs/tamanho/08, N7): a referência em tamanho real e o alvo no tamanho do palpite, ao vivo, na mesma escala. Faixa grape (S3),
 * só com a régua (W4): antes da revelação só as marcas, sem números (S4); os números entram na revelação. O
 * tamanho da referência não aparece nem é lido até a revelação (G2). A escala
 * sai só da referência, do palpite e da proporção dos desenhos: o tamanho real do alvo só entra na revelação (step >= 2).
 * O palpite muda com − e + (10%, segurar acelera) e as setas, sem teto e no mínimo 1 cm (X2); sem número na barra (Z5). O desenho
 * acompanha qualquer valor: a escala do quadro se ajusta ao maior. Y1 a Y11 e Z6: a caixa tracejada arrasta o palpite na horizontal
 * e a alça do canto muda o tamanho (`dragGuess`); fica onde foi deixado na revelação, e o alvo real aparece ali. Sem a frase do meio
 * no resultado (Z8). Um componente por rodada (a `key` troca).
 */
export default function CravarGame({ round, first, step, reveal, recent, onAnswer, lastText, grabFocus, open, ready }: ModeProps<CravarRound>) {
  const { target, reference } = round;
  const uid = useId();
  const [plotRef, plot] = usePlot();
  // entre 1/3 e 3× da referência, sem relação com a resposta; daí em diante, em metros, sem teto (X2)
  const [guess, setGuess] = useState(() => metersOf(startSlider(), reference));
  const [text, setText] = useState<ResultText | null>(null);
  const spin = useRef<HTMLDivElement>(null);
  const revealing = step >= 2;
  const locked = !!reveal;
  const move = (dir: 1 | -1, n = 1) => !locked && open() && setGuess((m) => stepGuess(m, dir, n));
  /** o x do palpite, em fração da área; null = o centro da metade direita (Y1) */
  const [spot, setSpot] = useState<number | null>(null);
  const from = useRef({ x: 0, m: 0 });
  const [moving, body] = useDrag(
    () => {
      from.current.x = x;
      return !locked && open();
    },
    (dx) => setSpot(dragX(from.current.x + dx, half, plot.w) / plot.w),
  );
  const [sizing, grab] = useDrag(
    () => {
      from.current.m = guess;
      return !locked && open();
    },
    // Z6: para cima ou para a direita aumenta
    (dx, dy) => setGuess(dragGuess(from.current.m, dy - dx)),
  );

  // rodada nova: o "Próxima" sumiu, o foco volta para o controle
  useEffect(() => {
    if (grabFocus) spin.current?.focus({ preventScroll: true });
  }, [grabFocus]);

  // Y8: no celular, a vaga deixa 80 px em cima para a etiqueta e a alça
  const slot = plot.wide ? plot.slot : { ...plot.slot, h: Math.max(0, plot.h - CRAVAR_PHONE_ROOM) };
  const base = [sizeAt(reference, reference.meters)];
  if (revealing) base.push(sizeAt(target, guess));
  const to = fitScale([...base, sizeAt(target, revealing ? target.meters : guess)], slot);
  const camera = useLogAnim(to, revealing ? GROW_MS : CAMERA_MS);
  const meters = useLogAnim(revealing ? target.meters : guess, revealing ? GROW_MS : sizing ? 0 : LIVE_MS);
  // o alvo anda mais rápido que a câmera: se fosse passar do limite, a escala cede na hora
  const shown = [...base, sizeAt(target, meters)];
  const px = Math.min(camera, fitScale(shown, slot));

  // M1.3 (specs/tamanho/13): no celular, na revelação, nada fica com menos de 24 px de altura (nem no lado da medida, que nos itens
  // deitados é a largura); o que passou disso diz "Não à escala". M-C8 (reteste): o piso vale na altura também. Os deitados (a
  // Baleia-azul, 31 × 3 m) crescem por igual até a metade do quadro e, se ainda ficarem baixos, só a altura vai a 24 px
  const floor = revealing && !plot.wide ? PHONE_FLOOR_PX : 0;
  const draw = (i: ScaleItem, m: number) => {
    const s = sizeAt(i, m);
    const fair = Math.max(px, MIN_PX / m);
    if (!floor || !s.h) return { width: s.w * fair, height: s.h * fair, off: false };
    const room = Math.max(fair, (plot.w / 2 - 8) / s.w);
    const k = Math.max(fair, Math.min(floor / s.h, room));
    const height = Math.max(s.h * k, floor);
    return { width: s.w * k, height, off: height > s.h * fair * 1.001 };
  };
  const { off: refOff, ...ref } = draw(reference, reference.meters);
  const { off: nowOff, ...now } = draw(target, meters);
  const { off: guessOff, ...guessed } = revealing ? draw(target, guess) : { ...now, off: false };
  const [left, right] = plot.centers;
  // Y2 e Z6: o centro fica entre m e a largura − m; m = metade da caixa (ou do alvo real, na revelação) mais a metade da alça do canto
  const half = boxOf(Math.max(now.width, guessed.width), 0).w / 2 + GRAB_PX / 2;
  const x = dragX(spot === null ? right : spot * plot.w, half, plot.w);

  function confirm() {
    if (locked || !ready()) return;
    const t = (lastText.current = pickText(cravarLines(target, guess), lastText.current));
    setText(t);
    onAnswer(cravarResult(guess, target.meters), SCALE_TEXT.srGuess(spokenMeters(guess)));
  }

  return (
    <Board
      plotRef={plotRef}
      slide={!first}
      recent={recent}
      sources={reveal && [target, reference]}
      result={step >= 3 ? (reveal?.last ?? null) : null}
      over={reveal?.lives === 0}
      label={
        step >= 3
          ? SCALE_TEXT.boardLabel(
              `${reference.name}, ${originOf(reference)}, ${measureSpoken(reference)}: ${spokenMeters(reference.meters, true)}`,
              `${target.name}, ${originOf(target)}, ${measureSpoken(target)}: ${spokenMeters(target.meters, true)}`,
              spokenMeters(guess),
            )
          : SCALE_TEXT.boardLabel(
              `${withoutSize(reference.name)}, ${measureSpoken(reference)}`,
              `${target.name}, ${measureSpoken(target)}`,
              spokenMeters(guess),
            )
      }
      pills={
        <>
          <LabelPill item={reference} plot={plot} side={0} value={step >= 3 ? pillSize(reference) : "?"} origin={step >= 3} offScale={refOff} />
          <LabelPill item={target} plot={plot} side={1} x={x} value={step >= 3 ? formatSize(target.meters) : "?"} origin={step >= 3} offScale={nowOff || guessOff} />
        </>
      }
      bar={
        step >= 3 && reveal && text ? (
          <ResultBar text={text} {...reveal} phrase={false} />
        ) : (
          // Z5: no computador, sem número e sem "Seu palpite" na barra; − e + dentro do controle (o leitor de tela ouve os metros)
          // M10 (spec 13): no celular, 3 linhas: "Seu palpite", o valor em 24 px com − e +, "Confirmar" na largura toda
          <ControlBar
            label={SCALE_TEXT.guessLabel}
            head={
              <div className="flex items-center gap-3">
              <span aria-hidden="true" className={`${BAR_VALUE} lg:hidden`}>{formatSize(guess)}</span>
              <GuessSpin meters={guess} onStep={move} disabled={locked} describedBy={`${uid}-hint`} focusRef={spin}>
                <ScaleStepper quiet hold dir={-1} onStep={move} disabled={locked} />
                <ScaleStepper quiet hold dir={1} onStep={move} disabled={locked} />
                <p id={`${uid}-hint`} className="sr-only">
                  {SCALE_TEXT.hintSr}
                </p>
              </GuessSpin>
              </div>
            }
            confirm={SCALE_TEXT.confirm}
            onConfirm={confirm}
            disabled={locked}
          />
        )
      }
    >
      {plot.w > 0 && (
        <>
          <Ruler plot={plot} px={px} to={to} tallest={Math.max(...shown.map((s) => s.h))} numbers={revealing} />
          <div className={`absolute inset-0 ${first ? "" : "animate-slide-in"}`}>
            <At x={left}>
              <Silhouette item={reference} {...ref} className="text-grape" />
            </At>
            {isWide(reference) && <WidthMark x={left} bottom={ref.height} width={ref.width} />}
            <At x={x}>
              <Silhouette item={target} {...now} look={revealing ? "solid" : "dashed"} className="text-lime" />
            </At>
            {isWide(target) && <WidthMark x={x} bottom={now.height + MARK_ABOVE} width={now.width} />}
            {revealing && (
              <At x={x}>
                <Silhouette item={target} {...guessed} look="outline" className={step >= 3 && reveal?.last.lostLife ? "text-danger" : "text-grape"} />
              </At>
            )}
            {/* Z6: a caixa de arrastar, com a alça de tamanho no canto; Z5: sem a etiqueta "Seu palpite" em cima */}
            {!locked && <DragBox x={x} width={now.width} height={now.height} moving={moving} sizing={sizing} body={body} grab={grab} />}
          </div>
        </>
      )}
    </Board>
  );
}
