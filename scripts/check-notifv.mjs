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

await ok("QA da bolinha (spec 11): /friends nunca marca convite de duelo ao chegar; o resto que não pede ação, sim", async () => {
  const { readOnFriends } = await import("../src/lib/notify.ts");
  const n = (type, extra = {}) => ({ id: "x", type, actor: { id: "a", handle: "a", name: "A", image: null }, room: null, duel: null, createdAt: "", read: false, ...extra });
  assert.equal(readOnFriends(n("duel_challenge")), false); // sem link (href /friends): continua na bolinha (N2)
  assert.equal(readOnFriends(n("duel_challenge", { duel: { id: "d", mode: "emoji", day: 1, href: "/duel?x", expiresAt: null } })), false);
  for (const t of ["friend_request", "friend_accepted", "duel_answered", "duel_closed"]) assert.equal(readOnFriends(n(t)), true, t);
});
await ok("QA da bolinha (spec 11): POST /api/notifications só aceita all, friends, um id ou answered:<uuid>", async () => {
  const { readTarget } = await import("../src/lib/notifications.ts");
  const uuid = "11111111-2222-4333-8444-555555555555";
  assert.deepEqual(readTarget("all"), { kind: "all" });
  assert.deepEqual(readTarget("friends"), { kind: "friends" });
  assert.deepEqual(readTarget(uuid), { kind: "id", id: uuid });
  assert.deepEqual(readTarget(`answered:${uuid}`), { kind: "answered", rival: uuid });
  for (const bad of ["answered:", "answered:nao-e-uuid", "qualquer-coisa", "friends ", "", " all", null, 3, {}]) assert.equal(readTarget(bad), null, String(bad));
});

await ok("reteste da bolinha (spec 11): com /friends aberto, o GET que volta antes do POST não faz a bolinha subir", async () => {
  const { applyFriendsRead } = await import("../src/lib/notify.ts");
  const actor = { id: "a", handle: "a", name: "A", image: null };
  const n = (i, type, extra = {}) => ({ id: String(i), type, actor, room: null, duel: null, createdAt: "", read: false, ...extra });
  const future = new Date(Date.now() + 3_600_000).toISOString();
  // o servidor ainda diz 28 não lidos; a lista traz os 20 mais novos: 19 "respondeu" e 1 convite vivo
  const items = [n(0, "duel_challenge", { duel: { id: "d", mode: "emoji", day: 1, href: "/duel?x", expiresAt: future } })];
  for (let i = 1; i < 20; i++) items.push(n(i, "duel_answered"));
  const { state, flipped } = applyFriendsRead({ unread: 28, items });
  assert.equal(state.unread, 1); // só o convite vivo, nunca 9 nem 28
  assert.equal(flipped, 19); // viraram aqui: manda de novo só o {read:"friends"}, não 19 POSTs
  assert.equal(state.items[0].read, false);
  // de novo, já aplicado: nada a virar (não repete o POST)
  assert.equal(applyFriendsRead(state).flipped, 0);
});

if (!process.env.DATABASE_URL) {
  console.log(`check-notifv: ${n} testes ok (pulou os do banco: sem o banco do dev)`);
  process.exit(0);
}
const { rows } = await import("../src/lib/db.ts");
const { dailyNumber } = await import("../src/lib/game.ts");
const { notify, dropNotifications, markReadFriends, markReadAnswered } = await import("../src/lib/notifications.ts");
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
  await ok("bolinha de Amigos (spec 11, N1–N4): abrir /friends marca tudo menos o convite vivo, também fora dos 20, só da própria conta", async () => {
    const [r, s2, o] = [await user(`nv_${tag}_r`), await user(`nv_${tag}_s`), await user(`nv_${tag}_o`)];
    const unread = (who) => rows("SELECT type FROM notifications WHERE user_id = $1 AND read_at IS NULL ORDER BY type", [who]);
    // N3: 25 avisos antigos ("respondeu"), mais que a lista de 20
    for (let i = 0; i < 25; i++)
      await rows("INSERT INTO notifications (user_id, type, actor_id, mode, day, created_at) VALUES ($1, 'duel_answered', $2, 'emoji', 1, now() - interval '1 day')", [r, s2]);
    await rows("INSERT INTO notifications (user_id, type, actor_id) VALUES ($1, 'friend_accepted', $2)", [r, s2]);
    await rows("INSERT INTO notifications (user_id, type, actor_id, mode, day, read_at) VALUES ($1, 'duel_closed', $2, 'emoji', 1, NULL)", [r, s2]);
    // N2: convite vivo fica; convite vencido sai
    await rows("INSERT INTO notifications (user_id, type, actor_id, mode, day, expires_at) VALUES ($1, 'duel_challenge', $2, 'pistas', 1, now() + interval '1 hour')", [r, s2]);
    await rows("INSERT INTO notifications (user_id, type, actor_id, mode, day, expires_at) VALUES ($1, 'duel_challenge', $2, 'opening', 1, now() - interval '1 hour')", [r, s2]);
    // N4: aviso de outra conta não é tocado
    await rows("INSERT INTO notifications (user_id, type, actor_id) VALUES ($1, 'friend_accepted', $2)", [o, s2]);
    const before = v(r);
    assert.equal(await markReadFriends(r), 28); // 25 + aceite + fechado + convite vencido
    assert.deepEqual((await unread(r)).map((x) => x.type), ["duel_challenge"]); // N1/N2: só o convite vivo
    assert.equal((await unread(o)).length, 1); // N4
    assert.ok(v(r) > before, "a versão sobe: as outras abas zeram a bolinha");
    assert.equal(await markReadFriends(r), 0); // N1: não volta
  });
  await ok("janela Duelos no rival marca os \"respondeu\" daquele rival, só dele", async () => {
    const [r, a1, a2] = [await user(`nv_${tag}_r2`), await user(`nv_${tag}_a1`), await user(`nv_${tag}_a2`)];
    for (const a of [a1, a1, a2]) await rows("INSERT INTO notifications (user_id, type, actor_id, mode, day) VALUES ($1, 'duel_answered', $2, 'emoji', 1)", [r, a]);
    assert.equal(await markReadAnswered(r, a1), 2);
    assert.equal((await rows("SELECT 1 FROM notifications WHERE user_id = $1 AND read_at IS NULL", [r])).length, 1); // o do a2 fica
    assert.equal(await markReadAnswered(r, "não-é-uuid"), 0);
  });
} finally {
  if (ids.length) await rows("DELETE FROM users WHERE id = ANY($1::uuid[])", [ids]);
}
console.log(`check-notifv: ${n} testes ok`);
process.exit(0);
