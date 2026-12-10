"use client";

import { faCheck, faRotateRight, faShareNodes } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useRef, useState } from "react";
import { LIME_DARKEN } from "@/components/buttons";
import { Icon } from "@/components/icons";
import { PAGE_BADGE, PAGE_TITLE_TEXT } from "@/components/pageHeader";
import { longestStreak, SCALE_PATH, SHARE_TILES, shareText, tileOf, type RoundResult, type ScaleSave } from "@/lib/scale";
import type { Mode } from "@/lib/scaleModes";
import { MODE_NAME, SCALE_TEXT } from "@/lib/scaleTexts";
import { imageFile, shareWithImage } from "@/lib/share";

// Fim da partida do modo Tamanho (specs/tamanho/08, seção 3), no lugar do quadro: pontos, sequência, recorde do modo ("Novo
// recorde!"), "Jogar de novo", "Trocar de modo" (vai para o seguinte) e "Compartilhar" (cartão em imagem + texto, sem o
// nome do alvo nem o tamanho real: A7 e A14).

const BTN = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-2 text-sm font-bold sm:px-6 sm:text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grape active:translate-y-0.5";
/**
 * As cores dos quadradinhos, a única fonte: a tela de fim e a linha embaixo do quadro (W4) usam esta. specs/tamanho/09, seção 8: acerto
 * verde (5:1 no paper), quase amarelo com borda ink (o sun sozinho tem 1,3:1), erro danger (5:1)
 */
export const TILE_BG: Record<string, string> = { "🟩": "bg-lime", "🟨": "border-[1.5px] border-ink bg-sun", "🟥": "bg-blush" };

export default function ScaleEnd({ mode, rounds, save, newBest, ready, onAgain, onSwitch }: { mode: Mode; rounds: RoundResult[]; save: ScaleSave; newBest: boolean; /** a tela já aceita clique, toque e tecla (K1) */ ready: () => boolean; onAgain: () => void; onSwitch: () => void }) {
  const total = rounds.reduce((s, r) => s + r.points, 0);
  const streak = longestStreak(rounds);
  const tiles = rounds.slice(-SHARE_TILES).map(tileOf);
  const [copied, setCopied] = useState(false);
  const file = useRef<Promise<File | null> | null>(null);
  const again = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    again.current?.focus({ preventScroll: true });
    // a imagem começa a ser gerada já: o menu do iPhone não espera muito depois do toque
    const q = new URLSearchParams({ m: mode, n: String(save.games), r: String(rounds.length), p: String(total), s: String(streak), b: String(save.best), g: tiles.join("") });
    file.current = imageFile(`/api/scale-card?${q}`, "aknewme-tamanho.png").catch(() => null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- uma vez por fim de partida
  }, []);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(t);
  }, [copied]);

  async function share() {
    if (!ready()) return;
    const didCopy = await shareWithImage(await file.current, shareText(rounds, save.best, `${location.origin}${SCALE_PATH}?modo=${mode}`, mode));
    setCopied(didCopy);
  }

  return (
    <section aria-labelledby="scale-end" className="relative isolate overflow-clip rounded-3xl border-2 border-track bg-paper p-4 text-center text-ink sm:p-8">
      <h2 id="scale-end" className={PAGE_TITLE_TEXT}>
        {SCALE_TEXT.endTitle}
      </h2>
      {newBest && <p className={`${PAGE_BADGE} mx-auto mt-3 animate-pop bg-lime text-ink`}>{SCALE_TEXT.newRecord}</p>}
      <p className="mt-4 font-display text-5xl leading-none font-extrabold text-grape tabular-nums sm:text-6xl">{total}</p>
      <p className="mt-1 text-sm text-muted">
        {MODE_NAME[mode]} · {SCALE_TEXT.pointsWord} · {SCALE_TEXT.rounds(rounds.length)}
      </p>
      <dl className="mx-auto mt-4 grid max-w-xs grid-cols-2 gap-2">
        <div className="rounded-2xl bg-track px-3 py-2">
          <dt className="text-xs text-muted">{SCALE_TEXT.bestStreakGame}</dt>
          <dd className="font-display text-2xl font-extrabold">{streak}</dd>
        </div>
        <div className="rounded-2xl bg-track px-3 py-2">
          <dt className="text-xs text-muted">{SCALE_TEXT.record}</dt>
          <dd className="font-display text-2xl font-extrabold">{save.best}</dd>
        </div>
      </dl>
      {/* os quadradinhos das últimas rodadas, como no texto de compartilhar (cor + o emoji no texto lido) */}
      <p className="mt-4 flex flex-wrap justify-center gap-1" aria-label={`Rodadas: ${tiles.join("")}`}>
        {tiles.map((t, i) => (
          <span key={i} aria-hidden="true" className={`size-3 rounded-sm ${TILE_BG[t]}`} />
        ))}
      </p>
      <div className="mt-4 grid grid-cols-2 justify-center gap-2.5 sm:mt-5 sm:flex">
        <button ref={again} type="button" onClick={() => ready() && onAgain()} className={`${BTN} max-sm:col-span-2 ${LIME_DARKEN}`}>
          <Icon icon={faRotateRight} className="text-sm" /> {SCALE_TEXT.playAgain}
        </button>
        <button type="button" onClick={() => ready() && onSwitch()} className={`${BTN} bg-ink text-white transition-colors hover:bg-grape-ink`}>
          {SCALE_TEXT.switchMode}
        </button>
        <button type="button" onClick={share} className={`${BTN} border-2 border-track bg-paper text-ink sweep-lime`}>
          <Icon icon={copied ? faCheck : faShareNodes} className="text-sm" /> {copied ? SCALE_TEXT.copied : SCALE_TEXT.share}
        </button>
      </div>
      <p aria-live="polite" className="sr-only">
        {copied ? "Resultado copiado" : ""}
      </p>
    </section>
  );
}
