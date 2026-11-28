"use client";

import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useState } from "react";
import { api } from "@/lib/account";
import { myGame, prefetchRivals, saveDuelToAccount } from "@/lib/accountDuels";
import { challengeLink, cleanNick, DUEL_SENT_EVENT, sentDuelId } from "@/lib/challenge";
import { DUEL_TEXT } from "@/lib/duelTexts";
import { openDuelsFromHref } from "@/lib/duelsWindow";
import { challengeLine } from "@/lib/endcard";
import { MODE_LABEL, playDay, type GameMode } from "@/lib/game";
import { LIME_DARKEN } from "../buttons";
import { Icon } from "../icons";
import { useAccount } from "./AccountProvider";
import { Spinner } from "./ui";

/** Foco em lime: o outline grape do projeto some sobre o cartão grape (spec 19, seção 6) */
export const CARD_FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime";
/** Botão principal do cartão: 48 px, texto de 14 px (spec 19) */
export const CARD_MAIN = "relative grid min-h-12 w-full place-items-center rounded-full px-2 py-2.5 text-sm font-bold";
/** Linha de baixo do cartão ("Copiar link", "o duelo libera depois"): 44 px de toque */
export const CARD_FOOT = "mt-1 flex min-h-11 w-full items-center justify-center gap-1.5 text-sm";
/** Botão branco do cartão (o "Jogar" da ModeCard): o lime entra da esquerda no hover/foco */
const WHITE = "bg-paper text-ink sweep-lime";
/** "Link copiado!" por 2,5 s; o erro fica até a próxima ação (spec 18) */
const FEEDBACK_MS = 2500;
const ERRORS: Record<string, string> = {
  not_friend: "Vocês não são mais amigos.",
  expired: "Esse duelo já venceu. Jogue o de hoje.",
  no_duel: "Não deu para preparar o duelo. Tente de novo.",
  invalid_moves: "Não deu para conferir sua partida de hoje.",
  mismatch: "Não deu para conferir sua partida de hoje.",
  rate_limited: "Muitas tentativas. Tente de novo em 1 minuto.",
  offline: "Sem conexão. Tente de novo.",
};

/** O convite já mandado para esse amigo nesse modo hoje, como o servidor diz (GET /api/duel-challenges) */
export type Invite = { mode: GameMode; status: "pending" | "accepted" | "answered"; remaining: number | null };

/**
 * Parte de baixo do cartão grape de um modo jogado, na janela "Duelo de hoje" (specs/login-duelo/19-cartoes-do-duelo.md):
 * a linha de estado (convite primeiro, depois o resultado; com erro, o chip danger com role=alert, até a próxima ação),
 * o botão principal de 48 px e o "Copiar link" sublinhado embaixo.
 * - Pode enviar: "Enviar duelo", branco (sweep lime). Numa chamada só, salva a partida na conta e manda a notificação.
 * - Enviando: o spinner na mesma largura (aria-busy: 60% e cursor de progresso pela regra global).
 * - Enviado: "Duelo enviado ✓", lime-deep cheio (disabled-full); o prazo (meia-noite) fica no "?". Vencido, volta a enviar.
 * - Aceito: "Duelo aceito ✓", lime-deep a 60%, e o "Copiar link" desativado.
 * - O amigo terminou: "Ver placar", lime (LIME_DARKEN), abre a janela Duelos no rival; sem link embaixo.
 */
