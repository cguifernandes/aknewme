// Versão das notificações (specs/login-duelo/21-aviso-leve-3s.md, C4, C7, C9): toda escrita que a pessoa precisa ver
// aumenta a versão dela; a consulta de versão tem limite próprio e não toca no banco. Usa um Redis falso (em memória) e o
// banco do npm run dev (.env.development.local); sem o banco, testa só a parte sem banco. Uso: npm test
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire, register } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const req = createRequire(`${root}/package.json`);
(await import(pathToFileURL(req.resolve("@next/env")).href)).default.loadEnvConfig(root, true, { info() {}, error() {} });
delete process.env.KV_REDIS_URL; // nada no Redis de verdade: o falso abaixo
delete process.env.DUEL_INVITE_SECONDS;
register("./ts-alias-hooks.mjs", import.meta.url);
const { bumpNotifications, readVersion, setVersionStore, versionKey, VERSION_LIMIT } = await import("../src/lib/notifyVersion.ts");

/** Redis falso: só o que a versão usa (multi com incr, expire, get) */
const store = new Map();
const fake = {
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
};
const v = (id) => store.get(versionKey(id)) ?? 0;

let n = 0;
const ok = async (name, fn) => {
  await fn();
  n++;
  console.log(`  ok ${name}`);
};

await ok("sem Redis: { v: null } e o aumento não falha", async () => {
  setVersionStore(null);
  assert.deepEqual(await readVersion("x"), { v: null });
  await bumpNotifications("x");
});
setVersionStore(fake);
await ok("versão começa em 0, sobe 1 por aumento (sem repetir ids) e o limite é 90/min por usuário", async () => {
  const id = `t-${randomBytes(3).toString("hex")}`;
  assert.deepEqual(await readVersion(id), { v: "0" });
  await bumpNotifications([id, id, null]);
  assert.deepEqual(await readVersion(id), { v: "1" });
  for (let i = 3; i < VERSION_LIMIT; i++) await readVersion(id); // 2 já feitas: chega a VERSION_LIMIT - 1
  assert.notEqual(await readVersion(id), "limited"); // a 90ª ainda passa
  assert.equal(await readVersion(id), "limited"); // a 91ª não
});
await ok("a rota de versão não vai ao banco (sem requireUser, userById, rows ou db)", async () => {
  const src = readFileSync(`${root}/src/app/api/notifications/version/route.ts`, "utf8").replace(/\/\/.*$/gm, "");
  for (const bad of ["requireUser", "userById", "rows(", "@/lib/db", "@/lib/users"]) assert.ok(!src.includes(bad), bad);
  const lib = readFileSync(`${root}/src/lib/notifyVersion.ts`, "utf8").replace(/\/\/.*$/gm, "");
  assert.ok(!lib.includes("./db"));
});

if (!process.env.DATABASE_URL) {
  console.log(`check-notifv: ${n} testes ok (pulou os do banco: sem o banco do dev)`);
  process.exit(0);
}
const { rows } = await import("../src/lib/db.ts");
const { dailyNumber } = await import("../src/lib/game.ts");
const { notify, dropNotifications } = await import("../src/lib/notifications.ts");
const { requestFriend, acceptFriend, declineFriend, removeFriend, friendPageOf } = await import("../src/lib/friends.ts");
const { sendDuelChallenge, cancelDuelChallenge, acceptDuelChallenge, notifyAnswered, closeInvitesBetween } = await import("../src/lib/duelChallenges.ts");

const tag = randomBytes(3).toString("hex");
const day = dailyNumber();
const ids = [];
async function user(handle) {
  const [{ id }] = await rows("INSERT INTO users (name, handle) VALUES ($1, $2) RETURNING id", [`Versao ${tag}`, handle]);
  ids.push(id);
  return id;
}
const challenger = (from, mode, duelId) =>
  rows("INSERT INTO link_duels (duel_id, user_id, role, mode, day, nick, moves, result) VALUES ($1, $2, 'challenger', $3, $4, 'Teste', '[]', $5)", [
    duelId, from, mode, day, JSON.stringify({ won: true, score: 1, tiles: ["🟩"] }),
  ]);
