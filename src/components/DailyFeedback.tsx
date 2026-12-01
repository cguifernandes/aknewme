"use client";

import { useEffect, useState } from "react";
import { dailyNumber, type GameMode } from "@/lib/game";
import { sendPlayed } from "@/lib/metrics";

/** Respostas possíveis — os mesmos valores que api/played aceita e o painel /plays soma. */
export type Level = "easy" | "ok" | "hard";
type Saved = { day: number; level?: Level; like?: boolean };

// `on` = escolhido. Classes inteiras: o Tailwind não monta nome de classe em pedaços.
const LEVELS: { id: Level; label: string; hint: string; on: string }[] = [
  { id: "easy", label: "Fácil demais", hint: "Resolvi rápido", on: "border-lime bg-lime" },
  { id: "ok", label: "Na medida", hint: "Desafio equilibrado", on: "border-lavender bg-lavender" },
  { id: "hard", label: "Difícil demais", hint: "Exigiu demais", on: "border-blush bg-blush" },
];
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grape";
const key = (mode: GameMode) => `aknewme.feedback.${mode}`;

function load(mode: GameMode): Saved {
  const day = dailyNumber();
  try {
    const s = JSON.parse(localStorage.getItem(key(mode)) ?? "null") as Saved | null;
    if (s?.day === day) return s;
  } catch {}
  return { day };
}

/**
 * "Como foi o desafio?" no fim de jogo: dificuldade (fácil / na medida / difícil) e se curtiu o anime.
 * Cartão compacto, já aberto: fica na última tela do carrossel da janela de resultado.
 * Cada pergunta vale um voto por dia, por modo e por navegador (fica no localStorage); o voto vai para
 * api/played e aparece somado no painel /plays. Só no desafio do dia: o arquivo não pergunta.
 */
export default function DailyFeedback({ mode }: { mode: GameMode }) {
  // null = ainda lendo o localStorage (os botões ficam desligados, sem piscar o estado errado)
  const [saved, setSaved] = useState<Saved | null>(null);
  useEffect(() => setSaved(load(mode)), [mode]);

  function vote(answer: { level: Level } | { like: boolean }) {
    if (!saved) return;
    const next = { ...saved, ...answer };
    setSaved(next);
    try {
      localStorage.setItem(key(mode), JSON.stringify(next));
    } catch {}
    sendPlayed({ mode, day: next.day, feedback: answer });
  }

  const many = mode === "emoji"; // no Emoji são cinco animes
  const voted = saved?.level !== undefined;
  return (
    <div className="rounded-2xl border-2 border-track p-3 text-left">
      <p className="mb-2.5 flex flex-wrap items-baseline justify-between gap-x-2">
        <strong className="font-display text-base font-extrabold text-ink">Como foi o #{saved?.day ?? dailyNumber()}?</strong>
        {voted && <span className="text-xs text-muted">Valeu pelo voto!</span>}
      </p>
      {/* celular: 3 linhas iguais (nome e dica numa linha, 44 px); a 375 px um cartão em 3 colunas tem ~85 px e "Difícil
          demais" não cabe numa linha. Computador (sm+): os 3 cartões lado a lado, como antes */}
      <div className="grid gap-1.5 sm:grid-cols-3 sm:gap-2">
        {LEVELS.map((l) => {
          const chosen = saved?.level === l.id;
          return (
            <button
              key={l.id}
              type="button"
              disabled={!saved || voted}
              aria-pressed={chosen}
              onClick={() => vote({ level: l.id })}
              className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border-2 px-3 py-1.5 text-left sm:block sm:min-h-0 sm:px-1 sm:py-2 sm:text-center ${FOCUS} ${
                chosen ? `${l.on} animate-pop disabled-full` : voted ? "border-track" : "border-track bg-white sweep-track"
              }`}
            >
              <span className="block text-sm font-bold whitespace-nowrap text-ink">{l.label}</span>
              <span className={`block text-xs whitespace-nowrap sm:text-[11px] ${chosen ? "text-ink" : "text-muted"}`}>{l.hint}</span>
            </button>
          );
        })}
      </div>
      {/* celular: a frase em cima e os 2 botões lado a lado, com 44 px; computador: tudo numa linha, como antes */}
      <div className="mt-2.5 grid grid-cols-2 gap-2 text-sm font-bold sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:text-xs">
        <span className="col-span-2 text-xs text-muted">{many ? "Os animes de hoje:" : "O anime de hoje:"}</span>
        {[
          { like: true, label: "Gostei" },
          { like: false, label: "Não curti" },
        ].map((o) => {
          const chosen = saved?.like === o.like;
          const answered = saved?.like !== undefined;
          return (
            <button
              key={o.label}
              type="button"
              disabled={!saved || answered}
              aria-pressed={chosen}
              onClick={() => vote({ like: o.like })}
              className={`min-h-11 rounded-full border-2 px-3.5 whitespace-nowrap sm:min-h-0 sm:py-1 ${FOCUS} ${
                chosen ? "animate-pop border-grape bg-grape text-white disabled-full" : answered ? "border-track bg-white text-ink" : "border-track bg-white text-ink sweep-track"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="sr-only">
        {voted && "Voto registrado. Obrigado!"}
      </p>
    </div>
  );
}
