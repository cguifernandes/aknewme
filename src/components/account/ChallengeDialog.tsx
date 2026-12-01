"use client";

import { useEffect, useRef } from "react";
import { DUEL_TEXT } from "@/lib/duelTexts";
import { closeOnBackdrop } from "@/lib/dialog";
import ChallengeModes from "../ChallengeModes";
import CloseButton from "../CloseButton";
import DuelHelp from "../DuelHelp";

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
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(56rem,calc(100%-2rem))] overflow-y-auto rounded-3xl bg-white p-6 text-ink shadow-pop-lg backdrop:bg-ink/60 sm:p-7"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 tabIndex={-1} data-dialog-title className="font-display text-2xl leading-tight font-extrabold tracking-tight outline-none">{DUEL_TEXT.dialogTitle}</h2>
        {/* o "Como funciona" abre pelo "?" (o balão do DuelHelp), ao lado do "Fechar" */}
        <div className="flex shrink-0 items-center gap-2">
          <DuelHelp steps={DUEL_TEXT.howTo} foot={DUEL_TEXT.howToFoot} />
          <CloseButton onClick={() => ref.current?.close()} />
        </div>
      </div>
      <ChallengeModes className="mt-5" friend={friend} />
    </dialog>
  );
}
