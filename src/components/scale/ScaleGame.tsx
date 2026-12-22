"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LIME_DARKEN } from "@/components/buttons";
import Confetti from "@/components/Confetti";
import Loading from "@/components/Loading";
import SiteHeader from "@/components/SiteHeader";
import { Alert } from "@/components/account/ui";
import { SCALE_ITEMS, SCALE_STACK_TARGETS, SCALE_TARGETS } from "@/data/tamanho";
import { addRecent, finishGame, keepBest, LIVES, loadRecent, loadScale, RECENT_TILES, recordOf, streakOf, verdictOf, type Recent, type RoundResult, type ScaleSave } from "@/lib/scale";
import { canAnswer, confettiFor, deal, dealFocus, isOpen, itemsOf, NEW_FIGURES, newMemory, REVEAL_STEPS, scaleQuery, testingNewIn, type Memory, type Mode, type Round } from "@/lib/scaleModes";
import type { ResultText } from "@/lib/scalePhrases";
import { measureSpoken, MODE_NAME, MODE_TITLE, questionOf, resultSaid, SCALE_TEXT, withoutSize } from "@/lib/scaleTexts";
import { loadVector } from "@/lib/silhouette";
import type { RevealStep } from "./boardKit";
import { LOADING_BOX, SOURCES_BOX } from "./Board";
import RecordLine from "./RecordLine";
import CompareGame from "./CompareGame";
import CravarGame from "./CravarGame";
import ModeSwitch from "./ModeSwitch";
import type { RevealState } from "./ResultBar";
import RoundTitle from "./RoundTitle";
import ScaleEnd from "./ScaleEnd";
import ScaleHud from "./ScaleHud";
import { SIDE_PANEL_ID } from "./boardKit";
import StackGame from "./StackGame";

// Modo Tamanho (/scale), protótipo local: specs/tamanho/07 e 08. Infinito, 3 vidas, com 3 modos (?mode=guess, compare ou
// stack, AD), cada um com o seu recorde. Aqui ficam a partida (sorteio, vidas, placar, tempos da revelação e fim) e o seletor; o
// palpite e o desenho de cada modo estão em CravarGame, CompareGame e StackGame.
// Revelação no mesmo quadro (G7): as silhuetas vão ao tamanho real de 0,2 a 1,4 s, e em 1,1 s a barra do resultado chega inteira,
// com os números e o "Próxima" (a animação termina embaixo). Junto dela, o selo no meio do quadro, o confete no "Isso!" e a
// contagem dos pontos no placar (P2 e P3); os momentos estão em REVEAL_STEPS (scaleModes.ts).
const FOCUS_LIME = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime";

type Phase = "loading" | "guess" | "reveal" | "end" | "error";
/** O que cada modo recebe; o componente é remontado a cada rodada */
export type ModeProps<R extends Round> = {
  round: R;
  /** 1ª rodada da partida: sem deslizar */
  first: boolean;
  step: RevealStep;
  /** depois da resposta; null = ainda palpitando */
  reveal: RevealState | null;
  /** os últimos 10 resultados do modo, de qualquer partida (AA4), sem a rodada que ainda está sendo revelada: os quadradinhos embaixo do quadro */
  recent: Recent;
  /** os textos da rodada anterior, para não repetir */
  lastText: React.RefObject<ResultText | null>;
  /** a rodada tomou o lugar do botão apertado (Próxima, Jogar de novo): o foco vai para o controle dela */
  grabFocus: boolean;
  /** os controles do palpite já respondem (K6) */
  open: () => boolean;
  /** a rodada já aceita resposta (J1): confira antes de qualquer outra coisa ao responder */
  ready: () => boolean;
  /** resposta dada: o resultado e o que o leitor de tela ouve na hora; no fim da revelação ele ouve resultSaid (C9) */
  onAnswer: (r: RoundResult, saidNow: string) => void;
};

function roundSaid(r: Round): string {
  const question = questionOf(r).join("");
  if (r.mode !== "cravar") return question;
  const { reference, target } = r;
  return `${question} ${SCALE_TEXT.srRound(`${withoutSize(reference.name)}, ${measureSpoken(reference)}`, `${target.name}, ${measureSpoken(target)}`)}`;
}

