"use client";

import { useEffect, useRef } from "react";
import { DUEL_TEXT } from "@/lib/duelTexts";
import { closeOnBackdrop } from "@/lib/dialog";
import ChallengeModes from "../ChallengeModes";
import CloseButton from "../CloseButton";

/**
 * "Duelar" da lista de amigos (specs/login-duelo/13, 15 e 18): janela "Duelo de hoje" com o "Como funciona" e os modos
 * do dia (ChallengeModes). O nome do amigo fica só no aria-label. No modo já jogado, o duelo vai como notificação para
 * o amigo. Rola por dentro no celular. Fecha com Esc e clique fora.
 */
export default function ChallengeDialog({ friend, onClose }: { friend: { id: string; name: string }; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);

  return (
    <dialog
      ref={ref}
      aria-label={DUEL_TEXT.dialogLabel(friend.name)}
      onClose={(e) => e.target === e.currentTarget && onClose()}
      onClick={closeOnBackdrop}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(30rem,calc(100%-2rem))] overflow-y-auto rounded-3xl bg-white p-6 text-ink shadow-pop-lg backdrop:bg-ink/60 sm:p-7"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-2xl leading-tight font-extrabold tracking-tight">{DUEL_TEXT.dialogTitle}</h2>
        <CloseButton onClick={() => ref.current?.close()} />
      </div>
      {/* "Como funciona" em 3 passos (sem o nome do amigo no texto visível) */}
      <div className="mt-4 rounded-2xl bg-track p-4">
        <p className="text-sm font-bold text-ink">{DUEL_TEXT.howToTitle}</p>
        <ol className="mt-2 grid gap-2">
          {DUEL_TEXT.howTo.map((step, i) => (
            <li key={i} className="flex gap-2.5 text-sm text-ink">
              <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-grape text-xs font-bold text-white">
                {i + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-xs text-muted">{DUEL_TEXT.howToFoot}</p>
      </div>
      <ChallengeModes className="mt-4" friend={friend} />
    </dialog>
  );
}
