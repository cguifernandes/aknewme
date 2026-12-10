"use client";

import { useEffect, useRef, useState } from "react";
import { fitScale, sizeAt, type ScaleItem, type Size } from "@/lib/scale";
import { biggerOf, compareResult, type CompareRound } from "@/lib/scaleModes";
import { compareLines, pickText, type ResultText } from "@/lib/scalePhrases";
import { MODE_TITLE, plainName, SCALE_TEXT } from "@/lib/scaleTexts";
import Board from "./Board";
import { usePlot, type Plot } from "./boardKit";
import ResultBar from "./ResultBar";
import type { ModeProps } from "./ScaleGame";
import ScaleCard from "./ScaleCard";

/** A vaga de cada silhueta: a área de cima do card, com 8 px de folga em volta; a silhueta fica no centro dela (AA13) */
const slotOf = (area: Plot): Size => ({ w: Math.max(0, area.w - 16), h: Math.max(0, area.h - 16) });
/**
 * AA5 e AA10: o teto da silhueta dentro do card, antes e depois da resposta: a maior vai até 80% da altura e 90% da largura da vaga.
 * Antes (AB8), cada uma no próprio card, até o teto que bater primeiro; depois, a escala real, a maior no teto e a outra junto.
 */
export const SILHOUETTE_MAX = { w: 0.9, h: 0.8 };
/**
 * AA7: os dois cards sempre com a mesma largura, metade cada do que sobra depois do vão do "ou" (64 px no celular, 88 no computador).
 * Colunas em porcentagem fixa, não `fr`: nada dentro do card (silhueta, nome) mexe na largura dele. AA14: no computador, a margem dos
 * lados é 8 px (era 24): cada card 16 px mais largo.
 */
/**
 * AB9 (volta o AA18, por cima do AB1): no computador, folga igual em cima e embaixo dos cards. Embaixo ficam 8 px mais a barra
 * reservada (78 px + 13 de margem, `barBoxOf`): 99 px; em cima, os mesmos 99. Os cards ficam com o resto, o mais altos possível.
 * No celular a barra tem 124 px e a mesma conta deixaria os cards baixos demais: lá ficam 12 px em cima e embaixo.
 * AB6: padding dos lados 8 px maior no celular (12 → 20) e 16 px maior no computador (8 → 24), ainda 50/50.
 */
export const CARD_PAD = "px-5 py-3 lg:px-6 lg:pt-[99px] lg:pb-2";
export const CARD_COLUMNS = "grid-cols-[calc(50%-32px)_64px_calc(50%-32px)] lg:grid-cols-[calc(50%-44px)_88px_calc(50%-44px)]";

/**
 * Qual é maior? em cards (specs/tamanho/09 e 08, AA2, AA3, AA7 a AA21 e AB1 a AB6): dois cards lado a lado, cada um com a silhueta, o nome e a obra (visível
 * antes, P1); o card inteiro é o botão que escolhe. O "OU" entre eles pulsa (o sonar do site; parado com movimento reduzido). Sem régua,
 * faixa, pílulas e fichas (P5). Antes da resposta, as duas silhuetas com a mesma altura (I9); a resposta leva as duas à escala real e
 * mostra o tamanho em cada card. A barra de baixo fica reservada e vazia até o resultado (P8). Teclado: ← e → (ou 1 e 2) vão aos cards,
 * Enter ou Espaço escolhe.
 */
export default function CompareGame({ round, first, step, reveal, recent, lastText, grabFocus, ready, onAnswer }: ModeProps<CompareRound>) {
  const { pair } = round;
  const board = useRef<HTMLDivElement>(null);
  const [areaRef, area] = usePlot(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const [text, setText] = useState<ResultText | null>(null);
  const left = useRef<HTMLButtonElement>(null);
  const right = useRef<HTMLButtonElement>(null);
  const big = biggerOf(pair);
  const sizes = pair.map((i) => sizeAt(i, i.meters));
  const slot = slotOf(area);
  const cap = { w: slot.w * SILHOUETTE_MAX.w, h: slot.h * SILHOUETTE_MAX.h };
  const to = fitScale(sizes, cap);
  // AB8: antes da resposta, cada silhueta cabe no próprio card (como `contain`), sem depender do outro lado
  const before = sizes.map((x) => fitScale([x], cap));

  // rodada nova: o "Próxima" sumiu, o foco volta para a escolha
  useEffect(() => {
    if (grabFocus) left.current?.focus({ preventScroll: true });
  }, [grabFocus]);
  // em qualquer ponto da página, menos no seletor de modo (lá as setas trocam o modo)
  useEffect(() => {
    if (step > 0) return;
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as Element | null)?.closest?.('[role="radiogroup"], [role="dialog"], [role="menu"], input, textarea')) return;
      const btn = e.key === "ArrowLeft" || e.key === "1" ? left : e.key === "ArrowRight" || e.key === "2" ? right : null;
      if (!btn) return;
      e.preventDefault();
      btn.current?.focus({ preventScroll: true });
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [step]);

  function choose(i: ScaleItem) {
    if (reveal || !ready()) return;
    setChosen(i.id);
    const r = compareResult(pair, i.id);
    const t = (lastText.current = pickText(compareLines(pair, r.hit), lastText.current));
    setText(t);
    onAnswer(r, `${SCALE_TEXT.chosen}: ${plainName(i.name)}.`);
  }

  return (
    <Board
      plotRef={board}
      slide={!first}
      strip={false}
      floor={false}
      // o que o leitor de tela ouve está nos cards (nome, obra e, depois, o tamanho)
      label=""
      recent={recent}
      sources={reveal && pair}
      result={step >= 3 ? (reveal?.last ?? null) : null}
      over={reveal?.lives === 0}
      bar={step >= 3 && reveal && text ? <ResultBar text={text} {...reveal} /> : null}
    >
      <div
        role="group"
        aria-label={MODE_TITLE.maior}
        className={`absolute inset-0 grid ${CARD_COLUMNS} grid-rows-[minmax(0,1fr)] ${CARD_PAD} ${first ? "" : "animate-slide-in"}`}
      >
        {pair.map((i, k) => (
          <div key={k} className={`row-start-1 flex h-full min-h-0 w-full min-w-0 ${k ? "col-start-3" : "col-start-1"}`}>
            <ScaleCard
              item={i}
              before={before[k]}
              to={to}
              step={step}
              bigger={i === big}
              chosen={chosen === i.id}
              onChoose={() => choose(i)}
              buttonRef={k ? right : left}
              areaRef={k ? undefined : areaRef}
            />
          </div>
        ))}
        {/* o "OU" no meio do vão, centrado na altura dos cards (AA8), com o anel do sonar (AA3); no resultado, o selo do meio entra no lugar */}
        {step < 3 && (
          <div aria-hidden="true" className="col-start-2 row-start-1 flex items-center justify-center">
            <span className="relative grid size-10 place-items-center lg:size-14">
              <span className="absolute inset-0 animate-sonar rounded-full bg-ink" />
              <span className="relative grid size-full place-items-center rounded-full bg-ink font-display text-sm font-extrabold text-lime lg:text-lg">{SCALE_TEXT.or}</span>
            </span>
          </div>
        )}
      </div>
    </Board>
  );
}
