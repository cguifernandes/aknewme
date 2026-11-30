// Partida do dia salva na conta (specs/login-duelo/22-partida-salva-na-conta.md, C1, C3, C4, C5/R4, C7, C9, C10, C11).
// Usa o banco do npm run dev (.env.development.local, o branch de teste, com a migração 012); sem ele, testa só a
// conferência (C10). Redis falso: nada no Redis de verdade. Cria contas de teste e apaga no fim. Uso: npm test
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createRequire, register } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const req = createRequire(`${root}/package.json`);
(await import(pathToFileURL(req.resolve("@next/env")).href)).default.loadEnvConfig(root, true, { info() {}, error() {} });
delete process.env.KV_REDIS_URL;
delete process.env.DUEL_INVITE_SECONDS;
register("./ts-alias-hooks.mjs", import.meta.url);
const { checkGame } = await import("../src/lib/dailyGames.ts");
const { dailyNumber, dailyAnimes } = await import("../src/lib/game.ts");
const { setVersionStore } = await import("../src/lib/notifyVersion.ts");

const store = new Map();
setVersionStore({
  multi() {
    const ops = [];
    const m = {
      incr: (k) => (ops.push(() => store.set(k, (store.get(k) ?? 0) + 1).get(k)), m),
      expire: () => (ops.push(() => 1), m),
      get: (k) => (ops.push(() => (store.has(k) ? String(store.get(k)) : null)), m),
      exec: async () => ops.map((f) => f()),
    };
    return m;
  },
});

const today = dailyNumber();
const g = (a) => ({ t: "guess", g: a.title });
/** Pistas de hoje acertada com 2 pistas: { moves, claimed } */
const pistas = (day = today) => ({ moves: [{ t: "reveal" }, g(dailyAnimes("pistas", day)[0])], claimed: { won: true, score: 4 } });
const opening = () => ({ moves: [g(dailyAnimes("opening", today)[0])], claimed: { won: true, score: 1 } });

let n = 0;
const ok = async (name, fn) => {
  await fn();
  n++;
  console.log(`  ok ${name}`);
};

await ok("C10: outro dia (fora de ±1), sem jogadas, jogadas incompletas e placar adulterado não passam", async () => {
  const p = pistas();
  assert.equal(checkGame("pistas", today, p.moves, p.claimed).ok, true);
  assert.equal(checkGame("pistas", today - 2, pistas(today - 2).moves, p.claimed).error, "expired"); // arquivo/outro dia
  assert.equal(checkGame("pistas", today, undefined, p.claimed).error, "invalid_moves"); // sem jogadas
  assert.equal(checkGame("pistas", today, [{ t: "reveal" }], p.claimed).error, "invalid_moves"); // não terminou
  assert.equal(checkGame("pistas", today, p.moves, { won: true, score: 5 }).error, "mismatch"); // adulterado
  assert.equal(checkGame("xadrez", today, p.moves, p.claimed).error, "invalid");
});

if (!process.env.DATABASE_URL) {
  console.log(`check-dailygame: ${n} testes ok (pulou os do banco: sem o banco do dev)`);
  process.exit(0);
}
const { rows } = await import("../src/lib/db.ts");
const { saveDailyGame } = await import("../src/lib/dailyGames.ts");
const { sendDuelChallenge } = await import("../src/lib/duelChallenges.ts");
const { listNotifications } = await import("../src/lib/notifications.ts");

const tag = randomBytes(3).toString("hex");
const ids = [];
async function user(handle) {
  const [{ id }] = await rows("INSERT INTO users (name, handle) VALUES ($1, $2) RETURNING id", [`Partida ${tag}`, handle]);
  ids.push(id);
  return id;
}
const friends = (a, b) => rows("INSERT INTO friendships (user_id, friend_id, status) VALUES ($1, $2, 'accepted'), ($2, $1, 'accepted')", [a, b]);
/** grava a partida conferida, como a rota grava */
async function save(who, mode, game) {
  const c = checkGame(mode, today, game.moves, game.claimed);
  assert.equal(c.ok, true);
  return saveDailyGame(who, mode, today, c.moves, c.result);
}
async function challengerGame(from, mode, duelId) {
  const p = mode === "pistas" ? pistas() : opening();
  const c = checkGame(mode, today, p.moves, p.claimed);
  await rows("INSERT INTO link_duels (duel_id, user_id, role, mode, day, nick, moves, result) VALUES ($1, $2, 'challenger', $3, $4, 'Teste', $5, $6)", [
    duelId, from, mode, today, JSON.stringify(c.moves), JSON.stringify(c.result),
  ]);
}
const ver = (id) => store.get(`notifv:${id}`) ?? 0;
const id10 = (s) => `${s}${tag}zzzzzzzzzz`.slice(0, 10);
const notes = (to, type) => rows("SELECT actor_id, read_at, duel_id FROM notifications WHERE user_id = $1 AND type = $2", [to, type]);

