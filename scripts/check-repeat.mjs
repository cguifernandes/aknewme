// Menos repetição no desafio do dia (specs/catalogo/02-menos-repeticao.md, R1 e R3). Uso: npm test
// Com o banco de verdade, por 365 dias a partir do CATALOG_V3_FROM nos 3 modos: nenhum anime volta dentro da janela do
// dia (10/14/21 dias corridos pelo nível, contando os dias antes do corte), nenhum dia encolhe a janela, a menor fatia
// fica em 10 ou mais e cada dia sorteia da fatia do seu nível (fácil 1/4, normal 2/3, difícil a metade de baixo).
// R2 (dias antes do corte iguais) fica em check-catalog.mjs e check-live.mjs.
import assert from "node:assert/strict";
import { register } from "node:module";

register("./ts-alias-hooks.mjs", import.meta.url);
const { buildCatalogs, CATALOGS, CATALOG_V3_FROM } = await import("../src/lib/catalog.ts");
const { dailyAnimes, dayLevel, windowed, REPEAT_WINDOW, SLICE_SHRINK_BELOW } = await import("../src/lib/game.ts");
const { poolFor } = await import("../src/lib/difficulty.ts");
const { dailyPicks } = await import("../src/lib/xposts.ts");
const { ANIMES } = await import("../src/data/animes/index.ts");

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log(`  ok ${name}`);
};
const MODES = ["emoji", "opening", "pistas"];
const DAYS = 365;
const END = CATALOG_V3_FROM + DAYS;
const titles = (day, mode, cats) => dailyAnimes(mode, day, cats).map((a) => a.title);

ok("R3: fatias do banco atual (fácil 41, normal 108, difícil 80) e janela 10/14/21", () => {
  const c = CATALOGS.v3;
  const size = (level) => poolFor(level, c.animes, c.members, 2 / 3).length;
  // 161 = 131 do v2 + 30 do lote 03 (specs/catalogo/lote-03.md)
  assert.equal(c.animes.length, 161);
  assert.deepEqual([size("easy"), size("normal"), size("hard")], [41, 108, 80]);
  assert.deepEqual(REPEAT_WINDOW, { easy: 10, normal: 14, hard: 21 });
  // segunda fácil, sábado difícil: o nível de sempre
  for (let d = CATALOG_V3_FROM; d < CATALOG_V3_FROM + 7; d++) {
    const wd = new Date(Date.UTC(2026, 11, 7 + d - 212)).getUTCDay(); // o #212 é 07/12/2026
    assert.equal(dayLevel(d), wd === 1 ? "easy" : wd === 6 ? "hard" : "normal", `nível do #${d}`);
  }
});

ok(`R1: ${DAYS} dias nos 3 modos sem repetir anime dentro da janela (contando os dias antes do corte)`, () => {
  for (const m of MODES)
    for (let d = CATALOG_V3_FROM; d < END; d++) {
      const today = titles(d, m);
      assert.equal(new Set(today).size, today.length, `#${d} ${m}: repetiu no mesmo dia`);
      const w = REPEAT_WINDOW[dayLevel(d)];
      for (let k = 1; k <= w; k++)
        for (const t of titles(d - k, m)) assert.ok(!today.includes(t), `#${d} ${m}: ${t} saiu também no #${d - k} (janela ${w})`);
    }
});

const worst = {};
ok("R3: 0 dias com janela encolhida, menor fatia ≥ 10, sorteio de dentro da fatia do nível", () => {
  const c = CATALOGS.v3;
  for (const m of MODES) {
    let min = Infinity;
    for (let d = CATALOG_V3_FROM; d < END; d++) {
      const level = dayLevel(d);
      const draw = windowed(m, d);
      assert.equal(draw.window, REPEAT_WINDOW[level], `#${d} ${m}: janela encolheu`);
      assert.ok(draw.slice >= SLICE_SHRINK_BELOW, `#${d} ${m}: fatia de ${draw.slice}`);
      const pool = new Set(poolFor(level, m === "opening" ? c.opening : c.animes, c.members, 2 / 3).map((a) => a.title));
      for (const a of draw.animes) assert.ok(pool.has(a.title), `#${d} ${m}: ${a.title} fora da fatia ${level}`);
      if (draw.slice < min) min = draw.slice;
    }
    worst[m] = min;
  }
});

ok("R4: os 30 do lote 03 não saem antes do corte (3 modos, posts do bot) e todos saem no 1º ano depois dele", () => {
  const lote = new Set(CATALOGS.v3.animes.map((a) => a.title).filter((t) => !CATALOGS.v2.animes.some((a) => a.title === t)));
  assert.equal(lote.size, 30);
  for (let d = 1; d < CATALOG_V3_FROM; d++) {
    for (const m of MODES) for (const t of titles(d, m)) assert.ok(!lote.has(t), `${t} no #${d} (${m})`);
    // 188: 1º dia dos posts do bot
    if (d >= 188) for (const t of dailyPicks(d)) assert.ok(!lote.has(t), `${t} no post do dia ${d}`);
  }
  const seen = new Set();
  for (let d = CATALOG_V3_FROM; d < END; d++) for (const m of MODES) for (const t of titles(d, m)) if (lote.has(t)) seen.add(t);
  for (let d = CATALOG_V3_FROM; d < CATALOG_V3_FROM + 30; d++) for (const t of dailyPicks(d)) if (lote.has(t)) seen.add(`bot:${t}`);
  assert.equal([...lote].filter((t) => !seen.has(t)).length, 0, "algum do lote nunca saiu no desafio");
  assert.equal([...lote].filter((t) => !seen.has(`bot:${t}`)).length, 0, "algum do lote não saiu no bot em 30 dias");
  // Date A Live: sem áudio, fica fora do Opening (dono, 04/12)
  assert.ok(!CATALOGS.v3.opening.some((a) => a.title === "Date A Live"));
});

ok("determinístico e sem estado: um banco novo (sem cache) e a ordem inversa dão o mesmo sorteio", () => {
  const fresh = buildCatalogs(ANIMES);
  for (const m of MODES)
    for (let d = END - 1; d >= CATALOG_V3_FROM; d -= 37) assert.deepEqual(titles(d, m, fresh), titles(d, m), `#${d} ${m}`);
});

ok("regra de segurança: banco pequeno encolhe a janela (fatia < 10 até sobrarem 5) e nunca trava", () => {
  // só 40 animes: a fatia do dia fácil (10) menos 5 por dia de emoji acaba antes da janela
  // os congelados precisam do banco inteiro: usa o v1/v2 de verdade e troca só o v3
  const animes = CATALOGS.v3.animes.slice(0, 40);
  const cats = { ...CATALOGS, v3: { ...CATALOGS.v3, animes, opening: CATALOGS.v3.opening.filter((a) => animes.includes(a)) } };
  let shrunk = 0;
  for (let d = CATALOG_V3_FROM; d < CATALOG_V3_FROM + 60; d++) {
    const draw = windowed("emoji", d, cats);
    assert.equal(draw.animes.length, 5);
    if (draw.window < REPEAT_WINDOW[dayLevel(d)]) {
      shrunk++;
      assert.ok(draw.slice >= 5, `#${d}: fatia de ${draw.slice} com janela ${draw.window}`);
    }
  }
  assert.ok(shrunk > 0, "o banco pequeno devia encolher a janela");
});

console.log(`check-repeat: ${n} testes ok (menor fatia: emoji ${worst.emoji}, opening ${worst.opening}, pistas ${worst.pistas})`);
