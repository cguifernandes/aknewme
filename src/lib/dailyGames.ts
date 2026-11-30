import { rows } from "./db";
import { closePendingInvites, type SavedGame } from "./duelChallenges";
import { dailyNumber, type GameMode } from "./game";
import { parseMoves, replay, sameResult, type Move, type Replayed } from "./replay";

// Partida do dia salva na conta (specs/login-duelo/22-partida-salva-na-conta.md, migração 012). Só com conta, só do
// desafio do dia (±1 dia de fuso), uma por conta, modo e dia (a primeira vale). O servidor refaz a partida com as
// jogadas (replay) e grava o recalculado. Ao salvar, fecha os convites esperando daquele modo e dia (R3).
// Guarda de 60 dias: quem grava apaga as partidas mais velhas de todo mundo (consulta no índice de finished_at), como
// as notificações de 30 dias. Sem cron.

export const KEEP_DAYS = 60;
const MODES: GameMode[] = ["emoji", "opening", "pistas"];

export type CheckedGame =
  | { ok: true; mode: GameMode; day: number; moves: Move[]; result: Replayed }
  | { ok: false; status: 400 | 409 | 410; error: "invalid" | "expired" | "invalid_moves" | "mismatch" };

/**
 * Confere a partida que o navegador mandou, como o servidor grava: modo válido, desafio do dia (±1), jogadas que
 * formam uma partida completa (replay) e placar que bate com o recalculado. Arquivo, outro dia, sem jogadas ou placar
 * adulterado: recusa (spec 22, C10).
 */
export function checkGame(mode: unknown, day: unknown, rawMoves: unknown, claimed: unknown, today = dailyNumber()): CheckedGame {
  if (!MODES.includes(mode as GameMode)) return { ok: false, status: 400, error: "invalid" };
  if (!Number.isInteger(day) || Math.abs((day as number) - today) > 1) return { ok: false, status: 410, error: "expired" };
  const m = mode as GameMode;
  const moves = parseMoves(m, rawMoves);
  const result = moves && replay(m, day as number, moves);
  if (!moves || !result) return { ok: false, status: 400, error: "invalid_moves" };
  const c = claimed as { won?: unknown; score?: unknown } | undefined;
  if (!c || typeof c !== "object" || !sameResult(result, { won: c.won, score: c.score })) return { ok: false, status: 409, error: "mismatch" };
  return { ok: true, mode: m, day: day as number, moves, result };
}

/**
 * Grava a partida (já conferida por checkGame) de `me`. "exists": já havia uma desse modo e dia (outro aparelho): a
 * primeira fica e só ela fecha convites. Ao gravar, fecha os convites esperando desse modo e dia (R3).
 */
export async function saveDailyGame(me: string, mode: GameMode, day: number, moves: Move[], result: SavedGame["result"]): Promise<"saved" | "exists"> {
  await rows(`DELETE FROM daily_games WHERE finished_at < now() - interval '${KEEP_DAYS} days'`);
  const made = await rows(
    `INSERT INTO daily_games (user_id, mode, day, moves, result) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (user_id, mode, day) DO NOTHING RETURNING 1`,
    [me, mode, day, JSON.stringify(moves), JSON.stringify({ won: result.won, score: result.score, tiles: result.tiles })],
  );
  if (!made.length) return "exists";
  await closePendingInvites(me, mode, day, { moves, result });
  return "saved";
}

/** As partidas salvas de `me` no dia (a janela do duelo decide "já jogou" por elas: R5) */
export async function dailyGamesOf(me: string, day: number) {
  return rows<{ mode: GameMode; result: SavedGame["result"] }>("SELECT mode, result FROM daily_games WHERE user_id = $1 AND day = $2", [me, day]);
}

/** A partida salva de `me` num modo e dia (para virar a partida de quem desafia sem as jogadas no aparelho) */
export async function dailyGameOf(me: string, mode: GameMode, day: number): Promise<SavedGame | null> {
  const [g] = await rows<SavedGame>("SELECT moves, result FROM daily_games WHERE user_id = $1 AND mode = $2 AND day = $3", [me, mode, day]);
  return g ?? null;
}
