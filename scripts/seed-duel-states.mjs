// Estados da janela "Duelo de hoje" para testar no npm run dev (specs/login-duelo/18-janela-de-duelo.md e
// 18-roteiro-de-teste.md). Só no branch "teste-login" do Neon (seed-lib.mjs trava no .env.development.local). NUNCA no principal.
//
// Cria 9 contas falsas "duelo_*" (login falso "aknewme-seed-duel-N"), amigas da conta escolhida, e monta um estado em
// cada uma, no desafio de hoje. Os convites que a conta "manda" usam as partidas de verdade dela já salvas na conta
// (link_duels, papel challenger) do Emoji e do Opening de hoje: sem elas, o script avisa e não monta esses estados.
// Roda de novo sem duplicar: apaga as duelo_* antes. Apagar tudo: node scripts/unseed-duel-states.mjs --dev
//
// Uso (na pasta do projeto):
//   node --experimental-strip-types --no-warnings scripts/seed-duel-states.mjs --dev [--for <username>]   monta (padrão: guiizitos)
//   ... seed-duel-states.mjs --dev --status     confere, pelas mesmas consultas do site, o estado de cada amigo
//   ... seed-duel-states.mjs --dev --finish     Enzo termina o Emoji agora (o /friends e a janela atualizam sozinhos)
//   ... seed-duel-states.mjs --dev --unfriend   desfaz a amizade com a Fê (o "Enviar duelo" dela passa a dar erro)
//   ... seed-duel-states.mjs --dev --invite     Isa manda agora um convite no Pistas (para receber estando deslogado)
//   ... seed-duel-states.mjs --dev --local      trechos de console com resultados válidos de hoje (linha de estado do cartão)
// Não imprime a string de conexão.
import { register } from "node:module";
import { devDatabase } from "./seed-lib.mjs";

const sql = devDatabase(); // trava no banco de teste e carrega o DATABASE_URL dele antes dos módulos do site
register("./ts-alias-hooks.mjs", import.meta.url);
const { dailyNumber, dailyAnimes } = await import("../src/lib/game.ts");
const { replay } = await import("../src/lib/replay.ts");
const { inviteSeconds, sentChallengeModes } = await import("../src/lib/duelChallenges.ts");
const { listNotifications } = await import("../src/lib/notifications.ts");

const LOGIN = "aknewme-seed-duel-";
const day = dailyNumber();
const arg = (k) => process.argv.includes(k);
const forIdx = process.argv.indexOf("--for");
const target = (forIdx > 0 ? process.argv[forIdx + 1] : "guiizitos")?.replace(/^@/, "").toLowerCase();

/** Os amigos e o que cada um monta (o roteiro, 18-roteiro-de-teste.md, segue esta ordem) */
const PEOPLE = [
  { key: "ana", name: "Ana Enviar" }, // Emoji e Opening sem convite: "Enviar duelo" + "Copiar link"
  { key: "bia", name: "Bia Enviado" }, // Emoji: convite no prazo, não aceito
  { key: "caio", name: "Caio Aceitou" }, // Emoji: aceito, sem terminar; Opening: no prazo
  { key: "duda", name: "Duda Placar" }, // Emoji: terminou ("Ver placar"); Opening: aceito
  { key: "enzo", name: "Enzo Ao Vivo" }, // Emoji: aceito; --finish termina na hora
  { key: "fe", name: "Fê Removida" }, // Emoji: sem convite; --unfriend desfaz a amizade
  { key: "gabi", name: "Gabi Desafia" }, // mandou para a conta: Pistas (modo que ela não jogou: "Jogar")
  { key: "hugo", name: "Hugo Dois Modos" }, // mandou para a conta: Emoji e Opening ("em 2 modos")
  { key: "isa", name: "Isa Deslogado" }, // --invite: manda o Pistas na hora
];
const handle = (key) => `duelo_${key}`;

