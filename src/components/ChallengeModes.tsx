"use client";

import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { api } from "@/lib/account";
import { CHALLENGE_VERB, DUEL_TEXT } from "@/lib/duelTexts";
import {
  getDailyResult,
  MODE_LABEL,
  MODE_PATH,
  OPENING_STAGES,
  playDay,
  type DailyResult,
  type GameMode,
} from "@/lib/game";
import { RESCUE_SCORE } from "@/lib/stats";
import { cardView, type Invite } from "@/lib/duelCard";
import FriendChallengeButton, { CARD_FOCUS, CARD_FOOT, CARD_MAIN } from "./account/FriendChallengeButton";
import Skeleton from "./Skeleton";
import { LIME_DARKEN } from "./buttons";
import ChallengeButton from "./ChallengeButton";
import { Icon } from "./icons";
import { KANA } from "./ModeCard";
import { splitGrid } from "./ResultTiles";
import { CardKana } from "./Watermark";

const MODES = Object.keys(MODE_LABEL) as GameMode[];
/** Partida salva na conta, como o GET /api/duel-challenges devolve em `mine` */
type ServerGame = { mode: GameMode; won: boolean; score: number | null; tiles: string[] };

/** Linha de estado do cartão pelo resultado do modo (spec 19, seção 2); o convite, quando há, vem antes (FriendChallengeButton) */
export function resultLine(mode: GameMode, r: Pick<DailyResult, "won" | "score" | "grid">): string {
  if (mode === "emoji") return DUEL_TEXT.stateEmoji(r.score ?? 0); // Emoji não tem derrota: sempre os pontos
  if (!r.won || r.score == null) return DUEL_TEXT.stateLost;
  if (mode === "opening") return r.score === RESCUE_SCORE ? DUEL_TEXT.stateRescue : DUEL_TEXT.stateOpening(OPENING_STAGES[r.score - 1]);
  return DUEL_TEXT.stateClues(splitGrid(r.grid, r.won).tried);
}

/** Com convite esperando, de quanto em quanto confere se o amigo aceitou */
const POLL_MS = 4000;
const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grape";

/**
 * Os modos de hoje para desafiar, um cartão por modo (specs/login-duelo/13 e 14): modo jogado hoje mostra o botão do fim
 * de jogo (ChallengeButton: com conta, "como <nome> ✏️" e já copia o link; sem conta, pede o apelido do jeito dele);
 * modo não jogado mostra "Jogue agora" (lime) e leva para jogar; o desafio sai no fim do jogo. Usado na janela de Desafiar da tela de Amigos
 * (ChallengeDialog) e no "Chamar pro duelo" da janela Duelos (DuelInvite).
 * Com `friend` (a janela "Duelo de hoje" de um amigo da lista), os cartões são grape, lado a lado a partir de md
 * (specs/login-duelo/19-cartoes-do-duelo.md): nome grande, linha de estado (resultLine/convite), botão de 48 px e
 * "Copiar link" ou "o duelo libera depois" embaixo, com o kana da ModeCard no canto. O modo jogado manda o duelo como
 * notificação (FriendChallengeButton, 15-desafio-por-notificacao.md); sem amigo, a lista de sempre, copiando o link.
 */