/** Modo de teste das figuras novas (08, Z9): `?new=1` (AD4; o antigo `?novos=1` ainda vale), só fora de produção (em produção o parâmetro não faz nada) */
const testingNew = () => process.env.NODE_ENV !== "production" && testingNewIn(location.search);

/** AD2/AD3: troca a query de /scale (sem recarregar) pela forma nova; com `m`, põe o modo dado */
function rewriteQuery(m?: Mode) {
  const query = scaleQuery(location.search, m);
  if (query === location.search) return;
  history.replaceState(history.state, "", `${location.pathname}${query}${location.hash}`);
}

export default function ScaleGame({ initialMode, video }: { initialMode: Mode; video: boolean }) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [phase, setPhase] = useState<Phase>("loading");
  const [round, setRound] = useState<Round | null>(null);
  /** conta as rodadas sorteadas na visita: a `key` que remonta o modo */
  const [serial, setSerial] = useState(0);
  const [step, setStep] = useState<RevealStep>(0);
  const [rounds, setRounds] = useState<RoundResult[]>([]);
  /** recorde guardado antes da partida */
  const [saved, setSaved] = useState(0);
  /** os quadradinhos de baixo (AA4): entram com a barra do resultado */
  const [recent, setRecent] = useState<Recent>({ list: [], total: 0 });
  const [end, setEnd] = useState<{ save: ScaleSave; newBest: boolean } | null>(null);
  const [said, setSaid] = useState("");
  /** conta os "Isso!": cada um dispara o confete de novo */
  const [party, setParty] = useState(0);
  const memory = useRef(newMemory());
  /** a próxima rodada, sorteada na resposta para as silhuetas baixarem durante a revelação; vale para o modo e o nº de rodadas */
  const upcoming = useRef<{ mode: Mode; played: number; dealt: ReturnType<typeof dealNext> } | null>(null);
  /** modo de teste `?new=1` (08, Z9): as figuras novas que já saíram neste ciclo, na ordem */
  const shownNew = useRef<string[]>([]);
  const lastText = useRef<ResultText | null>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [grabFocus, setGrabFocus] = useState(false);
  const openedAt = useRef(0);
  /** quando a resposta foi dada (K7) */
  const answeredAt = useRef(0);
  /** quando o último toque, clique ou tecla desceu; -1 = já virou clique */
  const pressedAt = useRef(-1);
  /** tecla segurada: a última tecla apertada está repetindo */
  const held = useRef(false);
  const lives = LIVES - rounds.filter((r) => r.lostLife).length;

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  /** A rodada seguinte; no modo de teste, com uma figura nova (dealFocus) */
  function dealNext(m: Mode, mem: Memory, played: RoundResult[]) {
    const targets = m === "empilhar" ? SCALE_STACK_TARGETS : SCALE_TARGETS; // 14, B5: o Empilhar não tem teto de par
    if (testingNew()) return dealFocus(m, mem, SCALE_ITEMS, targets, streakOf(played), NEW_FIGURES, shownNew.current);
    const d = deal(m, mem, SCALE_ITEMS, targets, streakOf(played));
    return d && { ...d, hit: null };
  }

  function prepare(mem: Memory, played: RoundResult[]) {
    const dealt = dealNext(mode, mem, played);
    upcoming.current = { mode, played: played.length, dealt };
    if (dealt) for (const i of itemsOf(dealt.round)) if (i.silhouette) loadVector(i.silhouette.src);
  }

  function newRound(m: Mode, played: RoundResult[], intro = "") {
    clearTimers();
    const ready = upcoming.current;
    upcoming.current = null;
    const d = ready?.mode === m && ready.played === played.length ? ready.dealt : dealNext(m, memory.current, played);
    if (!d) return setPhase("error");
    const hit = d.hit;
    if (hit) shownNew.current = [...shownNew.current.filter((id) => id !== hit), hit];
    memory.current = d.mem;
    setRound(d.round);
    setSerial((n) => n + 1);
    setStep(0);
    setPhase("guess");
    setSaid(intro + roundSaid(d.round));
  }

  /** Partida nova, do zero, no modo dado */
  function start(m: Mode, intro = "", grab = false) {
    setGrabFocus(grab);
    setMode(m);
    setRounds([]);
    setSaved(loadScale(m).best);
    const loaded = loadRecent(m);
    setRecent({ list: loaded, total: loaded.length });
    setEnd(null);
    memory.current = newMemory(memory.current);
    lastText.current = null;
    newRound(m, [], intro);
  }

  function changeMode(m: Mode, grab = false) {
    if (!testingNew()) keepBest(rounds, mode); // a partida some, o recorde já alcançado fica (o modo de teste não salva)
    rewriteQuery(m);
    start(m, SCALE_TEXT.modeSr(MODE_NAME[m]), grab);
  }

  // sorteio no navegador (sem semente diária): a 1ª rodada só depois de montar, para o servidor e o cliente baterem
  useEffect(() => {
    rewriteQuery(); // AD3: link antigo (?modo=, ?novos=) vira a forma nova ao abrir
    start(initialMode);
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só ao abrir
  }, []);

  // toda rodada (Próxima, Jogar de novo, troca de modo) e a tela de fim contam o bloqueio a partir de quando aparece
  useLayoutEffect(() => {
    openedAt.current = performance.now();
  }, [serial, phase === "end"]);
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      held.current = e.repeat;
      if (!e.repeat) pressedAt.current = performance.now();
    };
    const release = () => {
      held.current = false;
    };
    const press = () => {
      release();
      pressedAt.current = performance.now();
    };
    // depois dos cliques da página: o toque já foi julgado
    const clicked = () => {
      pressedAt.current = -1;
    };
    addEventListener("keydown", down, true);
    addEventListener("keyup", release, true);
    addEventListener("blur", release);
    addEventListener("pointerdown", press, true);
    addEventListener("click", clicked);
    return () => {
      removeEventListener("keydown", down, true);
      removeEventListener("keyup", release, true);
      removeEventListener("blur", release);
      removeEventListener("pointerdown", press, true);
      removeEventListener("click", clicked);
    };
  }, []);
  const open = () => isOpen(openedAt.current, performance.now(), pressedAt.current);
  const ready = () => canAnswer(openedAt.current, performance.now(), held.current, pressedAt.current);

  function answer(r: RoundResult, saidNow: string) {
    if (phase !== "guess") return;
    answeredAt.current = performance.now();
    const left = lives - (r.lostLife ? 1 : 0);
    const list = [...rounds, r];
    setRounds(list);
    // AA4 e AA11: o quadradinho da rodada entra com o resultado, nos 3 modos; fica no aparelho (a partida de teste ?new=1 só mostra)
    const nextRecent = testingNew() ? [...recent.list, verdictOf(r)].slice(-RECENT_TILES) : addRecent(mode, r);
    // sem vidas, a próxima é a 1ª da partida nova ("Jogar de novo")
    if (left > 0) prepare(memory.current, list);
    else prepare(newMemory(memory.current), []);
    setPhase("reveal");
    setSaid(saidNow);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const [s, at] of reduced ? REVEAL_STEPS.slice(-1) : REVEAL_STEPS)
      timers.current.push(
        setTimeout(
          () => {
            setStep(s as RevealStep);
            if (s !== 3) return;
            setRecent((old) => ({ list: nextRecent, total: old.total + 1 }));
            setSaid(resultSaid(r, left === 0));
            if (confettiFor(r)) setParty((n) => n + 1);
          },
          reduced ? 0 : at,
        ),
      );
  }

  useEffect(() => {
    if (step === 3) nextBtn.current?.focus({ preventScroll: true });
  }, [step]);

  function next() {
    // nem o Enter segurado desde a resposta (K2) nem o 2º clique dela (K7) pulam o resultado; conta da resposta, não da barra
    if (!canAnswer(answeredAt.current, performance.now(), held.current, pressedAt.current)) return;
    setGrabFocus(true);
    if (lives > 0) return newRound(mode, rounds);
    // o modo de teste (?new=1) não salva recorde nem partida
    setEnd(testingNew() ? { save: loadScale(mode), newBest: false } : finishGame(rounds, mode));
    setPhase("end");
  }

  // o placar (sequência, pontos e coração) só muda com a barra do resultado, não no instante do palpite
  const hidden = phase === "reveal" && step < 3;
  const counted = hidden ? rounds.slice(0, -1) : rounds;
  const shownLives = LIVES - counted.filter((r) => r.lostLife).length;

  const last = rounds.at(-1);
  const props = {
    first: rounds.length === (phase === "reveal" ? 1 : 0),
    step,
    reveal: phase === "reveal" && last ? { last, lives, nextRef: nextBtn, onNext: next } : null,
    recent,
    lastText,
    grabFocus,
    open,
    ready,
    onAnswer: answer,
  };

  // 14, E1: o título é fixo por modo, sem os nomes; o leitor de tela ouve a pergunta com os nomes no roundSaid (E4)
  const question = [MODE_TITLE[mode], "", ""];

  return (
    // a página ocupa a tela e o quadro fica com o que sobra: sem rolagem, e sem conta de altura
    // M4 (specs/tamanho/13): no celular deitado, 2 colunas na altura da tela: o quadro à esquerda; modo, título, placar, barra e a linha
    // de baixo (últimas jogadas e Fontes) à direita. M-C13: margens de 12 px e coluna de 280 px, para o quadro ter ≥ 500 × 340 a 844 × 390
    <div className={`mx-auto flex min-h-svh max-w-7xl flex-col px-3 pb-3 sm:px-6 md:px-10 lg:pb-4 land:h-svh land:min-h-0 land:px-3 land:pt-1 land:pb-1 ${video ? "pt-3 lg:pt-6" : ""}`}>
      {!video && <SiteHeader floating />}

      <main className="flex flex-1 animate-enter flex-col gap-2 lg:mt-2 lg:gap-4 land:grid land:min-h-0 land:grid-cols-[minmax(0,1fr)_280px] land:grid-rows-[auto_minmax(0,1fr)] land:gap-x-4 land:gap-y-2">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between lg:gap-8 land:col-start-2 land:row-start-1">
          {/* no deitado, o Menu fixo (40 px) fica à direita do modo */}
          <div className="min-w-0 land:pr-11">
            <ModeSwitch mode={mode} onChange={(m) => changeMode(m)} />
            <RoundTitle key={question.join("")} full={question} short={question} />
          </div>
          <ScaleHud best={recordOf(saved, counted).best} streak={streakOf(counted)} total={counted.reduce((s, r) => s + r.points, 0)} lives={shownLives} counting={phase === "reveal" && step === 3} />
        </div>

        <div className="flex flex-1 flex-col land:col-start-1 land:row-span-2 land:row-start-1 land:min-h-0">
          {/* Z1: o carregando padrão do site, no meio do lugar do quadro; o espaço fica reservado e nada pula quando a rodada chega */}
          {phase === "loading" && (
            <>
              <div className={LOADING_BOX}>
                <Loading />
              </div>
              {/* AA4: os 10 quadradinhos já no lugar (vazios até o histórico do aparelho carregar) */}
              <div className={SOURCES_BOX}>
                <RecordLine recent={recent} />
              </div>
            </>
          )}

          {phase === "error" && (
            <div className="grid gap-3 rounded-3xl border-2 border-track bg-graph p-5">
              <Alert>{SCALE_TEXT.error}</Alert>
              <div className="flex flex-wrap gap-2.5">
                <button type="button" onClick={() => start(mode, "", true)} className={`min-h-12 rounded-full px-6 font-bold ${LIME_DARKEN} ${FOCUS_LIME}`}>
                  {SCALE_TEXT.retry}
                </button>
                <Link href="/" className="inline-flex min-h-12 items-center rounded-full px-6 font-bold text-ink underline">
                  {SCALE_TEXT.home}
                </Link>
              </div>
            </div>
          )}

          {phase === "end" && end && <ScaleEnd mode={mode} rounds={rounds} save={end.save} newBest={end.newBest} ready={ready} onAgain={() => start(mode, "", true)} />}

          {(phase === "guess" || phase === "reveal") && round?.mode === "cravar" && <CravarGame key={serial} round={round} {...props} />}
          {(phase === "guess" || phase === "reveal") && round?.mode === "maior" && <CompareGame key={serial} round={round} {...props} />}
          {(phase === "guess" || phase === "reveal") && round?.mode === "empilhar" && <StackGame key={serial} round={round} {...props} />}
        </div>
        {/* M4: a barra do quadro (Board) e a linha de baixo vêm para cá no deitado */}
        <div id={SIDE_PANEL_ID} className="hidden land:col-start-2 land:row-start-2 land:flex land:flex-col land:justify-end" />
        <p aria-live="polite" className="sr-only">
          {said}
        </p>
        {/* só no "Isso!", sem selo próprio (o do quadro diz os pontos); não pega clique e não segura o "Próxima" (C11) */}
        <Confetti shot={party} />
      </main>
    </div>
  );
}