const newId = () => Array.from({ length: 10 }, () => "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)]).join("");
const g = (a) => ({ t: "guess", g: a.title });
/** Jogadas válidas de hoje, recalculadas como no servidor */
function game(mode, kind) {
  const moves =
    mode === "emoji"
      ? dailyAnimes("emoji", day).map((a, i) => (kind === "meh" && i % 2 ? { t: "skip" } : g(a)))
      : mode === "opening"
        ? [{ t: "skip" }, g(dailyAnimes("opening", day)[0])]
        : [{ t: "reveal" }, g(dailyAnimes("pistas", day)[0])];
  const result = replay(mode, day, moves);
  if (!result) throw new Error(`jogadas inválidas: ${mode}`);
  return { moves, result };
}

async function me() {
  const [u] = await sql.query("SELECT id, name, handle FROM users WHERE handle = $1", [target]);
  if (!u) {
    console.error(`seed-duel: não achei @${target} no banco de dev. Entre uma vez no npm run dev ou use --for <username>. Nada foi feito.`);
    process.exit(1);
  }
  return u;
}
const friendId = async (key) => (await sql.query("SELECT id FROM users WHERE handle = $1", [handle(key)]))[0]?.id;
const expires = () => inviteSeconds(day);

/** Partida de `user` como desafiante (para o convite que ele manda) */
async function challenger(user, nick, mode) {
  const id = newId();
  const { moves, result } = game(mode);
  await sql.query(
    "INSERT INTO link_duels (duel_id, user_id, role, mode, day, nick, moves, result) VALUES ($1, $2, 'challenger', $3, $4, $5, $6, $7)",
    [id, user, mode, day, nick, JSON.stringify(moves), JSON.stringify(result)],
  );
  return id;
}
/** Convite de `from` para `to` no modo (no prazo; aceito se `accepted`) */
const invite = (to, from, mode, duelId, accepted = false) =>
  sql.query(
    `INSERT INTO notifications (user_id, type, actor_id, mode, day, duel_id, expires_at, accepted_at, read_at)
     VALUES ($1, 'duel_challenge', $2, $3, $4, $5, now() + $6::int * interval '1 second', $7, $7)`,
    [to, from, mode, day, duelId, expires(), accepted ? new Date() : null],
  );
/** O amigo terminou o duelo do dono: a partida dele como respondente e o aviso "respondeu" */
async function answer(owner, ownerDuel, friend, nick) {
  const { moves, result } = game(ownerDuel.mode, "meh");
  await sql.query(
    `INSERT INTO link_duels (duel_id, user_id, role, mode, day, nick, moves, result, rival_nick, rival_result, rival_id)
     VALUES ($1, $2, 'responder', $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT (duel_id, user_id) DO NOTHING`,
    [ownerDuel.duel_id, friend, ownerDuel.mode, day, nick, JSON.stringify(moves), JSON.stringify(result), ownerDuel.nick,
      JSON.stringify({ won: ownerDuel.result.won, tiles: ownerDuel.result.tiles }), owner.id],
  );
  await sql.query("INSERT INTO notifications (user_id, type, actor_id, mode, day, duel_id) VALUES ($1, 'duel_answered', $2, $3, $4, $5)", [
    owner.id, friend, ownerDuel.mode, day, ownerDuel.duel_id,
  ]);
}
/** As partidas de hoje do dono já salvas na conta, por modo (a mais recente) */
async function ownerDuels(owner) {
  const list = await sql.query(
    "SELECT DISTINCT ON (mode) duel_id, mode, nick, result FROM link_duels WHERE user_id = $1 AND role = 'challenger' AND day = $2 ORDER BY mode, finished_at DESC",
    [owner.id, day],
  );
  return Object.fromEntries(list.map((d) => [d.mode, d]));
}
const drop = async () =>
  (await sql.query(`DELETE FROM users WHERE handle LIKE 'duelo\\_%' AND id IN (SELECT user_id FROM accounts WHERE provider_account_id LIKE '${LOGIN}%') RETURNING id`)).length;

async function seed() {
  const owner = await me();
  const removed = await drop();
  const ids = {};
  for (const [i, p] of PEOPLE.entries()) {
    const [u] = await sql.query(
      `WITH u AS (INSERT INTO users (name, image, handle) VALUES ($1, $2, $3) RETURNING id)
       INSERT INTO accounts (provider, provider_account_id, user_id) SELECT 'discord', $4, id FROM u RETURNING user_id AS id`,
      [p.name, i % 2 ? null : `https://cdn.discordapp.com/embed/avatars/${i % 6}.png`, handle(p.key), `${LOGIN}${i + 1}`],
    );
    ids[p.key] = u.id;
    await sql.query("INSERT INTO friendships (user_id, friend_id, status) VALUES ($1, $2, 'accepted'), ($2, $1, 'accepted')", [owner.id, u.id]);
  }
  const mine = await ownerDuels(owner);
  const missing = ["emoji", "opening"].filter((m) => !mine[m]);
  if (missing.length)
    console.warn(`seed-duel: @${target} não tem a partida de hoje (#${day}) salva na conta em: ${missing.join(", ")}. Jogue logado e mande ou copie um duelo nesse modo; depois rode o seed de novo. Os estados desse modo ficaram sem montar.`);
  const out = (key, mode, accepted) => mine[mode] && invite(ids[key], owner.id, mode, mine[mode].duel_id, accepted);
  await out("bia", "emoji");
  await out("caio", "emoji", true);
  await out("caio", "opening");
  await out("duda", "emoji", true);
  if (mine.emoji) await answer(owner, mine.emoji, ids.duda, "Duda Placar");
  await out("duda", "opening", true);
  await out("enzo", "emoji", true);
  // convites recebidos pela conta (cartão "Desafios" em /friends)
  await invite(owner.id, ids.gabi, "pistas", await challenger(ids.gabi, "Gabi Desafia", "pistas"));
  await invite(owner.id, ids.hugo, "emoji", await challenger(ids.hugo, "Hugo Dois Modos", "emoji"));
  await invite(owner.id, ids.hugo, "opening", await challenger(ids.hugo, "Hugo Dois Modos", "opening"));
  console.log(`seed-duel: @${target} · desafio #${day} · ${removed} duelo_* antigas apagadas · ${PEOPLE.length} amigos duelo_* · convites valem até a meia-noite (${Math.round(expires() / 60)} min)`);
  await status();
}

async function status() {
  const owner = await me();
  console.log(`\nestado de hoje (#${day}) para @${target}, pelas consultas do site (GET /api/duel-challenges e /api/notifications):`);
  for (const p of PEOPLE) {
    const id = await friendId(p.key);
    if (!id) {
      console.log(`  @${handle(p.key)}: não existe (rode o seed)`);
      continue;
    }
    const [f] = await sql.query("SELECT EXISTS (SELECT 1 FROM friendships WHERE user_id = $1 AND friend_id = $2 AND status = 'accepted') AS ok", [owner.id, id]);
    const sent = await sentChallengeModes(owner.id, id, day);
    const modes = ["emoji", "opening", "pistas"].map((m) => {
      const s = sent.find((x) => x.mode === m);
      return `${m}=${s ? (s.status === "answered" ? "Ver placar" : s.status === "accepted" ? "Duelo aceito" : `Duelo enviado (${Math.round(s.remaining / 60)} min)`) : "sem convite"}`;
    });
    console.log(`  @${handle(p.key)}${f.ok ? "" : " (NÃO é mais amigo)"}: ${modes.join(" · ")}`);
  }
  const { items } = await listNotifications(owner.id);
  const inv = items.filter((n) => n.type === "duel_challenge" && n.duel?.href && n.actor.handle?.startsWith("duelo_"));
  console.log(`  cartão "Desafios" (convites recebidos de duelo_*): ${inv.map((n) => `@${n.actor.handle} ${n.duel.mode}`).join(", ") || "nenhum"}`);
  const ans = items.filter((n) => n.type === "duel_answered" && n.actor.handle?.startsWith("duelo_"));
  console.log(`  avisos "respondeu seu duelo": ${ans.map((n) => `@${n.actor.handle} ${n.duel?.mode ?? n.mode ?? ""}`).join(", ") || "nenhum"}`);
}

/**
 * Resultados de hoje para o navegador (a linha de estado do cartão vem do aparelho, não do banco): para cada variante,
 * uma partida válida (as mesmas regras do servidor, replay.ts) e o trecho para colar no console do localhost.
 */
async function local() {
  const { ANIMES } = await import("../src/data/animes/index.ts");
  const { isCorrectGuess, rescueChoices } = await import("../src/lib/game.ts");
  const other = (a) => ANIMES.find((x) => !isCorrectGuess(x.title, a)).title;
  const rounds = dailyAnimes("emoji", day);
  const op = dailyAnimes("opening", day)[0];
  const cl = dailyAnimes("pistas", day)[0];
  const skip = { t: "skip" };
  const VARIANTS = {
    "emoji-4": ["emoji", "Você fez 4/5", [...rounds.slice(0, 4).map(g), skip]],
    "opening-2s": ["opening", "Você acertou em 2s", [skip, g(op)]],
    "opening-resgate": ["opening", "Você acertou com resgate", [skip, skip, skip, skip, { t: "rescue" }, { t: "choose", g: rescueChoices(op, day).find((a) => isCorrectGuess(a.title, op)).title }]],
    "opening-derrota": ["opening", "Não foi dessa vez", Array(6).fill(skip)],
    "pistas-2": ["pistas", "Você acertou com 2 pistas", [{ t: "reveal" }, g(cl)]],
    "pistas-derrota": ["pistas", "Não foi dessa vez", Array(5).fill({ t: "guess", g: other(cl) })],
  };
  console.log(`Cole no console do DevTools com o localhost aberto (desafio #${day}) e recarregue. Um trecho por variante:\n`);
  for (const [name, [mode, line, moves]] of Object.entries(VARIANTS)) {
    const r = replay(mode, day, moves);
    if (!r) throw new Error(`variante inválida: ${name}`);
    const result = { day, won: r.won, score: r.score, grid: r.tiles.join("") };
    console.log(`// ${name} → "${line}"`);
    console.log(
      `localStorage.setItem("aknewme.result.${mode}", ${JSON.stringify(JSON.stringify(result))}); localStorage.setItem("aknewme.moves.${mode}", ${JSON.stringify(JSON.stringify({ day, moves }))}); localStorage.removeItem("aknewme.progress.${mode}"); location.reload();\n`,
    );
  }
  for (const mode of ["emoji", "opening", "pistas"])
    console.log(`// zerar ${mode} → "Ainda não jogou hoje"\n["result", "progress", "moves", "start"].forEach((k) => localStorage.removeItem(\`aknewme.\${k}.${mode}\`)); location.reload();\n`);
}

if (arg("--status")) await status();
else if (arg("--local")) await local();
else if (arg("--finish")) {
  const owner = await me();
  const enzo = await friendId("enzo");
  const mine = (await ownerDuels(owner)).emoji;
  if (!enzo || !mine) {
    console.error("seed-duel: sem o Enzo ou sem a partida de Emoji de hoje na conta. Rode o seed antes.");
    process.exit(1);
  }
  await answer(owner, mine, enzo, "Enzo Ao Vivo");
  console.log("seed-duel: Enzo terminou o Emoji agora (no /friends e na janela, vira o placar sem recarregar)");
} else if (arg("--unfriend")) {
  const owner = await me();
  const fe = await friendId("fe");
  if (!fe) {
    console.error("seed-duel: sem a Fê. Rode o seed antes.");
    process.exit(1);
  }
  await sql.query("DELETE FROM friendships WHERE (user_id = $1 AND friend_id = $2) OR (user_id = $2 AND friend_id = $1)", [owner.id, fe]);
  console.log("seed-duel: a Fê não é mais amiga (com a janela dela aberta, o Enviar duelo dá \"Vocês não são mais amigos.\")");
} else if (arg("--invite")) {
  const owner = await me();
  const isa = await friendId("isa");
  if (!isa) {
    console.error("seed-duel: sem a Isa. Rode o seed antes.");
    process.exit(1);
  }
  await sql.query("DELETE FROM notifications WHERE user_id = $1 AND actor_id = $2 AND type = 'duel_challenge'", [owner.id, isa]);
  await invite(owner.id, isa, "pistas", await challenger(isa, "Isa Deslogado", "pistas"));
  console.log("seed-duel: Isa mandou agora um convite no Pistas (aparece em Desafios e na bolinha ao entrar)");
} else await seed();