export default function ChallengeModes({
  className = "",
  friend,
}: {
  className?: string;
  friend?: { id: string; name: string };
}) {
  /** Resultado de hoje de cada modo (lido do navegador ao montar) */
  const [done, setDone] = useState<Partial<
    Record<GameMode, DailyResult | null>
  > | null>(null);
  /**
   * Com amigo: em quais modos já foi desafiado hoje. Os cartões NÃO esperam por isso (no dev a consulta leva segundos e
   * a janela ficava vazia): aparecem na hora e o "Desafio enviado" entra quando a resposta chega. Se a consulta falhar,
   * um aviso discreto; enviar de novo continua seguro (o servidor recusa repetido e o botão mostra "Desafio enviado").
   */
  /** null = ainda consultando (os modos jogados mostram o Skeleton no lugar dos botões) */
  const [sent, setSent] = useState<Invite[] | null>(friend ? null : []);
  /** as suas partidas de hoje salvas na conta (spec 22, R5): "já jogou" vale em qualquer aparelho */
  const [mine, setMine] = useState<Partial<Record<GameMode, ServerGame>>>({});
  const keepMine = (list?: ServerGame[]) => list && setMine(Object.fromEntries(list.map((g) => [g.mode, g])));
  const [sentFailed, setSentFailed] = useState(false);
  /** quando veio a última resposta (os "remaining" contam a partir daí) */
  const fetchedAt = useRef(0);
  const uid = useId();
  /**
   * Convites cancelados nesta janela (modo → quando): uma consulta que saiu ANTES do cancelamento ainda traz o convite
   * "esperando"; ela não pode trazê-lo de volta (QA da spec 20: corrida com a consulta de 4 s).
   */
  const cancelledAt = useRef<Partial<Record<GameMode, number>>>({});
  const fresh = (list: Invite[], startedAt: number) =>
    list.filter((s) => !(s.status === "pending" && (cancelledAt.current[s.mode] ?? 0) >= startedAt));
  /** depois de cancelar sem o jogo aqui: o "Jogue agora" desse modo recebe o foco assim que estiver na tela */
  const [focusPlay, setFocusPlay] = useState<GameMode | null>(null);
  useEffect(
    () => setDone(Object.fromEntries(MODES.map((m) => [m, getDailyResult(m)]))),
    [],
  );
  useEffect(() => {
    if (!friend) return;
    const t0 = Date.now();
    void api<{ sent: Invite[]; mine?: ServerGame[] }>(
      `/api/duel-challenges?friend=${friend.id}&day=${playDay()}`,
    ).then((r) => {
      fetchedAt.current = Date.now();
      setSent(r.ok ? fresh(r.data.sent, t0) : []); // falhou: os botões normais e o aviso discreto
      if (r.ok) keepMine(r.data.mine);
      if (!r.ok) setSentFailed(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- o amigo é o mesmo enquanto a janela está aberta
  }, [friend?.id]);
  // voltou para a aba (ou a janela ganhou foco) com a janela aberta: o estado dos modos pode ter mudado (17)
  useEffect(() => {
    if (!friend) return;
    let last = Date.now();
    const again = () => {
      if (document.visibilityState !== "visible" || Date.now() - last < 2000) return;
      last = Date.now();
      const t0 = Date.now();
      void api<{ sent: Invite[]; mine?: ServerGame[] }>(`/api/duel-challenges?friend=${friend.id}&day=${playDay()}`).then((r) => {
        if (!r.ok) return;
        fetchedAt.current = Date.now();
        setSent(fresh(r.data.sent, t0));
        keepMine(r.data.mine);
      });
    };
    document.addEventListener("visibilitychange", again);
    window.addEventListener("focus", again);
    return () => {
      document.removeEventListener("visibilitychange", again);
      window.removeEventListener("focus", again);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- o amigo é o mesmo enquanto a janela está aberta
  }, [friend?.id]);
  // Convite esperando: confere de leve se o amigo aceitou (GET a cada 4 s, só com a aba à mostra) e para quando
  // ninguém mais está esperando (aceitou ou venceu). O botão muda sozinho para "<nome> aceitou".
  const [waitUntil, setWaitUntil] = useState(0);
  // aceitou e ainda não terminou: continua conferindo (o botão vira "Ver placar" quando ele termina), até 10 min
  const opened = useRef(Date.now());
  const pendingUntil = Math.max(
    waitUntil,
    ...(sent ?? []).map((s) => (s.status === "pending" || s.status === "accepted" ? opened.current + 10 * 60_000 : 0)),
  );
  useEffect(() => {
    if (!friend || pendingUntil <= Date.now()) return;
    const t = setInterval(() => {
      if (Date.now() > pendingUntil) return clearInterval(t);
      if (document.visibilityState !== "visible") return;
      const t0 = Date.now();
      void api<{ sent: Invite[]; mine?: ServerGame[] }>(`/api/duel-challenges?friend=${friend.id}&day=${playDay()}`).then((r) => {
        if (!r.ok) return;
        fetchedAt.current = Date.now();
        setWaitUntil(0);
        setSent(fresh(r.data.sent, t0));
        keepMine(r.data.mine);
      });
    }, POLL_MS);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- o amigo é o mesmo enquanto a janela está aberta
  }, [friend?.id, pendingUntil]);

  // o foco no "Jogue agora" não depende da ordem entre o DELETE e a consulta: tenta a cada mudança até o botão existir
  useEffect(() => {
    if (!focusPlay) return;
    const el = document.getElementById(`${uid}-${focusPlay}-play`);
    if (!el) return;
    el.focus();
    setFocusPlay(null);
  }, [focusPlay, sent, done, uid]);

  if (!done) return null;

  // sem amigo ("Chamar pro duelo" da janela Duelos): a lista de sempre, com o botão do fim de jogo
  if (!friend)
    return (
      <ul className={`grid gap-3 ${className}`}>
        {MODES.map((m) => {
          const r = done[m];
          const tiles = r ? splitGrid(r.grid, r.won).tiles : [];
          return (
            <li key={m} className="rounded-2xl border-2 border-track p-4">
              <p className="mb-2 font-display text-lg font-extrabold text-ink">{MODE_LABEL[m]}</p>
              {r && tiles.length > 0 ? (
                <ChallengeButton mode={m} won={r.won} tiles={tiles} label={`${CHALLENGE_VERB} no ${MODE_LABEL[m]}`} tone="grape" size="sm" />
              ) : (
                <Link
                  href={MODE_PATH[m]}
                  aria-label={DUEL_TEXT.playNowMode(MODE_LABEL[m])}
                  className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold ${LIME_DARKEN} ${FOCUS}`}
                >
                  Jogue agora <Icon icon={faArrowRight} className="text-xs" />
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    );

  // com amigo (janela "Duelo de hoje", specs/login-duelo/19-cartoes-do-duelo.md): cartões grape, 3 colunas a partir de md
  return (
    <div className={className}>
      <ul className="grid gap-3 lg:grid-cols-3">
        {MODES.map((m) => {
          // o resultado deste aparelho ou, logado, a partida salva na conta (outro aparelho: spec 22, R5)
          const saved = mine[m];
          const r: DailyResult | null | undefined = done[m] ?? (saved && { day: playDay(), won: saved.won, score: saved.score, grid: saved.tiles.join("") });
          const tiles = r ? splitGrid(r.grid, r.won).tiles : [];
          const nameId = `${uid}-${m}-name`;
          const stateId = `${uid}-${m}-state`;
          const playId = `${uid}-${m}-play`;
          const hasGame = !!r && tiles.length > 0;
          const invite = sent?.find((s) => s.mode === m);
          // o convite do servidor vale mais que o jogo deste aparelho (spec 20): sem jogo aqui, o convite aparece igual
          const view = cardView(hasGame, invite, sent === null);
          return (
            <li key={m} className="flex">
              <section
                aria-labelledby={nameId}
                aria-describedby={stateId}
                // overflow-clip, não hidden: o cartão não vira área de rolagem, então nenhum foco o rola por dentro
                // (QA 01/12: "Enviar duelo" → o título cortado 8 px). O kanji fica numa camada do tamanho do cartão.
                className="relative isolate flex w-full flex-col overflow-clip rounded-3xl bg-grape p-4 text-white shadow-pop"
              >
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-clip rounded-3xl">
                  <CardKana text={KANA[m]} />
                </span>
                <h3 id={nameId} className="font-display text-2xl leading-tight font-extrabold text-white">
                  {MODE_LABEL[m]}
                </h3>
                {view === "loading" ? (
                  // o estado ainda não chegou: a linha, o botão e o link no lugar, sem "Enviar duelo" falso
                  <div role="status" aria-label="Carregando" className="flex flex-1 flex-col">
                    <span id={stateId} className="mt-1 flex min-h-[2lh] items-start text-sm">
                      <Skeleton className="mt-1 h-3.5 w-3/4 opacity-30" />
                    </span>
                    <div className="mt-auto pt-4">
                      <Skeleton className="h-12 opacity-30" />
                      <span className={CARD_FOOT}>
                        <Skeleton className="h-3.5 w-24 opacity-30" />
                      </span>
                    </div>
                  </div>
                ) : view === "duel" ? (
                  <FriendChallengeButton
                    friend={friend}
                    mode={m}
                    tiles={tiles}
                    won={!!r?.won}
                    hasGame={hasGame}
                    invite={invite}
                    stateId={stateId}
                    resultLine={r ? resultLine(m, r) : DUEL_TEXT.stateNotPlayed}
                    onPending={(sec) => setWaitUntil(Date.now() + sec * 1000)}
                    onCancelled={() => {
                      // o convite saiu: sem jogo aqui, o cartão volta a "não jogou aqui" (e o foco vai para o "Jogue agora")
                      cancelledAt.current[m] = Date.now();
                      setSent((list) => list?.filter((s) => s.mode !== m) ?? list);
                      if (!hasGame) setFocusPlay(m);
                    }}
                  />
                ) : (
                  <>
                    <p id={stateId} className="mt-1 min-h-[2lh] text-sm text-lavender">
                      {DUEL_TEXT.stateNotPlayed}
                    </p>
                    <div className="mt-auto pt-4">
                      <Link
                        id={playId}
                        href={MODE_PATH[m]}
                        // não jogado: o lime que escurece (LIME_DARKEN); o duelo sai depois de jogar
                        aria-label={DUEL_TEXT.playNowMode(MODE_LABEL[m])}
                        // justify-center: sem ele, as 2 colunas da grade esticam no cartão largo (celular) e a seta vai para o canto
                        className={`${CARD_MAIN} grid-flow-col justify-center gap-2 ${LIME_DARKEN} ${CARD_FOCUS}`}
                      >
                        Jogue agora <Icon icon={faArrowRight} className="text-xs" />
                      </Link>
                      <p className={`${CARD_FOOT} text-lavender`}>{DUEL_TEXT.unlocksLater}</p>
                    </div>
                  </>
                )}
              </section>
            </li>
          );
        })}
      </ul>
      {sentFailed && (
        <p role="status" className="mt-3 text-xs text-muted">
          Não deu para conferir os desafios que você já mandou hoje. Se mandar de novo, o site avisa.
        </p>
      )}
    </div>
  );
}