const id10 = (s) => `${s}${tag}zzzzzzzzzz`.slice(0, 10);
/** a versão de `who` subiu exatamente 1 com `fn` */
async function bumps(who, fn) {
  const before = v(who);
  await fn();
  assert.equal(v(who), before + 1);
}

try {
  const [a, b] = [await user(`nv_${tag}_a`), await user(`nv_${tag}_b`)];
  await rows("INSERT INTO friendships (user_id, friend_id, status) VALUES ($1, $2, 'accepted'), ($2, $1, 'accepted')", [a, b]);

  await ok("pedido de amizade (notify) e pedido respondido (dropNotifications) aumentam a versão de quem recebe", async () => {
    await bumps(b, () => notify(b, "friend_request", a));
    await bumps(b, () => dropNotifications(b, "friend_request", a));
    const before = v(b);
    await dropNotifications(b, "friend_request", a); // nada para apagar: não aumenta
    assert.equal(v(b), before);
  });
  await ok("convite enviado e cancelado aumentam a versão do amigo", async () => {
    await challenger(a, "emoji", id10("e"));
    await bumps(b, async () => assert.equal((await sendDuelChallenge(a, b, "emoji", day, id10("e"))).out, "sent"));
    await bumps(b, async () => assert.equal(await cancelDuelChallenge(a, b, "emoji", day), "ok"));
  });
  await ok("convite aceito aumenta a versão de quem aceitou; \"respondeu\" aumenta a de quem mandou", async () => {
    await challenger(a, "opening", id10("o"));
    await sendDuelChallenge(a, b, "opening", day, id10("o"));
    await bumps(b, async () => assert.equal(await acceptDuelChallenge(b, id10("o")), "ok"));
    await bumps(a, () => notifyAnswered(b, id10("o")));
  });
  await ok("remover amigo (closeInvitesBetween) aumenta a versão de quem tinha convite aberto", async () => {
    await challenger(a, "pistas", id10("p"));
    await sendDuelChallenge(a, b, "pistas", day, id10("p"));
    await bumps(b, () => closeInvitesBetween(a, b));
  });
  await ok("amizade (spec 10): enviar, aceitar, recusar, cancelar e remover aumentam a versão dos DOIS", async () => {
    const [p, q] = [await user(`nv_${tag}_p`), await user(`nv_${tag}_q`)];
    const both = async (fn) => {
      const [vp, vq] = [v(p), v(q)];
      await fn();
      assert.ok(v(p) > vp && v(q) > vq, "a versão dos dois tem de subir");
    };
    await both(async () => assert.equal(await requestFriend(p, `nv_${tag}_q`), "sent")); // enviar
    await both(async () => assert.equal(await declineFriend(q, p), true)); // recusar
    await requestFriend(p, `nv_${tag}_q`);
    await both(() => removeFriend(p, q)); // cancelar o pedido
    await requestFriend(p, `nv_${tag}_q`);
    await both(async () => assert.equal(await acceptFriend(q, p), true)); // aceitar
    await both(() => removeFriend(q, p)); // remover amigo (sem aviso criado nem apagado)
  });
  await ok("aceitar leva à página de \"Seus amigos\" onde o novo amigo está (10 por página, por @)", async () => {
    const hub = await user(`nv_${tag}_hub`);
    const made = [];
    for (let i = 0; i < 11; i++) made.push(await user(`nv_${tag}_f${String(i).padStart(2, "0")}`));
    for (const id of made) await rows("INSERT INTO friendships (user_id, friend_id, status) VALUES ($1, $2, 'accepted'), ($2, $1, 'accepted')", [hub, id]);
    assert.equal(await friendPageOf(hub, made[0]), 1);
    assert.equal(await friendPageOf(hub, made[10]), 2); // o 11º (por @) fica na página 2
  });
} finally {
  if (ids.length) await rows("DELETE FROM users WHERE id = ANY($1::uuid[])", [ids]);
}
console.log(`check-notifv: ${n} testes ok`);
process.exit(0);
