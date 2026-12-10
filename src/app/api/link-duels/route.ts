import { createClient } from "redis";
import { cleanNick, DUEL_ID, DUEL_TILES } from "@/lib/challenge";
import { notifyAnswered } from "@/lib/duelChallenges";
import { dailyNumber } from "@/lib/game";
import { listLinkDuels, saveLinkDuel, type LinkDuelItem } from "@/lib/linkDuels";
import { checkGame, saveDailyGame } from "@/lib/dailyGames";
import { fail, json, readJson, requireUser, safe } from "@/lib/session";

// Duelos por link na conta (specs/login-duelo/14-duelos-na-conta-e-paginacao.md).
// POST { mode, day, moves, claimed, daily: true }: só a partida do dia, na conta (spec 22, daily_games): 201, ou 409 exists.
// POST { id, role: "challenger" | "responder", mode, day, moves, claimed: { won, score }, nick, player, rival?, daily? }:
//   o servidor refaz a partida com as jogadas (src/lib/replay.ts) e grava só o recalculado. Se o placar que o navegador
//   diz não bate, 409 mismatch e nada é gravado (vale para quem desafia e para quem responde). Só o desafio de hoje
//   (±1 dia de fuso), uma vez por duelo: 409 exists. Duelo contra si mesmo: 409 self.
// GET: os duelos de quem está logado (60 dias), para a janela "Duelos" (igual em qualquer aparelho). Quem respondeu sem
//   conta vem das respostas do Redis (as mesmas do duelo de hoje), sem repetir quem já está na conta.

const REDIS_URL = process.env.KV_REDIS_URL;
const redis = createClient({ url: REDIS_URL }).on("error", console.error);

export const POST = safe(async (req: Request) => {
  const me = await requireUser(req, "duels");
  if (me instanceof Response) return me;
  const b = await readJson(req);
  const id = b?.id;
  const role = b?.role;
  const nick = typeof b?.nick === "string" ? cleanNick(b.nick) : "";
  const player = typeof b?.player === "string" && DUEL_ID.test(b.player) ? b.player : null;
  // só a partida do dia (spec 22): sem duelo
  const gameOnly = id === undefined && role === undefined;
  if (!gameOnly && (typeof id !== "string" || !DUEL_ID.test(id) || (role !== "challenger" && role !== "responder") || !nick))
    return fail(400, "invalid");
  const g = checkGame(b?.mode, b?.day, b?.moves, b?.claimed);
  if (!g.ok) return fail(g.status, g.error);
  const { mode, day, moves, result } = g;
  // a partida terminou com a conta aberta (o navegador manda daily: true só nesse caso; jogada sem conta nunca sobe)
  const daily = b?.daily === true || gameOnly;
  if (gameOnly) {
    const saved = await saveDailyGame(me.id, mode, day, moves, result);
    return saved === "saved" ? json({ result }, 201) : fail(409, "exists");
  }
  // quem respondeu: quem desafiou, como veio no link (só vale se o desafiante não tem conta; com conta, vale a linha dele)
  const r = b?.rival as { nick?: unknown; tiles?: unknown; won?: unknown } | undefined;
  const rivalTiles = Array.isArray(r?.tiles) ? r!.tiles.filter((t): t is string => typeof t === "string" && DUEL_TILES.has(t)).slice(0, 10) : [];
  const rivalNick = typeof r?.nick === "string" ? cleanNick(r.nick) : "";
  const rival = role === "responder" && rivalNick && rivalTiles.length && typeof r?.won === "boolean" ? { nick: rivalNick, tiles: rivalTiles, won: r.won } : null;
  const out = await saveLinkDuel(me.id, { duelId: id as string, role: role as "challenger" | "responder", mode, day, player, nick, moves, result, rival });
  // respondeu um desafio que chegou por notificação: quem desafiou é avisado (15-desafio-por-notificacao.md)
  if (out === "saved" && role === "responder") await notifyAnswered(me.id, id as string);
  // na mesma chamada, a partida do dia (R7); depois do duelo, para o fechamento automático (R3) não pegar este mesmo duelo
  if (daily) await saveDailyGame(me.id, mode, day, moves, result);
  if (out !== "saved") return fail(409, out);
  return json({ result }, 201);
});

type RedisAnswer = { player?: string; nick: string; tiles?: string[]; won?: boolean; t: number };

export const GET = safe(async (req: Request) => {
  const me = await requireUser(req, "duels");
  if (me instanceof Response) return me;
  const { items, open } = await listLinkDuels(me.id, dailyNumber());
  // quem respondeu sem conta aos seus desafios: as respostas do Redis (some em 14 dias, como antes)
  if (REDIS_URL && open.length) {
    if (!redis.isOpen) await redis.connect();
    for (const o of open) {
      const all = Object.values(await redis.hGetAll(`duel:${o.duelId}`));
      for (const v of all) {
        let a: RedisAnswer;
        try {
          a = JSON.parse(v);
        } catch {
          continue;
        }
        if (!a.tiles || typeof a.won !== "boolean" || (a.player && o.skip.includes(a.player))) continue;
        items.push({ duelId: o.duelId, mode: o.mode, day: o.day, t: a.t, role: "challenger", me: o.me, rival: { nick: a.nick, tiles: a.tiles, won: a.won, account: null, player: a.player ?? null, image: null } } satisfies LinkDuelItem);
      }
    }
  }
  items.sort((a, b) => b.day - a.day || b.t - a.t);
  return json({ items });
});