try {
  const [a, b, c] = [await user(`dg_${tag}_a`), await user(`dg_${tag}_b`), await user(`dg_${tag}_c`)];
  await friends(a, b);
  await friends(c, b);

  await ok("C1: salva uma vez por conta, modo e dia; a 2ª (outro aparelho) não troca a 1ª", async () => {
    assert.equal(await save(a, "opening", opening()), "saved");
    assert.equal(await save(a, "opening", opening()), "exists");
    assert.equal((await rows("SELECT 1 FROM daily_games WHERE user_id = $1 AND mode = 'opening'", [a])).length, 1);
  });

  await ok("C3/C9 (R2): convite para quem já jogou fecha na hora: sem convite, placar dos dois, aviso só para quem mandou", async () => {
    await save(b, "pistas", pistas());
    await challengerGame(a, "pistas", id10("r2"));
    const [va, vb] = [ver(a), ver(b)];
    assert.equal((await sendDuelChallenge(a, b, "pistas", today, id10("r2"))).out, "answered");
    assert.ok(ver(a) > va && ver(b) > vb, "a versão (spec 21) aumenta para os dois");
    assert.equal((await rows("SELECT 1 FROM notifications WHERE user_id = $1 AND type = 'duel_challenge' AND mode = 'pistas'", [b])).length, 0);
    assert.equal((await rows("SELECT 1 FROM link_duels WHERE duel_id = $1 AND user_id = $2 AND role = 'responder'", [id10("r2"), b])).length, 1);
    const ans = await notes(a, "duel_answered");
    assert.equal(ans.length, 1);
    assert.equal(ans[0].read_at, null); // quem mandou: não lido (bolinha e toast)
    const closed = await notes(b, "duel_closed");
    assert.equal(closed.length, 1);
    assert.notEqual(closed[0].read_at, null); // quem recebeu: já lido, sem bolinha nova
  });

  await ok("C4 (R3): convites pendentes de 2 remetentes fecham quando a pessoa salva a partida pela home", async () => {
    await challengerGame(a, "opening", id10("r3a"));
    await challengerGame(c, "opening", id10("r3c"));
    assert.equal((await sendDuelChallenge(a, b, "opening", today, id10("r3a"))).out, "sent");
    assert.equal((await sendDuelChallenge(c, b, "opening", today, id10("r3c"))).out, "sent");
    const before = (await listNotifications(b)).items.filter((x) => x.type === "duel_challenge");
    assert.equal(before.length, 2); // pendentes no cartão
    const [va, vb, vc] = [ver(a), ver(b), ver(c)];
    assert.equal(await save(b, "opening", opening()), "saved");
    assert.ok(ver(a) > va && ver(b) > vb && ver(c) > vc, "a versão (spec 21) aumenta para os remetentes e para quem salvou");
    const pending = await rows("SELECT 1 FROM notifications WHERE user_id = $1 AND type = 'duel_challenge' AND mode = 'opening' AND accepted_at IS NULL", [b]);
    assert.equal(pending.length, 0);
    for (const [from, d] of [[a, id10("r3a")], [c, id10("r3c")]]) {
      assert.equal((await rows("SELECT 1 FROM link_duels WHERE duel_id = $1 AND user_id = $2 AND role = 'responder'", [d, b])).length, 1);
      assert.ok((await notes(from, "duel_answered")).some((x) => x.duel_id === d));
    }
    assert.equal((await listNotifications(b)).items.filter((x) => x.type === "duel_challenge").length, 0); // sai do cartão
  });

  await ok("C5 (R4): o cartão não mostra convite de modo já salvo, mesmo se o convite ficou no banco", async () => {
    // convite \"esquecido\" (inserido direto) de um modo que b já salvou: o servidor filtra
    await rows("INSERT INTO notifications (user_id, type, actor_id, mode, day, duel_id, expires_at) VALUES ($1, 'duel_challenge', $2, 'pistas', $3, $4, now() + interval '1 hour')", [b, c, today, id10("r4")]);
    assert.equal((await listNotifications(b)).items.some((x) => x.type === "duel_challenge" && x.duel?.mode === "pistas"), false);
  });

  await ok("C11: partidas com mais de 60 dias são apagadas na próxima gravação", async () => {
    await rows("INSERT INTO daily_games (user_id, mode, day, moves, result, finished_at) VALUES ($1, 'emoji', $2, '[]', '{}', now() - interval '61 days')", [c, today - 61]);
    await rows("INSERT INTO daily_games (user_id, mode, day, moves, result, finished_at) VALUES ($1, 'emoji', $2, '[]', '{}', now() - interval '59 days')", [c, today - 59]);
    await save(a, "pistas", pistas()); // qualquer gravação limpa
    const left = await rows("SELECT day FROM daily_games WHERE user_id = $1 AND mode = 'emoji'", [c]);
    assert.deepEqual(left.map((r) => r.day), [today - 59]);
  });

  await ok("C7: excluir a conta apaga as partidas salvas", async () => {
    const d = await user(`dg_${tag}_d`);
    await save(d, "pistas", pistas());
    await rows("DELETE FROM users WHERE id = $1", [d]);
    assert.equal((await rows("SELECT 1 FROM daily_games WHERE user_id = $1", [d])).length, 0);
  });
} finally {
  if (ids.length) await rows("DELETE FROM users WHERE id = ANY($1::uuid[])", [ids]);
}
console.log(`check-dailygame: ${n} testes ok`);
process.exit(0);
