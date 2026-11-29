// Cancelar o convite de duelo (specs/login-duelo/20-convite-rapido-e-cancelar.md, B; C4, C6, C7, C8, C9).
// Usa o banco do npm run dev (.env.development.local, o branch de teste); sem ele, avisa e pula. Cria contas de teste
// e apaga no fim. Sem Redis aqui (a trava é soltada pelo mesmo kv() do aceite): só o banco. Uso: npm test
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createRequire, register } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const req = createRequire(`${root}/package.json`);
(await import(pathToFileURL(req.resolve("@next/env")).href)).default.loadEnvConfig(root, true, { info() {}, error() {} });
if (!process.env.DATABASE_URL) {
  console.log("check-cancel: pulado (sem o banco do dev)");
  process.exit(0);
}
delete process.env.KV_REDIS_URL; // o teste não mexe no Redis
delete process.env.DUEL_INVITE_SECONDS;
register("./ts-alias-hooks.mjs", import.meta.url);
const { rows } = await import("../src/lib/db.ts");
const { dailyNumber } = await import("../src/lib/game.ts");
const { cancelDuelChallenge, sendDuelChallenge, acceptDuelChallenge } = await import("../src/lib/duelChallenges.ts");

const tag = randomBytes(3).toString("hex");
const day = dailyNumber();
const ids = [];
async function user(handle) {
  const [{ id }] = await rows("INSERT INTO users (name, handle) VALUES ($1, $2) RETURNING id", [`Cancelar ${tag}`, handle]);
  ids.push(id);
  return id;
}
const friends = (a, b) => rows("INSERT INTO friendships (user_id, friend_id, status) VALUES ($1, $2, 'accepted'), ($2, $1, 'accepted')", [a, b]);
/** a partida de quem desafia (o convite exige) e o convite mandado como o site manda */
async function invite(from, to, mode, duelId) {
  await rows(
    "INSERT INTO link_duels (duel_id, user_id, role, mode, day, nick, moves, result) VALUES ($1, $2, 'challenger', $3, $4, 'Teste', '[]', $5) ON CONFLICT DO NOTHING",
    [duelId, from, mode, day, JSON.stringify({ won: true, score: 1, tiles: ["🟩"] })],
  );
  return sendDuelChallenge(from, to, mode, day, duelId);
}
const pending = (from, to, mode) =>
  rows("SELECT 1 FROM notifications WHERE user_id = $1 AND actor_id = $2 AND type = 'duel_challenge' AND mode = $3 AND day = $4", [to, from, mode, day]);
const id10 = (s) => `${s}${tag}zzzzzzzzzz`.slice(0, 10);

let n = 0;
const ok = async (name, fn) => {
  await fn();
  n++;
  console.log(`  ok ${name}`);
};

try {
  const [a, b, c] = [await user(`cc_${tag}_a`), await user(`cc_${tag}_b`), await user(`cc_${tag}_c`)];
  await friends(a, b);
  await friends(c, b);

  await ok("cancelado: some para o amigo, a partida fica e dá para mandar de novo na hora", async () => {
    assert.equal((await invite(a, b, "emoji", id10("e"))).out, "sent");
    assert.equal(await cancelDuelChallenge(a, b, "emoji", day), "ok");
    assert.equal((await pending(a, b, "emoji")).length, 0);
    assert.equal((await rows("SELECT 1 FROM link_duels WHERE duel_id = $1 AND user_id = $2", [id10("e"), a])).length, 1);
    assert.equal((await invite(a, b, "emoji", id10("e"))).out, "sent"); // sem "pending"
  });
  await ok("aceito: não cancela (accepted) e o convite fica", async () => {
    assert.equal((await invite(a, b, "opening", id10("o"))).out, "sent");
    assert.equal(await acceptDuelChallenge(b, id10("o")), "ok");
    assert.equal(await cancelDuelChallenge(a, b, "opening", day), "accepted");
    assert.equal((await pending(a, b, "opening")).length, 1);
  });
  await ok("inexistente: not_found (nunca mandado, ou cancelado de novo)", async () => {
    assert.equal(await cancelDuelChallenge(a, b, "pistas", day), "not_found");
    assert.equal(await cancelDuelChallenge(a, b, "emoji", day - 1), "not_found");
  });
  await ok("de outra pessoa: só cancela o próprio (o convite de A para B fica)", async () => {
    assert.equal((await invite(a, b, "pistas", id10("p"))).out, "sent");
    assert.equal(await cancelDuelChallenge(c, b, "pistas", day), "not_found"); // C cancelando "para B": não é dele
    assert.equal(await cancelDuelChallenge(b, a, "pistas", day), "not_found"); // B (quem recebeu) não cancela
    assert.equal((await pending(a, b, "pistas")).length, 1);
  });
} finally {
  if (ids.length) await rows("DELETE FROM users WHERE id = ANY($1::uuid[])", [ids]);
}
console.log(`check-cancel: ${n} testes ok`);
process.exit(0);