export default function FriendChallengeButton({
  friend,
  mode,
  tiles,
  won,
  invite,
  stateId,
  resultLine,
  onPending,
}: {
  friend: { id: string; name: string };
  mode: GameMode;
  tiles: string[];
  won: boolean;
  /** o convite de hoje para esse amigo nesse modo (chega depois de abrir a janela, com o tempo que falta) */
  invite?: Invite;
  /** id da linha de estado (o cartão aponta para ela com aria-describedby) */
  stateId: string;
  /** a linha de estado pelo resultado do modo ("Você fez 4/5"), quando não há convite */
  resultLine: string;
  /** mandou (ou já havia um esperando): a janela passa a conferir se o amigo aceitou */
  onPending?: (seconds: number) => void;
}) {
  const me = useAccount();
  const day = playDay();
  // começa já no estado que veio do servidor (a janela mostra o Skeleton até ele chegar): sem piscar "Enviar duelo"
  const [state, setState] = useState<"idle" | "sending" | "pending" | "accepted" | "answered">(
    invite?.status === "answered" ? "answered" : invite?.status === "accepted" ? "accepted" : invite?.status === "pending" && invite.remaining ? "pending" : "idle",
  );
  /** quando o convite vence (ms, relógio do aparelho a partir dos segundos que o servidor deu) */
  const [deadline, setDeadline] = useState(() => (invite?.status === "pending" && invite.remaining ? Date.now() + invite.remaining * 1000 : 0));
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const nick = (me ? cleanNick(me.name ?? me.handle ?? "") : "") || "Alguém";

  function waitFor(seconds: number) {
    setDeadline(Date.now() + seconds * 1000);
    setState("pending");
  }

  // o estado que o servidor deu ao abrir a janela
  useEffect(() => {
    if (invite?.status === "answered") setState("answered");
    else if (invite?.status === "accepted") setState("accepted");
    else if (invite?.status === "pending" && invite.remaining) waitFor(invite.remaining);
  }, [invite]);
  // o convite vence à meia-noite (sem contagem na tela): nessa hora dá para mandar de novo
  useEffect(() => {
    if (state !== "pending") return;
    const t = setTimeout(() => setState("idle"), Math.min(Math.max(0, deadline - Date.now()), 2 ** 31 - 1));
    return () => clearTimeout(t);
  }, [state, deadline]);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), FEEDBACK_MS);
    return () => clearTimeout(t);
  }, [copied]);

  async function send() {
    if (state !== "idle") return;
    setError(null); // a próxima ação limpa o erro
    const game = myGame(mode, day);
    if (!game) return setError(ERRORS.no_duel);
    setState("sending");
    const r = await api<{ expiresIn: number }>("/api/duel-challenges", "POST", { friend: friend.id, mode, day, duelId: sentDuelId(mode, day), nick, ...game });
    if (r.ok) {
      waitFor(r.data.expiresIn); // assim que o servidor confirma
      onPending?.(r.data.expiresIn);
      window.dispatchEvent(new Event(DUEL_SENT_EVENT));
      return;
    }
    // já há um convite esperando (outra aba, outro aparelho)
    if (r.error === "pending" && typeof r.body?.retryIn === "number") {
      onPending?.(r.body.retryIn);
      return waitFor(r.body.retryIn);
    }
    if (r.error === "accepted") return setState("accepted");
    setState("idle");
    setError(ERRORS[r.status === 429 ? "rate_limited" : r.status === 0 ? "offline" : r.error] ?? "Não deu para enviar. Tente de novo.");
  }

  /** Por fora: o mesmo link do duelo (com o seu resultado), copiado; a partida também vai para a conta */
  async function copyLink() {
    setError(null);
    const id = sentDuelId(mode, day)!;
    const link = challengeLink(mode, { day, nick, tiles, won, id });
    const text = `⚔️ ${nick} te desafiou no aknewme · Modo ${MODE_LABEL[mode]}\n${challengeLine(mode, tiles, won, day)} Consegue bater?\n👉 ${link}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {}
    window.dispatchEvent(new Event(DUEL_SENT_EVENT));
    void saveDuelToAccount("challenger", mode, day, id, nick);
  }

  const busy = state === "sending";
  const label = MODE_LABEL[mode];
  const stateLine =
    state === "pending" ? DUEL_TEXT.stateSent : state === "accepted" ? DUEL_TEXT.stateAccepted : state === "answered" ? DUEL_TEXT.stateAnswered : resultLine;

  return (
    <>
      {error ? (
        <p id={stateId} role="alert" className="mt-1.5 self-start rounded-xl bg-danger px-2.5 py-1 text-sm font-bold text-white">
          {error}
        </p>
      ) : (
        <p id={stateId} className="mt-1 min-h-[2lh] text-sm text-lavender">
          {stateLine}
        </p>
      )}
      <div className="mt-auto pt-4">
        {state === "answered" ? (
          // o amigo já terminou: o placar abre aqui mesmo (janela Duelos no rival); os dados começam a vir no hover/foco
          <button
            type="button"
            onClick={() => openDuelsFromHref(`/?duelos=${friend.id}`) || (location.href = `/?duelos=${friend.id}`)}
            onPointerEnter={() => prefetchRivals()}
            onFocus={() => prefetchRivals()}
            aria-label={DUEL_TEXT.seeScoreModeLabel(label)}
            className={`${CARD_MAIN} ${LIME_DARKEN} ${CARD_FOCUS}`}
          >
            {DUEL_TEXT.seeScoreMode}
          </button>
        ) : state === "pending" || state === "accepted" ? (
          // enviado: cheio (disabled-full); aceito: a 60% (regra global). Numa linha, com o check (truncate só de segurança)
          <button
            type="button"
            disabled
            aria-label={(state === "pending" ? DUEL_TEXT.sentModeLabel : DUEL_TEXT.acceptedModeLabel)(label)}
            className={`${CARD_MAIN} bg-lime-deep text-ink ${state === "pending" ? "disabled-full" : ""}`}
          >
            <span className="flex max-w-full items-center gap-2 whitespace-nowrap">
              <span className="truncate">{state === "pending" ? DUEL_TEXT.sent : DUEL_TEXT.accepted}</span>
              <Icon icon={faCheck} className="shrink-0" />
            </span>
          </button>
        ) : (
          // pode enviar (e de novo depois de um erro): branco; enviando, só o spinner na mesma largura
          <button
            type="button"
            onClick={send}
            aria-disabled={busy || undefined}
            aria-label={DUEL_TEXT.sendMode(label)}
            aria-busy={busy}
            className={`${CARD_MAIN} ${WHITE} ${CARD_FOCUS}`}
          >
            <span className={`max-w-full truncate ${busy ? "invisible" : ""}`}>{DUEL_TEXT.send}</span>
            {busy && (
              <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                <Spinner />
              </span>
            )}
          </button>
        )}
        {state !== "answered" && (
          // "Copiar link": um <button> sublinhado (não um <a>); aceito, desativado a 60%
          <button
            type="button"
            onClick={copyLink}
            aria-label={copied ? undefined : DUEL_TEXT.copyMode(label)}
            disabled={state === "accepted"}
            className={`${CARD_FOOT} rounded-full font-bold text-white underline decoration-2 underline-offset-4 not-disabled:hover:decoration-lime ${CARD_FOCUS}`}
          >
            {copied ? DUEL_TEXT.linkCopied : DUEL_TEXT.copyLink}
            {copied && <Icon icon={faCheck} className="text-xs" />}
          </button>
        )}
      </div>
      {/* leitor de tela: só as mudanças */}
      <p aria-live="polite" className="sr-only">
        {state === "accepted" ? DUEL_TEXT.accepted : state === "pending" ? DUEL_TEXT.sent : busy ? "Enviando" : copied ? "Link copiado" : ""}
      </p>
    </>
  );
}
