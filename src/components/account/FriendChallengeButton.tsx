"use client";

import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/account";
import { myGame, prefetchRivals, saveDuelToAccount } from "@/lib/accountDuels";
import { challengeLink, cleanNick, DUEL_SENT_EVENT, sentDuelId } from "@/lib/challenge";
import { canCopyLink, inviteUntil, type Invite } from "@/lib/duelCard";
import { DUEL_TEXT } from "@/lib/duelTexts";
import { openDuelsFromHref } from "@/lib/duelsWindow";
import { challengeLine } from "@/lib/endcard";
import { MODE_LABEL, playDay, type GameMode } from "@/lib/game";
import { parseMoves, replay, sameResult } from "@/lib/replay";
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
/** Os 2 botões do bloco do convite (spec 19, 01/12): mesma largura, uma linha, 44 px de toque no celular */
const BLOCK_BTN = "relative inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-bold whitespace-nowrap sm:min-h-10";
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

export type { Invite } from "@/lib/duelCard";

/**
 * Parte de baixo do cartão grape de um modo jogado, na janela "Duelo de hoje" (specs/login-duelo/19-cartoes-do-duelo.md):
 * a linha de estado (convite primeiro, depois o resultado), o botão principal de 48 px, o aviso de erro (chip danger
 * text-xs com role=alert, até a próxima ação) e o "Copiar link" sublinhado embaixo.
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
  hasGame = true,
  stateId,
  resultLine,
  onPending,
  onCancelled,
}: {
  friend: { id: string; name: string };
  mode: GameMode;
  tiles: string[];
  won: boolean;
  /** o convite de hoje para esse amigo nesse modo (chega depois de abrir a janela, com o tempo que falta) */
  invite?: Invite;
  /** o modo foi jogado neste aparelho? Sem ele (jogou e mandou em outro), só o estado do convite, sem "Copiar link" */
  hasGame?: boolean;
  /** id da linha de estado (o cartão aponta para ela com aria-describedby) */
  stateId: string;
  /** a linha de estado pelo resultado do modo ("Você fez 4/5"), quando não há convite */
  resultLine: string;
  /** mandou (ou já havia um esperando): a janela passa a conferir se o amigo aceitou */
  onPending?: (seconds: number) => void;
  /** o convite foi cancelado (ou já não esperava): a janela tira o convite da lista */
  onCancelled?: () => void;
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
  /** cancelando o convite (spec 20): o spinner no "Cancelar convite" */
  const [cancelling, setCancelling] = useState(false);
  /** aviso para o leitor de tela depois de cancelar */
  const [cancelNote, setCancelNote] = useState(false);
  /**
   * para onde o foco vai quando o botão focado some: depois de cancelar, o "Enviar duelo" (204/404) ou o título da janela
   * (409); depois de enviar, o 1º botão do bloco do convite (ou o "Ver placar"). Sempre com preventScroll (QA 01/12)
   */
  const focusNext = useRef<"main" | "title" | "actions" | null>(null);
  const mainRef = useRef<HTMLButtonElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLParagraphElement>(null);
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
    const t = setTimeout(() => {
      setState("idle");
      if (!hasGame) onCancelled?.(); // sem jogo aqui, o cartão volta a "não jogou aqui"
    }, Math.min(Math.max(0, deadline - Date.now()), 2 ** 31 - 1));
    return () => clearTimeout(t);
  }, [state, deadline]);
  // depois de cancelar, o botão some: o foco vai para o "Enviar duelo" do cartão, ou para o título da janela (aceito)
  useEffect(() => {
    const to = focusNext.current;
    if (!to) return;
    focusNext.current = null;
    // aceito não tem botão ativo no bloco (Copiar link a 60%): o foco vai para o título da janela
    const title = () => rootRef.current?.closest("dialog")?.querySelector<HTMLElement>("[data-dialog-title]");
    const el =
      to === "main"
        ? mainRef.current
        : to === "actions"
          ? (actionsRef.current?.querySelector<HTMLElement>("button:not(:disabled)") ?? title())
          : title();
    el?.focus({ preventScroll: true });
  }, [state]);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), FEEDBACK_MS);
    return () => clearTimeout(t);
  }, [copied]);

  async function send() {
    if (state !== "idle") return;
    setError(null); // a próxima ação limpa o erro
    setCancelNote(false);
    // a partida guardada neste aparelho, conferida aqui com as regras do servidor (replay.ts). Se as jogadas não fecham
    // com o resultado (localStorage mexido, partida de antes de guardar jogadas), vai sem elas: o servidor usa a partida
    // já salva na conta com esse id (sem ela, 409 no_duel), em vez de recusar tudo com "mismatch"/"invalid_moves"
    const game = myGame(mode, day);
    const moves = game && parseMoves(mode, game.moves);
    const replayed = moves && replay(mode, day, moves);
    const valid = !!replayed && sameResult(replayed, game!.claimed);
    setState("sending");
    const r = await api<{ expiresIn?: number; answered?: boolean }>("/api/duel-challenges", "POST", { friend: friend.id, mode, day, duelId: sentDuelId(mode, day), nick, ...(valid && game) });
    if (r.ok) {
      if (r.data.answered) {
        // o amigo já tinha jogado (spec 22, R2): o duelo fechou na hora, direto para "Ver placar"
        focusNext.current = "actions";
        setState("answered");
        window.dispatchEvent(new Event(DUEL_SENT_EVENT));
        return;
      }
      const secs = r.data.expiresIn ?? 1;
      focusNext.current = "actions";
      waitFor(secs); // assim que o servidor confirma
      onPending?.(secs);
      window.dispatchEvent(new Event(DUEL_SENT_EVENT));
      return;
    }
    // já há um convite esperando (outra aba, outro aparelho)
    if (r.error === "pending" && typeof r.body?.retryIn === "number") {
      onPending?.(r.body.retryIn);
      focusNext.current = "actions";
      return waitFor(r.body.retryIn);
    }
    if (r.error === "accepted") {
      focusNext.current = "actions";
      return setState("accepted");
    }
    setState("idle");
    setError(ERRORS[r.status === 429 ? "rate_limited" : r.status === 0 ? "offline" : r.error] ?? "Não deu para enviar. Tente de novo.");
  }

  /**
   * Quem mandou cancela o convite que ainda espera (spec 20): some para o amigo na próxima consulta e dá para mandar de
   * novo na hora. 404 (já venceu ou foi cancelado em outra aba): também volta a "Enviar duelo", sem aviso. 409: o amigo
   * já aceitou. Erro de rede/limite: chip até a próxima ação.
   */
  async function cancel() {
    if (state !== "pending" || cancelling) return;
    setError(null);
    setCancelling(true);
    const r = await api("/api/duel-challenges", "DELETE", { friend: friend.id, mode, day });
    setCancelling(false);
    if (r.ok || r.status === 404) {
      focusNext.current = hasGame ? "main" : null; // sem jogo aqui, a janela põe o foco no "Jogue agora"
      setCancelNote(r.ok);
      setState("idle");
      window.dispatchEvent(new Event(DUEL_SENT_EVENT)); // /friends relê a versão dos duelos
      onCancelled?.();
      return;
    }
    if (r.error === "accepted") {
      focusNext.current = "title";
      return setState("accepted");
    }
    setError(r.status === 429 ? ERRORS.rate_limited : r.status === 0 ? ERRORS.offline : DUEL_TEXT.cancelError);
  }

  /** Por fora: o mesmo link do duelo (com o seu resultado), copiado; a partida também vai para a conta */
  async function copyLink() {
    setError(null);
    setCancelNote(false);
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
      <p ref={rootRef} id={stateId} className="mt-1 min-h-[2lh] text-sm text-lavender">
        {stateLine}
      </p>
      <div ref={actionsRef} className="mt-auto pt-4">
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
          // enviado/aceito (spec 19, 01/12): bloco com o check, o prazo e os botões lado a lado, da mesma largura.
          // Enviado: "Copiar link" (lime) + "Cancelar" (contorno); sem o jogo aqui, só o "Cancelar". Aceito: "Copiar link" a 60%
          <div role="group" aria-label={(state === "pending" ? DUEL_TEXT.sentModeLabel : DUEL_TEXT.acceptedModeLabel)(label)} className="rounded-2xl bg-grape-deep p-3">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-lime text-ink">
                <Icon icon={faCheck} className="text-xs" />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-bold text-white">{state === "pending" ? DUEL_TEXT.blockSent : DUEL_TEXT.blockAccepted}</p>
                <p className="truncate text-xs text-lavender">
                  {state === "pending" ? DUEL_TEXT.blockUntil(inviteUntil(deadline)) : DUEL_TEXT.blockWaiting}
                </p>
              </div>
            </div>
            {(canCopyLink(hasGame) || state === "pending") && (
              <div className={`mt-3 grid gap-2 ${canCopyLink(hasGame) && state === "pending" ? "grid-cols-2" : "grid-cols-1"}`}>
                {canCopyLink(hasGame) && (
                  <button
                    type="button"
                    onClick={copyLink}
                    aria-label={copied ? undefined : DUEL_TEXT.copyMode(label)}
                    disabled={state === "accepted"}
                    className={`${BLOCK_BTN} ${LIME_DARKEN} ${CARD_FOCUS}`}
                  >
                    {copied ? DUEL_TEXT.blockCopied : DUEL_TEXT.copyLink}
                    {copied && <Icon icon={faCheck} className="text-xs" />}
                  </button>
                )}
                {state === "pending" && (
                  <button
                    type="button"
                    onClick={cancel}
                    aria-label={DUEL_TEXT.cancelMode(label)}
                    aria-busy={cancelling}
                    aria-disabled={cancelling || undefined}
                    className={`${BLOCK_BTN} border-2 border-white/40 text-white not-aria-busy:hover:border-white/70 not-aria-busy:hover:bg-white/10 ${CARD_FOCUS}`}
                  >
                    <span className={cancelling ? "invisible" : ""}>{DUEL_TEXT.blockCancel}</span>
                    {cancelling && (
                      <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                        <Spinner />
                      </span>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          // pode enviar (e de novo depois de um erro): branco; enviando, só o spinner na mesma largura
          <button
            ref={mainRef}
            type="button"
            onClick={send}
            aria-disabled={busy || undefined}
            aria-label={DUEL_TEXT.sendMode(label)}
            aria-busy={busy}
            aria-describedby={error ? `${stateId}-error` : undefined}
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
        {error && (
          // o aviso fica embaixo do botão, menor, até a próxima ação (spec 19, seção 3)
          <p id={`${stateId}-error`} role="alert" className="mt-2 rounded-xl bg-danger px-2.5 py-1 text-center text-xs font-bold text-white">
            {error}
          </p>
        )}
        {(state === "idle" || state === "sending") && canCopyLink(hasGame) && (
          // "Copiar link" sublinhado só antes de enviar; enviado e aceito, ele fica no bloco do convite
          <button
            type="button"
            onClick={copyLink}
            aria-label={copied ? undefined : DUEL_TEXT.copyMode(label)}
            className={`${CARD_FOOT} rounded-full font-bold text-white underline decoration-2 underline-offset-4 not-disabled:hover:decoration-lime ${CARD_FOCUS}`}
          >
            {copied ? DUEL_TEXT.linkCopied : DUEL_TEXT.copyLink}
            {copied && <Icon icon={faCheck} className="text-xs" />}
          </button>
        )}
      </div>
      {/* leitor de tela: só as mudanças */}
      <p aria-live="polite" className="sr-only">
        {cancelling
          ? DUEL_TEXT.cancelling
          : state === "accepted"
            ? DUEL_TEXT.accepted
            : state === "pending"
              ? DUEL_TEXT.sent
              : busy
                ? "Enviando"
                : copied
                  ? "Link copiado"
                  : cancelNote
                    ? DUEL_TEXT.cancelled
                    : ""}
      </p>
    </>
  );
}
