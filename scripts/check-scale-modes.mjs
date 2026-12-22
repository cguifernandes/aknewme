// Modo Tamanho, versão 07 (specs/tamanho/07-mais-diversao.md): sempre anime × vida real (W1 a W7), palpite fixo, frases e as
// regras de "Qual é maior?" e Empilhar. Nada aqui depende de quantos itens há no banco: os números são só impressos, com pisos
// folgados para pegar regressão (W5: a regra ganha da meta). Uso: npm test
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { register } from "node:module";

register("./ts-alias-hooks.mjs", import.meta.url);
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
const s = await import("../src/lib/scale.ts");
const m = await import("../src/lib/scaleModes.ts");
const p = await import("../src/lib/scalePhrases.ts");
const txt = await import("../src/lib/scaleTexts.ts");
const sil = await import("../src/lib/silhouette.ts");
const { PLURAL, COMMON } = await import("../src/data/tamanho/articles.ts");
const json = (f) => JSON.parse(readFileSync(new URL(`../src/data/tamanho/${f}`, import.meta.url), "utf8"));
const RAW = json("itens.json").itens;
const FILES = json("silhuetas.json");
const ITEMS = s.playable(s.fromJson(RAW, FILES), false, true);
const TARGETS = s.targetsOf(ITEMS);
// 14, B5: o Empilhar sorteia de todo item de alvo, sem o teto de par do Cravar
const STACK = s.stackPoolOf(ITEMS);
// item fora do jogo (sem silhueta, como a geladeira desde 09/12) ainda serve nos testes de texto: cai na lista completa
const by = (id) => ITEMS.find((i) => i.id === id) ?? s.fromJson(RAW, FILES).find((i) => i.id === id);
const times = (a, b) => Math.max(a / b, b / a);

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log(`  ok ${name}`);
};
/** mulberry32: sorteio repetível */
const seeded = (a) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
};
/** `games` partidas de `size` rodadas; devolve a lista de partidas */
function play(mode, games, size, seed, streak = 0) {
  const rng = seeded(seed);
  let mem;
  return Array.from({ length: games }, () => {
    mem = m.newMemory(mem);
    return Array.from({ length: size }, () => {
      const d = m.deal(mode, mem, ITEMS, mode === "empilhar" ? STACK : TARGETS, streak, rng);
      mem = d.mem;
      return d.round;
    });
  });
}
const share = (list, f) => list.filter(f).length / list.length;

ok("V1: vida real é alvo; quem traz o tamanho no nome (ônibus, pessoa) fica só de referência", () => {
  assert.ok(TARGETS.some((t) => !s.isAnime(t)) && TARGETS.some(s.isAnime));
  for (const id of ["tam-058", "tam-059"]) assert.ok(by(id) && !TARGETS.includes(by(id)), id);
  for (const t of TARGETS) assert.ok(!/\d\s*m\b/.test(t.name), t.name);
});
/** os dois itens de uma rodada, em qualquer modo */
const both = m.itemsOf;
ok("W1 a W4: 0 pares do mesmo mundo em 20.000 rodadas por modo (no Qual é maior?, em cada faixa de sequência)", () => {
  for (const mode of m.MODES)
    for (const streak of mode === "maior" ? [0, 7, 12] : [0]) {
      const list = play(mode, 1000, 20, 77, streak).flat();
      assert.equal(list.length, 20000);
      assert.equal(list.filter((r) => s.isAnime(both(r)[0]) === s.isAnime(both(r)[1])).length, 0, mode);
    }
  assert.ok(!s.isAnime(by("tam-058")) && !s.isAnime(by("tam-059")));
});
ok("alvos e repetição (só informa)", () => {
  const count = (l) => `${new Set(l.map((i) => i.id)).size} (${new Set(l.filter(s.isAnime).map((i) => i.id)).size} anime)`;
  for (const mode of m.MODES) {
    const all = [0, 7, 12].flatMap((k) => play(mode, 2000, 20, 78 + k, k).flat());
    const pairs = new Set(all.map((r) => both(r).map((i) => i.id)).map((x) => (mode === "maior" ? x.sort() : x).join(" ")));
    const towers = new Set(all.flatMap((r) => (mode === "maior" ? r.pair : [r.target])).filter((i) => i.meters > 145).map((i) => i.name));
    console.log(`     ${mode}: ${pairs.size} pares vistos em ${all.length} rodadas; alvos acima de 145 m: ${[...towers].join(", ") || "nenhum"}`);
    console.log(`     ${mode}: alvos ${count(all.flatMap((r) => (r.mode === "maior" ? r.pair : [r.target])))}, itens na tela ${count(all.flatMap(both))}`);
    for (const size of [10, 15]) {
      const games = play(mode, 600, size, size + 80);
      const avg = (f) => (games.reduce((a, g) => a + f(g), 0) / games.length).toFixed(1);
      const rep = (l) => l.length - new Set(l.map((i) => i.id)).size;
      console.log(`       ${size} rodadas, itens repetidos por partida: ${avg((g) => rep(g.flatMap(both)))}; alvos repetidos: ${mode === "maior" ? "-" : avg((g) => rep(g.map((r) => r.target)))}; partidas sem nenhum item repetido: ${(100 * share(games, (g) => !rep(g.flatMap(both)))).toFixed(0)}%`);
    }
  }
});
ok("silhueta nova de titã entra como alvo e como pilha só pelo silhuetas.json", () => {
  const file = { src: "/scale/x.png", ratio: 0.5, origin: null, license: null };
  const items = s.playable(s.fromJson(RAW, { ...FILES, "tam-001": file }), false, true);
  const titan = items.find((i) => i.id === "tam-001");
  assert.ok(s.targetsOf(items).includes(titan));
  assert.ok(m.smallsOf(titan, items).length);
  assert.ok(m.smallsOf(items.find((i) => i.id === "tam-048"), items).some((i) => i.id === "tam-001"));
});
ok("W1 e W3: alvo de anime em ~70% do Cravar e nos dois sentidos no Empilhar", () => {
  const a = (mode, size) => share(play(mode, 12000 / size, size, size).flat(), (r) => s.isAnime(r.target));
  const enough = Math.min(6, TARGETS.filter(s.isAnime).length);
  assert.ok(a("cravar", enough) > 0.6 && a("cravar", enough) < 0.8, String(a("cravar", enough)));
  for (const size of [6, 10, 15]) console.log(`     ${size} rodadas, alvo de anime: Cravar ${(100 * a("cravar", size)).toFixed(0)}%, Empilhar ${(100 * a("empilhar", size)).toFixed(0)}%`);
  assert.ok(a("empilhar", 6) > 0.35 && a("empilhar", 6) < 0.65);
});
ok("sem repetir alvo na partida enquanto houver outro (Cravar e Empilhar)", () => {
  for (const [mode, size] of [["cravar", m.cravarTargets(TARGETS).length], ["empilhar", m.stackTargets(ITEMS, STACK).length]])
    for (const g of play(mode, 200, size, 3)) assert.equal(new Set(g.map((r) => r.target.id)).size, size);
});
ok("palpite fixo e atalhos: quanto perdem vida (meta de 75%; aqui só o piso)", () => {
  for (const size of [6, 10, 15]) {
    const list = play("cravar", Math.ceil(9000 / size), size, size * 7).flat();
    const lose = (f) => share(list, (r) => s.costsLife(Math.min(s.RANGE * r.reference.meters, Math.max(r.reference.meters / s.RANGE, f(r))), r.target.meters));
    let worst = [1, 0];
    for (let v = 0.1; v < 900; v *= 1.05) worst = [[lose(() => v), v], worst].sort((a, b) => a[0] - b[0])[0];
    const presets = [1 / 4, 1 / 2, 1, 2, 4].map((k) => [`×${k}`, lose((r) => k * r.reference.meters)]);
    console.log(`     ${size} rodadas: 1,8 m ${(100 * lose(() => 1.8)).toFixed(1)}%; melhor fixo (${worst[1].toFixed(1)} m) ${(100 * worst[0]).toFixed(1)}%; ${presets.map(([l, x]) => `${l} ${(100 * x).toFixed(1)}%`).join(", ")}`);
    // 14, B2: com a referência perto do alvo em 40% das rodadas, "×1" perde ~60%; o piso desce para 55%
    assert.ok(worst[0] >= 0.5 && presets.every((x) => x[1] >= 0.55));
  }
});
ok("Qual é maior?: mesmo eixo, diferença conforme a sequência (14, B3: 1,3–3×, 1,2–2×, 1,1–1,5×), resposta dos dois lados", () => {
  assert.deepEqual([0, 4, 5, 9, 10, 50].map((x) => m.gapOf(x)), [...Array(2).fill({ min: 1.3, max: 3 }), ...Array(2).fill({ min: 1.2, max: 2 }), ...Array(2).fill({ min: 1.1, max: 1.5 })]);
  // sem par na faixa, alarga aos poucos, sem passar de 1,05× nem do MAX_RATIO
  assert.deepEqual(m.widenGap({ min: 1.1, max: 1.5 }, 0), { min: 1.1, max: 1.5 });
  assert.ok(m.widenGap({ min: 1.1, max: 1.5 }, 1).min < 1.1 && m.widenGap({ min: 1.1, max: 1.5 }, 1).max > 1.5);
  assert.deepEqual(m.widenGap({ min: 1.3, max: 3 }, 50), { min: 1.05, max: s.MAX_RATIO });
  assert.equal(s.MAX_RATIO, 3);
  for (const streak of [0, 7, 12]) {
    const games = play("maior", 800, 12, streak + 1, streak);
    const list = games.flat().map((r) => r.pair);
    const { min, max } = m.gapOf(streak);
    for (const [a, b] of list) {
      assert.notEqual(a.id, b.id);
      assert.equal(s.isWide(a), s.isWide(b));
      assert.ok(times(a.meters, b.meters) >= min - 1e-6 && times(a.meters, b.meters) <= max + 1e-6);
    }
    const real = share(list, (x) => !s.isAnime(m.biggerOf(x)));
    console.log(`     sequência ${streak}: a vida real é a maior em ${(100 * real).toFixed(0)}%`);
    assert.ok(real > 0.3 && real < 0.7);
    const left = share(list, (x) => m.biggerOf(x) === x[0]);
    assert.ok(left > 0.46 && left < 0.54);
  }
});
ok("Qual é maior?: acerto vale 100 pontos; erro custa 1 vida", () => {
  const pair = [by("tam-045"), by("tam-053")];
  assert.deepEqual(m.compareResult(pair, "tam-053"), { points: 100, lostLife: false, hit: true });
  assert.deepEqual(m.compareResult(pair, "tam-045"), { points: 0, lostLife: true, hit: false });
});
ok("Empilhar (08, R1): número certo 100, até 2 de diferença 50, acima disso 1 vida", () => {
  const r = (n, real) => m.stackResult(n, real);
  assert.deepEqual(r(11, 11), { points: 100, lostLife: false, hit: true });
  for (const n of [9, 10, 12, 13]) assert.deepEqual(r(n, 11), { points: 50, lostLife: false, hit: false });
  for (const n of [8, 14, 1, 30]) assert.deepEqual(r(n, 11), { points: 0, lostLife: true, hit: false });
});
ok("Empilhar ao vivo (08, G9): a pilha cresce a cada unidade, com o alvo na altura dela, dentro da vaga e sem o tamanho real", () => {
  for (const slot of [m.stackSlot(311, 225), m.stackSlot(1340, 420)])
    for (const target of TARGETS)
      for (const small of m.smallsOf(target, ITEMS)) {
        let before = 0;
        for (let k = 1; k <= m.MAX_COPIES; k++) {
          const px = m.stackFit({ mode: "empilhar", target, small }, k, slot);
          const big = s.sizeAt(target, k * small.meters);
          const one = s.sizeAt(small, small.meters);
          const h = one.h * k * px;
          assert.ok(Math.abs(big.h * px - h) < 1e-6 && h > before && h <= slot.h + 1e-6 && Math.max(big.w, one.w) * px <= slot.w + 1e-6, `${target.name} × ${small.name} ${k}`);
          assert.equal(m.stackFit({ mode: "empilhar", target: { ...target, meters: 7 }, small }, k, slot), px);
          before = h;
        }
      }
});
ok("I1 Empilhar: a pilha usa a altura livre (30 = o limite, 1 = ~55% dele), com lugar para a etiqueta e sem cortar o alvo largo", () => {
  const [W, H] = [1340, 420];
  const slot = m.stackSlot(W, H);
  // Y8: com a alça, a etiqueta sobe 12 px e a vaga cede 8 (TAG_ROOM 48): ~89% da altura
  assert.ok(slot.h >= 0.88 * H && slot.h + m.TAG_ROOM <= H && slot.w * 2 < W);
  for (const target of TARGETS)
    for (const small of m.smallsOf(target, ITEMS)) {
      const at = (k) => s.sizeAt(small, small.meters).h * k * m.stackFit({ mode: "empilhar", target, small }, k, slot);
      const limit = Math.min(slot.h, slot.w / s.ratioOf(target));
      assert.ok(Math.abs(at(30) - limit) < 1, `${target.name} × ${small.name}`);
      // uma peça mais larga que o alvo também tem de caber
      if (s.ratioOf(small) * limit <= slot.w) assert.ok(Math.abs(at(1) / limit - 0.55) < 0.01);
      if (limit === slot.h) assert.ok(at(20) > 340);
    }
});
ok("I2: cada peça encosta na de baixo: direto, ou espelhada quando o pé não cai sobre o alto da outra", () => {
  const v = (d) => sil.parseSilhouette(`<svg xmlns="x" viewBox="0 0 100 100"><path id="o" fill-rule="evenodd" d="${d}"/></svg>`).stack;
  assert.deepEqual(v("M0 5L100 5L100 95L0 95Z"), { top: 5, bottom: 95, flip: false, dx: 0 });
  // alto em x = 10 e pé em x = 80: a de cima, espelhada e 10 px para a esquerda, tem o pé em 100 − 80 − 10 = 10
  assert.deepEqual(v("M10 0L20 50L80 100L5 50Z"), { top: 0, bottom: 100, flip: true, dx: -10 });
});
ok("Empilhar: de 5 a 30 (14, B4), arredondamento até 10%, os dois em pé, quantidades espalhadas, ninguém empilha demais", () => {
  const list = play("empilhar", 1200, 10, 5).flat();
  for (const r of list) {
    const c = m.copiesOf(r);
    assert.ok(Number.isInteger(c) && c >= m.MIN_COPIES && c <= 30);
    assert.equal(m.MIN_COPIES, 5);
    const exact = r.target.meters / r.small.meters;
    assert.ok(Math.abs(c / exact - 1) <= 0.1 + 1e-9, `${r.target.name} ÷ ${r.small.name} = ${exact}`);
    assert.ok(!s.isWide(r.small) && !s.isWide(r.target));
    assert.ok(r.small.id in PLURAL && r.small.silhouette);
  }
  const bands = [[5, 6], [7, 11], [12, 16], [17, 22], [23, 30]].map(([a, b]) => share(list, (r) => m.copiesOf(r) >= a && m.copiesOf(r) <= b));
  console.log(`     alvos: ${m.stackTargets(ITEMS, STACK).length}; respostas 5–6, 7–11, 12–16, 17–22, 23–30: ${bands.map((x) => (100 * x).toFixed(0) + "%").join(", ")}`);
  assert.ok(bands.every((x) => x > 0.08));
  for (const size of [6, 10, 15]) {
    const l = play("empilhar", 9000 / size, size, size + 40).flat();
    const top = ITEMS.map((i) => [share(l, (r) => r.small.id === i.id), i.name]).sort((a, b) => b[0] - a[0]).slice(0, 3);
    const lose = (k) => share(l, (r) => m.stackResult(k, m.copiesOf(r)).lostLife);
    const w = Array.from({ length: 30 }, (_, k) => [lose(k + 1), k + 1]).sort((a, b) => a[0] - b[0])[0];
    const b = ITEMS.map((i) => [share(l, (r) => r.target.id === i.id), i.name]).sort((x, y) => y[0] - x[0])[0];
    console.log(`     ${size} rodadas: melhor fixo ${w[1]} perde ${(100 * w[0]).toFixed(1)}%; empilham mais: ${top.map(([p, n]) => `${n} ${(100 * p).toFixed(1)}%`).join(", ")}; alvo mais comum: ${b[1]} ${(100 * b[0]).toFixed(1)}%`);
    assert.ok(w[0] > 0.6);
    assert.ok(top[0][0] <= 0.25, top[0].join(" "));
  }
  const start = Array.from({ length: 200 }, (_, i) => m.startCopies(() => i / 200));
  assert.ok(Math.min(...start) === 3 && Math.max(...start) <= 30);
  assert.deepEqual([-4, 1, 30, 140].map(m.clampCopies), [1, 1, 30, 30]);
});
// --- Textos do resultado (08, "Textos do resultado" e T1 a T8) ---
const num = (t) => Number(t.replaceAll(".", "").replace(",", "."));
const meters = (t) => (t.endsWith(" cm") ? num(t.slice(0, -3)) / 100 : num(t.slice(0, -2)));
const SIZE = "([\\d.,]+ c?m)";
const of = (lines, key) => lines.phrases.find((l) => l.key === key)?.text;
/** limites, modelos para não repetir, e nada de número ou pedaço quebrado */
function sane({ supports, phrases }) {
  assert.ok(supports.length >= 2 && phrases.length >= 2, JSON.stringify(phrases));
  for (const l of supports) assert.ok(l.text.length <= p.MAX_SUPPORT, l.text);
  for (const l of phrases) {
    assert.ok(l.text.length <= p.MAX_PHRASE, l.text);
    assert.ok(/^[\p{Lu}\d]/u.test(l.text) && l.text.endsWith("."), l.text);
    assert.ok(!/undefined|NaN|null| {2}|\.\.|×|%|\d\.(?!\d{3}\b)\d|\b0 c?m|de o |de a |[()]/.test(l.text), l.text);
  }
}
ok("T7 Cravar: em todo alvo e palpite, frase dentro do limite e sem contradizer os números", () => {
  for (const i of TARGETS)
    for (let k = -150; k <= 150; k++) {
      const guess = i.meters * 12 ** (k / 150);
      const lines = p.cravarLines(i, guess);
      sane(lines);
      const off = of(lines, "off");
      const d = Math.abs(meters(s.formatGuess(guess)) - meters(s.formatSize(i.meters)));
      if (/exato/.test(off)) assert.ok(d < 0.005 && s.cravarResult(guess, i.meters).hit);
      // a diferença bate com os dois números da tela (a menos do arredondamento dela)
      else assert.ok(Math.abs(meters(off.match(SIZE)[1]) - d) <= (d < 10 ? 0.0051 : d < 100 ? 0.051 : 0.51), off);
      const side = of(lines, "side");
      if (side) assert.equal(/passou/.test(side), guess > i.meters, side);
      const word = of(lines, "word");
      const r = guess / i.meters;
      if (word) {
        assert.ok(s.cravarResult(guess, i.meters).lostLife);
        if (/quase o dobro/.test(word)) assert.ok(r >= 1.8 && r < 2);
        else if (/pelo menos o dobro/.test(word)) assert.ok(r >= 2 - 1e-6 && r < 2.2);
        else if (/3 vezes/.test(word)) assert.ok(r >= 2.8 - 1e-6 && r < 3.2);
        else if (/mais da metade/.test(word)) assert.ok(r > 0.5 && r < 0.556, word);
        else if (/no máximo a metade/.test(word)) assert.ok(r <= 0.5 + 1e-6 && r > 0.454);
        else assert.ok(/um terço/.test(word) && r > 0.31 && r < 0.358, word);
      }
    }
});
ok("T1 e T2 Qual é maior?: em todo par, a diferença e a proporção batem com os números", () => {
  for (const a of TARGETS)
    for (const b of TARGETS) {
      const r = a.meters / b.meters;
      if (!s.canPair(a, b) || s.isWide(a) !== s.isWide(b) || r < 1.3) continue;
      const lines = p.compareLines([b, a], true);
      sane(lines);
      const bigger = of(lines, "bigger");
      const d = meters(s.formatSize(a.meters)) - meters(s.formatSize(b.meters));
      if (bigger) assert.ok(Math.abs(meters(bigger.match(` é ${SIZE} maior que `)[1]) - d) <= (d < 10 ? 0.0051 : d < 100 ? 0.051 : 0.51), bigger);
      const times = of(lines, "times");
      if (!times) continue;
      const k = Number(times.match(/ (\d+) vezes/)?.[1]);
      // (a mesma folga de arredondamento das outras faixas: 3,96 / 2,2 dá 1,7999999 em ponto flutuante)
      if (/quase o dobro/.test(times)) assert.ok(r >= 1.8 - 1e-6 && r < 2, times);
      else if (/pelo menos o dobro/.test(times)) assert.ok(r >= 2 - 1e-6 && r < 2.2, times);
      else if (/mais que o dobro/.test(times)) assert.ok(r >= 2.2 - 1e-6 && r < 2.8, times);
      else if (/cerca de 3/.test(times)) assert.ok(r >= 2.8 - 1e-6 && r < 3.2, times);
      else if (/mais de/.test(times)) assert.ok(r > k && r < k + 1, times);
      else assert.ok(Math.abs(r - k) < 1e-5, times);
    }
  assert.deepEqual([1.3, 1.79, 1.8, 2, 2.2, 2.8, 3.2, 4, 4.6].map(p.timesWord), [null, null, "quase o dobro do tamanho", "pelo menos o dobro do tamanho", "mais que o dobro do tamanho", "cerca de 3 vezes o tamanho", "mais de 3 vezes o tamanho", "4 vezes o tamanho", "mais de 4 vezes o tamanho"]);
});
ok("T6 Empilhar: em todo par e palpite de 1 a 30, o número certo, o lado e o plural", () => {
  for (const target of TARGETS)
    for (const small of m.smallsOf(target, ITEMS)) {
      const round = { mode: "empilhar", target, small };
      const real = m.copiesOf(round);
      for (let k = 1; k <= m.MAX_COPIES; k++) {
        const lines = p.stackLines(round, k);
        sane(lines);
        for (const l of lines.phrases) assert.ok(new RegExp(`\\b${real} `).test(l.text), l.text);
        const were = of(lines, "were") ?? "";
        if (/passou/.test(were)) assert.ok(k > real + 2);
        if (/baixa/.test(were)) assert.ok(k < real - 2);
        assert.equal(/Por pouco/.test(were), k !== real && Math.abs(k - real) <= 2);
      }
    }
});
ok("G11: textos de exemplo: artigo, ombro, máximo, singular e nome curto", () => {
  const c = (id, guess) => p.cravarLines(by(id), guess);
  assert.equal(of(c("tam-035", 4.2), "off"), "Você ficou a 30 cm do tamanho real.");
  assert.equal(of(c("tam-035", 4.5), "off"), "Você acertou o tamanho exato.");
  assert.equal(of(c("tam-035", 3.5), "side"), "Faltou 1 m para o tamanho real.");
  assert.equal(of(c("tam-035", 9.1), "word"), "Você chutou pelo menos o dobro do real.");
  assert.match(of(c("tam-118", 1.6), "said"), /^O elefante-africano tem [\d,]+ m no ombro\. Você disse 1,6 m\.$/);
  const q = (a, b) => p.compareLines([by(a), by(b)], true);
  assert.equal(of(q("tam-045", "tam-035"), "bigger"), "O Kyogre é 4,1 m maior que o Pikachu.");
  assert.equal(of(q("tam-045", "tam-035"), "sizes"), "O Kyogre tem 4,5 m; o Pikachu, 0,40 m.");
  assert.match(of(q("tam-114", "tam-118"), "bigger"), /^O elefante-africano é [\d,]+ m maior que o São Bernardo\.$/);
  assert.match(of(q("tam-128", "tam-031"), "times"), /^A baleia-azul tem pelo menos o dobro do tamanho do Wailord[.]$/);
  const st = p.stackLines({ mode: "empilhar", target: by("tam-035"), small: by("tam-045") }, 10);
  assert.deepEqual(st.supports.map((l) => l.text), ["Faltou 1", "1 de diferença"]);
  assert.deepEqual(st.phrases.map((l) => l.text), ["São 11 Pikachus para dar um Kyogre.", "11 Pikachus dão um Kyogre. Você empilhou 10.", "Por pouco: eram 11 Pikachus."]);
  assert.deepEqual([0.996, 0.994, 4.5].map(p.diffText), ["1 m", "99 cm", "4,5 m"]);
});
ok("G11: nem o apoio nem a frase se repetem na rodada seguinte, nos 3 modos", () => {
  const rng = seeded(9);
  for (const mode of m.MODES)
    for (const g of play(mode, 200, 15, 11)) {
      let last = null;
      for (const r of g) {
        const lines =
          mode === "cravar" ? p.cravarLines(r.target, r.reference.meters * 12 ** (2 * rng() - 1)) : mode === "maior" ? p.compareLines(r.pair, rng() < 0.6) : p.stackLines(r, m.startCopies(rng));
        const t = p.pickText(lines, last, rng);
        assert.ok(t.support.key !== last?.support.key && t.phrase.key !== last?.phrase.key && t.support.text && t.phrase.text);
        last = t;
      }
    }
});
ok("título (08, W5; 13, M6.1): com os nomes curtos, a pergunta mais longa cabe em 2 linhas no menor tamanho, no celular de 375 (estimativa)", () => {
  const rounds = [{ mode: "maior" }, ...TARGETS.map((target) => ({ mode: "cravar", target })), ...TARGETS.flatMap((target) => m.smallsOf(target, ITEMS).map((small) => ({ mode: "empilhar", target, small })))];
  // 343 px úteis a 375; letra extrabold com uns 0,53 em por caractere (com espaços), no menor tamanho (TITLE_MIN de 22 px), em 2 linhas (90% de cada)
  const longest = Math.max(...rounds.map((r) => txt.questionOf(r, true).join("").length));
  const TITLE_MIN = Number(readFileSync(new URL("../src/components/scale/RoundTitle.tsx", import.meta.url), "utf8").match(/TITLE_MIN = ([\d.]+)/)[1]);
  const fits = Math.floor((2 * 0.9 * 343) / (0.53 * 22 * TITLE_MIN));
  console.log(`     pergunta mais longa com os nomes curtos: ${longest} letras; cabem ~${fits} a ${(22 * TITLE_MIN).toFixed(1)} px`);
  for (const r of rounds) assert.ok(txt.questionOf(r, true).join("").length <= fits, txt.questionOf(r, true).join(""));
  assert.equal(txt.questionOf({ mode: "empilhar", target: by("tam-020"), small: by("tam-059") }, true).join(""), "Quantas pessoas empilhadas dão um Unicorn?");
});
ok("celular (08): nomes curtos cabem na pílula, gênero e número de \"empilhado\"", () => {
  // ~129 px úteis a 375, 11 px: 22 letras; no Empilhar, com "30 × " na frente
  for (const i of ITEMS) assert.ok(txt.shortName(i).length + (i.id in PLURAL && !s.isWide(i) ? 5 : 0) <= 25, txt.shortName(i));
  assert.deepEqual(["tam-106", "tam-028", "tam-045"].map((id) => txt.shortName(by(id))), ["Geladeira", "Eva 01", "Pikachu"]);
  assert.deepEqual([1, 2].flatMap((k) => ["tam-045", "tam-106"].map((id) => txt.stackedWord(by(id), k))), ["empilhado", "empilhada", "empilhados", "empilhadas"]);
});
ok("rótulos: \"altura no ombro\", \"comprimento máximo\", plural e quantos/quantas", () => {
  assert.equal(txt.measureLabel(by("tam-110")), "altura no ombro");
  assert.equal(txt.measureLabel(by("tam-121")), "altura máxima");
  assert.equal(txt.measureLabel(by("tam-128")), "comprimento máximo");
  assert.equal(txt.measureLabel(by("tam-123")), "altura sem pedestal");
  assert.deepEqual(txt.withArticle("para", by("tam-123")), { article: "para a", name: "Estátua da Liberdade" });
  assert.equal(txt.copiesText(23, by("tam-045")), "23 Pikachus");
  assert.equal(txt.copiesText(1, by("tam-106")), "1 geladeira");
  assert.deepEqual([by("tam-106"), by("tam-045"), by("tam-059")].map(txt.howMany), ["Quantas", "Quantos", "Quantas"]);
  for (const id of [...Object.keys(PLURAL), ...COMMON]) assert.ok(RAW.some((i) => i.id === id), id);
  assert.equal(txt.confidenceLabel("órgão oficial (NOAA), valor máximo"), "Órgão oficial");
});
ok("Qual é maior? (08, G10): textos da obra, do tipo e da medida (o leitor de tela ouve; a ficha mostra só o tipo: W2) e recorde de sequência", () => {
  const facts = (id) => [txt.workOf(by(id)), txt.factsOf(by(id))];
  assert.deepEqual(facts("tam-044"), ["Pokémon", "Criatura · altura"]);
  assert.deepEqual(facts("tam-106"), ["Vida real", "Objeto de casa · altura"]);
  assert.deepEqual(facts("tam-118"), ["Vida real", "Bicho · altura no ombro"]);
  assert.deepEqual(facts("tam-046"), ["Vida real", "Torre · altura"]);
  for (const i of TARGETS) {
    assert.match(txt.factsOf(i), /^\p{Lu}[^·]* · [^·\d]+$/u, i.name);
    assert.ok(!/Mundo real|bichos|veículos/i.test(facts(i.id).join()), i.name);
  }
  const hit = { points: 100, lostLife: false, hit: true };
  const miss = { points: 0, lostLife: true, hit: false };
  assert.deepEqual(s.recordOf(0, []), { best: 0, left: 1, beaten: false });
  assert.deepEqual(s.recordOf(0, [hit]), { best: 1, left: 1, beaten: true });
  assert.deepEqual(s.recordOf(3, [hit]), { best: 3, left: 3, beaten: false });
  assert.deepEqual(s.recordOf(3, [hit, hit, hit]), { best: 3, left: 1, beaten: false });
  assert.deepEqual(s.recordOf(1, [hit, hit, miss]), { best: 2, left: 3, beaten: false });
});
ok("I5: a faixa mostra sempre o recorde atual, do 0 em diante, também depois da resposta", () => {
  const hit = { points: 100, lostLife: false, hit: true };
  const miss = { points: 0, lostLife: true, hit: false };
  const best = (saved, rounds) => txt.recordText(s.recordOf(saved, rounds)).best;
  assert.deepEqual([best(0, []), best(0, [hit]), best(0, [hit, hit]), best(0, [hit, hit, miss]), best(0, [miss]), best(5, [hit])], ["0", "1", "2", "2", "0", "5"]);
  // L5: sem recorde, nada embaixo do número; o leitor de tela diz o 0
  assert.equal(txt.recordText(s.recordOf(0, [])).state, "");
  assert.equal(txt.SCALE_TEXT.srRecord(0, ""), "Recorde de sequência: 0.");
  // W3: sem "faltam N para bater"; quando bate, "Recorde!"
  assert.equal(txt.SCALE_TEXT.srRecord(3, txt.recordText(s.recordOf(3, [hit])).state), "Recorde de sequência: 3.");
  assert.equal(txt.SCALE_TEXT.srRecord(1, txt.recordText(s.recordOf(0, [hit])).state), "Recorde de sequência: 1, recorde!.");
});
ok("I6: sem parêntese no título e nos botões; ele fica na pílula (as frases estão no T7, T1 e T6)", () => {
  for (const i of ITEMS) {
    for (const t of [txt.plainName(i.name), txt.plainName(txt.shortName(i))]) assert.ok(t && !/[()]/.test(t), t);
    for (const short of [false, true]) {
      assert.ok(!/[()]/.test(txt.questionOf({ mode: "cravar", target: i }, short).join("")), i.name);
      for (const small of i.role === "target" ? m.smallsOf(i, ITEMS) : []) assert.ok(!/[()]/.test(txt.questionOf({ mode: "empilhar", target: i, small }, short).join("")), i.name);
    }
  }
  assert.equal(txt.plainName(by("tam-055").name), "Big Ben");
  // AB3: o complemento saiu do nome também na pílula
  assert.equal(txt.pillName(by("tam-121"), "5,7 m"), "Girafa");
  assert.equal(of(p.compareLines([by("tam-121"), by("tam-045")], true), "sizes"), "A girafa tem 5,7 m; o Pikachu, 0,40 m.");
});
ok("I7: a pílula não repete o número do nome", () => {
  const pill = (id) => [txt.pillName(by(id), "1 m"), txt.pillSize(by(id))];
  assert.deepEqual(pill("tam-059"), ["Pessoa", "1,7 m"]); // 14, A: a altura saiu do nome; a pílula usa o formato da tela
  assert.deepEqual(pill("tam-058"), ["Ônibus urbano", "12 m"]);
  assert.deepEqual(pill("tam-045"), ["Pikachu", "0,40 m"]);
  assert.equal(txt.pillName(by("tam-059"), "", true), "Pessoa");
  for (const i of ITEMS) for (const short of [false, true]) assert.ok(!/\d\s*m\b/.test(txt.pillName(i, "?", short)), i.name);
});
// a barra mostra o veredito e, ao lado, o apoio: lidos juntos, cada um fecha com pontuação
const saidOf = (word, { support }) => [word, support.text.charAt(0).toUpperCase() + support.text.slice(1)].map((t) => (/[.!?]$/.test(t) ? t : `${t}.`)).join(" ");
ok("I8: veredito e apoio com pontuação e sem repetir a palavra, nos 3 modos", () => {
  const said = (v, lines) => {
    const word = txt.SCALE_TEXT.verdict[v];
    for (const support of lines.supports) {
      const t = saidOf(word, { support });
      assert.match(t, /^(Isso!|Quase\.|Errou\.) [\p{Lu}\d][^.!]*[.!]$/u, t);
      // "quase igual" depois de "Isso!" pode; o mesmo radical do veredito, não
      assert.ok(!new RegExp(word.slice(0, 4), "i").test(support.text), t);
    }
  };
  for (const x of [1, 1.05, 1.3, 2]) said(s.verdictOf(s.cravarResult(4.5 * x, 4.5)), p.cravarLines(by("tam-035"), 4.5 * x));
  for (const hit of [true, false]) said(hit ? "hit" : "miss", p.compareLines([by("tam-035"), by("tam-045")], hit));
  const round = { mode: "empilhar", target: by("tam-035"), small: by("tam-045") };
  for (const k of [11, 10, 13, 6, 20]) said(s.verdictOf(m.stackResult(k, m.copiesOf(round))), p.stackLines(round, k));
  assert.equal(saidOf("Errou", { support: p.stackLines(round, 6).supports.find((l) => l.key === "side") }), "Errou. Faltaram 5.");
});
ok("I9 Qual é maior?: antes da resposta, as duas com a mesma altura e dentro da vaga, em todo par", () => {
  for (const slot of [{ w: 143, h: 165 }, { w: 509, h: 340 }])
    for (const a of TARGETS)
      for (const b of TARGETS) {
        if (!s.canPair(a, b) || s.isWide(a) !== s.isWide(b)) continue;
        const sizes = [a, b].map((i) => s.sizeAt(i, i.meters));
        const px = s.sameHeight(sizes, slot);
        const [ha, hb] = sizes.map((x, k) => x.h * px[k]);
        assert.ok(Math.abs(ha - hb) < 1e-6 && ha <= slot.h + 1e-6, `${a.name} × ${b.name}`);
        sizes.forEach((x, k) => assert.ok(x.w * px[k] <= slot.w + 1e-6));
        // encosta num dos limites: não encolhe à toa
        assert.ok(Math.abs(ha - slot.h) < 1e-6 || sizes.some((x, k) => Math.abs(x.w * px[k] - slot.w) < 1e-6));
      }
});
ok("J1: a rodada recém-aberta ignora resposta por 400 ms, e a tecla segurada depois disso também", () => {
  assert.equal(m.ANSWER_LOCK_MS, 400);
  assert.deepEqual([0, 120, 399, 400, 5000].map((t) => m.canAnswer(1000, 1000 + t, false)), [false, false, false, true, true]);
  assert.deepEqual([0, 500, 5000].map((t) => m.canAnswer(1000, 1000 + t, true)), [false, false, false]);
});
ok("K1, K2 e K6: rodada e tela de fim bloqueadas por 400 ms, toque que começou no bloqueio e tecla em repetição", () => {
  // controles do palpite: só o tempo
  assert.deepEqual([0, 399, 400].map((t) => m.isOpen(1000, 1000 + t)), [false, false, true]);
  // desceu aos 300 ms e soltou aos 450: não vale; desceu aos 400 ou antes de a tela abrir (já virou clique): vale
  assert.deepEqual([1000, 1300, 1399, 1400, 900, -1].map((down) => m.isOpen(1000, 1450, down)), [false, false, false, true, true, true]);
  // resposta e tela de fim: também a tecla segurada, a qualquer tempo
  assert.deepEqual([450, 900, 9000].map((t) => m.canAnswer(1000, 1000 + t, true)), [false, false, false]);
  assert.equal(m.canAnswer(1000, 1450, false, 1300), false);
  assert.equal(m.canAnswer(1000, 1900, false, 1800), true);
});
ok("K7: Próxima e Ver resultado ignoram o 2º clique por 400 ms contados da resposta", () => {
  const answered = 1000;
  // movimento reduzido: a barra aparece na hora; movimento normal: aos 1100 ms já vale, sem espera a mais
  assert.deepEqual([0, 120, 399, 400, 1100].map((t) => m.canAnswer(answered, answered + t, false, answered + t)), [false, false, false, true, true]);
  // desceu no bloqueio e soltou depois; tecla em repetição
  assert.equal(m.canAnswer(answered, answered + 450, false, answered + 200), false);
  assert.equal(m.canAnswer(answered, answered + 1100, true, answered - 50), false);
  // a ligação na tela: a resposta marca a hora e o botão do resultado confere por ela
  const game = readFileSync(new URL("../src/components/scale/ScaleGame.tsx", import.meta.url), "utf8");
  const body = (name) => game.slice(game.indexOf(`  function ${name}(`)).split("\n  }")[0];
  assert.ok(body("answer").includes("answeredAt.current = performance.now();"));
  assert.ok(body("next").includes("if (!canAnswer(answeredAt.current, performance.now(), held.current, pressedAt.current)) return;"));
});
ok("L3: no Cravar, personagem de 1,4 a 2,2 m não é alvo; nos outros modos continua", () => {
  const human = TARGETS.filter(m.humanSized);
  assert.deepEqual(human.map((i) => i.name).sort(), ["Levi Ackerman", "Monkey D. Luffy", "Satoru Gojo", "Saitama", "Vegeta", "Gon Freecss", "All Might", "Gyomei Himejima"].sort());
  assert.ok(!m.cravarTargets(TARGETS).some(m.humanSized));
  assert.equal(m.cravarTargets(TARGETS).length, TARGETS.length - human.length);
  // personagens grandes (Kaido, Barba Branca) seguem como alvo
  assert.ok(m.cravarTargets(TARGETS).some((i) => i.category === "personagem"));
  // 300 partidas sorteadas: nenhum alvo de tamanho de gente
  let mem = m.newMemory();
  let seed = 7;
  const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const seen = new Set();
  for (let k = 0; k < 300; k++) {
    const d = m.deal("cravar", mem, ITEMS, TARGETS, 0, rng);
    if (!d) break;
    seen.add(d.round.target.id);
    mem = d.mem;
  }
  assert.ok(seen.size > 0);
  assert.ok(![...seen].some((id) => human.some((h) => h.id === id)));
});
ok("P1 a P6 e C1 a C11: selo, leitor de tela, confete, tempos e textos do resultado", () => {
  const hit = { points: 100, lostLife: false, hit: true };
  const near = { points: 50, lostLife: false, hit: false };
  const miss = { points: 0, lostLife: true, hit: false };
  // selo do meio (P2 e P3): os pontos reais da rodada, "1 ponto" no singular, "−1 vida" no erro, nada sem ponto
  assert.deepEqual([hit, near, miss, { ...near, points: 1 }, { ...near, points: 73 }].map(txt.sealOf), ["+100 pontos", "+50 pontos", "−1 vida", "+1 ponto", "+73 pontos"]);
  assert.equal(txt.sealOf({ points: 0, lostLife: false, hit: false }), null);
  // leitor de tela (C9): uma frase, o veredito uma vez
  assert.deepEqual([hit, near, miss].map(txt.resultSaid), ["Isso! +100 pontos.", "Quase. +50 pontos.", "Errou. −1 vida."]);
  for (const r of [hit, near, miss]) assert.equal(txt.resultSaid(r).split(txt.SCALE_TEXT.verdict[s.verdictOf(r)]).length, 2);
  // Cravar, Qual é maior? e Empilhar dão resultados com selo
  assert.equal(txt.sealOf(s.cravarResult(10, 10)), `+${s.cravarResult(10, 10).points} pontos`);
  assert.equal(txt.sealOf(m.stackResult(8, 11)), "−1 vida");
  // confete só no "Isso!" (C3)
  assert.deepEqual([hit, near, miss].map(m.confettiFor), [true, false, false]);
  // ordem e tempos (G7 e seção 2): travado, tamanho real, resultado; selo 1,8 s + 0,3 s; contagem em 900 ms
  assert.deepEqual(m.REVEAL_STEPS, [[1, 0], [2, 200], [3, 1100]]);
  assert.deepEqual([m.SEAL_SHOW_MS, m.SEAL_FADE_MS, m.SEAL_MS, m.COUNT_MS], [1800, 300, 2100, 900]);
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  assert.match(css, /--animate-seal: seal 2\.1s /);
  // contagem do placar: começa no total antigo, sobe sem voltar, inteira, e chega no novo total em 900 ms
  const steps = [0, 100, 300, 450, 600, 899, 900, 2000].map((t) => m.countAt(250, 350, t));
  assert.equal(steps[0], 250);
  assert.deepEqual(steps.slice(-2), [350, 350]);
  for (let k = 1; k < steps.length; k++) assert.ok(steps[k] >= steps[k - 1] && Number.isInteger(steps[k]));
  assert.ok(m.countAt(250, 350, 450) > 300, "ease-out: mais da metade na metade do tempo");
  // P1 e P5: a barra não tem pontos, "sequência +1" nem "Fontes"; P6: rótulo genérico do Empilhar
  const bar = readFileSync(new URL("../src/components/scale/ResultBar.tsx", import.meta.url), "utf8");
  for (const gone of ["last.points", "sequenceUp", "missLife", "Sources"]) assert.ok(!bar.includes(gone), gone);
  assert.equal(txt.SCALE_TEXT.stackLabel, "Quantos empilhados?");
  const stack = readFileSync(new URL("../src/components/scale/StackGame.tsx", import.meta.url), "utf8");
  assert.ok(stack.includes("{SCALE_TEXT.stackLabel}") && !stack.includes("howMany("));
});
ok("L6: todo texto visível do modo começa com maiúscula (exceções: número, unidade, sinal e marca)", () => {
  const first = (where, t) => assert.ok(!t || /^[\p{Lu}\d+−×?(«"]/u.test(t) || /^iPhone/.test(t), `${where}: "${t}"`);
  // os rótulos de SCALE_TEXT; ficam de fora só os pedaços que entram no meio de uma frase ou só no leitor de tela
  const MIDDLE = new Set(["measure", "lengthShort", "origin", "isBigger", "pointsWord", "hintSr", "copiesHint", "lives", "rounds", "roundWord", "srRounds"]);
  const walk = (o, path) => {
    for (const [k, v] of Object.entries(o)) {
      if (MIDDLE.has(k)) continue;
      if (typeof v === "string") first(path + k, v);
      else if (typeof v === "function") for (const n of [1, 3]) first(`${path}${k}(${n})`, String(v(n, "Ana", "Bia", "Caio")));
      else if (v && typeof v === "object") walk(v, `${path}${k}.`);
    }
  };
  walk(txt.SCALE_TEXT, "");
  // apoio e frase do resultado, nos 3 modos, em todos os alvos
  const lines = (where, l) => {
    for (const x of l.supports) first(`${where} apoio`, x.text);
    for (const x of l.phrases) first(`${where} frase`, x.text);
  };
  for (const t of TARGETS) for (const k of [0.3, 0.9, 1, 1.1, 1.6, 2, 3]) lines(`Cravar ${t.name}`, p.cravarLines(t, t.meters * k));
  for (let i = 1; i < TARGETS.length; i++) for (const hit of [true, false]) lines("Qual é maior?", p.compareLines([TARGETS[i - 1], TARGETS[i]], hit));
  for (const target of m.stackTargets(ITEMS, STACK))
    for (const small of m.smallsOf(target, ITEMS)) {
      const round = { mode: "empilhar", target, small };
      const real = m.copiesOf(round);
      for (const k of [1, real - 3, real - 1, real, real + 1, real + 4, 30]) if (k >= 1 && k <= 30) lines("Empilhar", p.stackLines(round, k));
    }
  // faixa do recorde, selo, perguntas, fichas e nomes
  for (const [saved, n] of [[0, 0], [3, 1], [3, 5], [1, 0]]) first("recorde", txt.recordText(s.recordOf(saved, Array(n).fill({ points: 100, lostLife: false, hit: true }))).state);
  for (const r of [{ points: 100, lostLife: false }, { points: 0, lostLife: true }]) first("selo", txt.sealOf(r));
  for (const i of ITEMS) {
    for (const t of [txt.factsOf(i), txt.workOf(i), txt.shortName(i), txt.pillName(i, "?"), txt.pillName(i, "?", true)]) first(i.name, t);
    if (i.role === "target") {
      first("pergunta", txt.questionOf({ mode: "cravar", target: i }).join(""));
      for (const small of m.smallsOf(i, ITEMS)) first("pergunta", txt.questionOf({ mode: "empilhar", target: i, small }).join(""));
    }
  }
  for (const k of Object.keys(txt.MODE_NAME)) {
    first("modo", txt.MODE_NAME[k]);
    first("título", txt.MODE_TITLE[k]);
  }
});
ok("Q1 e Q2: frase no centro da barra e selo sem encostar em etiqueta", () => {
  // Q1: no computador, o mesmo padding dos dois lados da grade 1fr auto 1fr: o centro da frase é o centro da barra
  const bar = readFileSync(new URL("../src/components/scale/ResultBar.tsx", import.meta.url), "utf8");
  // (AB5: 16 px no celular e 24 no computador, iguais dos dois lados)
  // (AB14: o padding dos lados está na forma comum, BAR_SHAPE, a mesma do controle)
  const shape = readFileSync(new URL("../src/components/scale/ControlBar.tsx", import.meta.url), "utf8").match(/export const BAR_SHAPE = [`"]([^`"]+)[`"];/)[1];
  assert.ok(bar.includes("${BAR_SHAPE}") && shape.includes("px-4") && shape.includes("lg:px-6") && !/lg:p[lr]-/.test(bar + shape));
  // Q2: celular (375 e 390) e computador; selo de 52 e 64 px
  const seal = { w: 170, h: 52 };
  const plot = { w: 300, h: 260 };
  const at45 = 260 * 0.45 - 26;
  const gap = (t, b) => t + seal.h + m.SEAL_GAP <= b.top || t >= b.bottom + m.SEAL_GAP;
  // nada embaixo: fica nos 45%
  assert.equal(m.sealTop(plot, seal, []), at45);
  // etiqueta fora da faixa do selo (na coluna da ponta): também
  assert.equal(m.sealTop(plot, seal, [{ top: 90, bottom: 116, left: 0, right: 50 }]), at45);
  // "Sua escolha" ou "N empilhados" bem no meio do selo: vai para o lugar livre mais perto, com 8 px de folga
  for (const tag of [{ top: 95, bottom: 121, left: 100, right: 200 }, { top: 120, bottom: 146, left: 140, right: 260 }, { top: 60, bottom: 86, left: 120, right: 180 }]) {
    const t = m.sealTop(plot, seal, [tag]);
    assert.ok(gap(t, tag), JSON.stringify({ t, tag }));
    assert.ok(t >= 0 && t + seal.h <= plot.h);
  }
  // fichas em cima (Qual é maior?) e etiqueta no meio: cabe entre elas ou embaixo, nunca em cima de nenhuma
  const facts = [{ top: 4, bottom: 44, left: 10, right: 145 }, { top: 4, bottom: 44, left: 155, right: 290 }];
  const tag = { top: 100, bottom: 126, left: 110, right: 210 };
  const t = m.sealTop(plot, seal, [...facts, tag]);
  for (const b of [...facts, tag]) assert.ok(gap(t, b), JSON.stringify({ t, b }));
  // sem lugar livre nenhum, fica nos 45% (dentro do quadro)
  assert.equal(m.sealTop({ w: 300, h: 60 }, seal, [{ top: 0, bottom: 60, left: 0, right: 300 }]), Math.max(0, 60 * 0.45 - 26));
  // os elementos marcados: etiquetas (Tag) e fichas do Qual é maior?
  const board = readFileSync(new URL("../src/components/scale/Board.tsx", import.meta.url), "utf8");
  const facts2 = readFileSync(new URL("../src/components/scale/ItemFacts.tsx", import.meta.url), "utf8");
  assert.ok(board.includes("data-seal-avoid") && /<At\s+avoid/.test(board) && facts2.includes("data-seal-avoid"));
});
ok("modo da URL, recorde separado por modo e compartilhar sem spoiler", () => {
  assert.deepEqual(["maior", "empilhar", "cravar", "x", null].map(m.modeOf), ["maior", "empilhar", "cravar", "cravar", "cravar"]);
  const hit = { points: 100, lostLife: false, hit: true };
  const miss = { points: 0, lostLife: true, hit: false };
  s.finishGame([hit, hit, hit, miss, miss, miss], "maior");
  s.finishGame([hit, miss, miss, miss], "empilhar");
  assert.deepEqual(["cravar", "maior", "empilhar"].map((x) => s.loadScale(x).best), [0, 3, 1]);
  // troca de modo no meio: só o recorde, e só se melhorou
  const before = s.loadScale("maior");
  s.keepBest([hit, hit], "maior");
  assert.deepEqual(s.loadScale("maior"), before);
  s.keepBest([hit, hit, hit, hit], "maior");
  assert.deepEqual(s.loadScale("maior"), { ...before, best: 4 });
  const url = `https://aknewme.com/scale${m.scaleQuery("", "maior")}`;
  assert.equal(url, "https://aknewme.com/scale?mode=compare");
  assert.equal(s.shareText([hit, hit, miss], 14, url, "maior"), `Qual é maior? · 2 acertos seguidos · recorde 14\n🟩🟩🟥\n${url}`);
  assert.match(s.shareText([hit, miss], 7, url, "empilhar"), /^Empilhar · 2 rodadas · 100 pts · recorde 7\n/);
});

ok("AD1, AD3 e AD4 (16/12): endereço em inglês (?mode=guess|compare|stack, ?new=1), link antigo aceito e reescrito", () => {
  // AD1: os valores novos; AD3: os antigos ainda abrem o modo certo, e desconhecido abre o Cravar
  assert.deepEqual(["guess", "compare", "stack", "cravar", "maior", "empilhar", "x", null].map(m.modeOf), ["cravar", "maior", "empilhar", "cravar", "maior", "empilhar", "cravar", "cravar"]);
  assert.deepEqual(m.MODES.map((x) => m.scaleQuery("", x)), ["?mode=guess", "?mode=compare", "?mode=stack"]);
  // AD3: reescrita ao abrir (sem modo dado) e na troca (com modo); o resto da query fica
  assert.equal(m.scaleQuery("?modo=maior&video=1"), "?mode=compare&video=1");
  assert.equal(m.scaleQuery("?modo=xyz"), "?mode=guess");
  assert.equal(m.scaleQuery("?mode=stack&modo=maior"), "?mode=stack");
  assert.equal(m.scaleQuery("?modo=maior", "empilhar"), "?mode=stack");
  assert.equal(m.scaleQuery("?video=1"), "?video=1");
  assert.equal(m.scaleQuery(""), "");
  // AD4: ?novos=1 vira ?new=1; os dois ligam o modo de teste
  assert.equal(m.scaleQuery("?modo=cravar&novos=1"), "?mode=guess&new=1");
  assert.ok(m.testingNewIn("?new=1") && m.testingNewIn("?novos=1") && !m.testingNewIn("?video=1") && !m.testingNewIn("?new=0"));
  // AD2: nenhum ?modo= ou ?novos= sobrando no código que monta a URL
  const src = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8");
  for (const f of ["components/scale/ScaleGame.tsx", "components/scale/ScaleEnd.tsx"]) assert.ok(!/\?modo=\$\{|set\("modo"|get\("novos"\)/.test(src(f)), f);
  assert.ok(src("app/scale/page.tsx").includes("{ mode, modo, video }"));
  // AD5: as chaves internas não mudaram
  assert.deepEqual([...m.MODES], ["cravar", "maior", "empilhar"]);
});

ok("S1, S3, S4 e W1 a W5 (04/12, noite): título sem roxo e em 1 linha, faixa só com a régua nos 3 modos, números só na resposta", () => {
  const file = (f) => readFileSync(new URL(`../src/components/scale/${f}`, import.meta.url), "utf8");
  // S1: nenhuma parte do título em grape; W5: uma linha só (sem quebra), a letra diminui na conta da largura
  const title = file("RoundTitle.tsx");
  assert.ok(!title.includes("text-grape") && title.includes("whitespace-nowrap") && !title.includes("text-balance"));
  // W2: a ficha do Qual é maior? só com o tipo, numa linha, à mesma distância do topo que os botões da borda de baixo
  const facts = file("ItemFacts.tsx");
  assert.ok(facts.includes("kindOf(item)") && !facts.includes("workOf") && facts.includes("whitespace-nowrap") && facts.includes("BAR_GAP"));
  assert.equal(txt.kindOf(by("tam-044")), txt.factsOf(by("tam-044")).split(" · ")[0]);
  // W1 (substituído pelo AA2: o card inteiro é o botão; o teste "AA" confere)
  assert.ok(!/lg:h-\[63px\]|lg:text-\[22px\]/.test(file("ScaleCard.tsx")));
  // W3 e W4: sem "faltam N para bater"; recorde e quadradinhos na linha embaixo do quadro, nos 3 modos
  assert.ok(!("toBeat" in txt.SCALE_TEXT));
  assert.equal(txt.recordText(s.recordOf(3, [])).state, "");
  // (AB15/AB16: a linha de baixo só com as últimas jogadas; o recorde foi para o placar)
  assert.ok(file("Board.tsx").includes("<RecordLine recent={recent} />"));
  for (const f of ["CravarGame.tsx", "CompareGame.tsx", "StackGame.tsx"]) assert.match(file(f), /recent=\{recent\}/, f);
  assert.equal(txt.SCALE_TEXT.srRounds(["hit", "miss"].map((v) => txt.SCALE_TEXT.roundWord[v])), "Últimas rodadas: acerto, erro.");
  // S3 (desfaz o G1): o Cravar tem a faixa (sem strip={false}), e o esqueleto também. W4: a faixa só tem a régua
  const cravar = file("CravarGame.tsx");
  assert.ok(!cravar.includes("strip={false}") && !cravar.includes("usePlot(false)"));
  for (const f of ["CravarGame.tsx", "CompareGame.tsx", "StackGame.tsx"]) assert.ok(!file(f).includes("band="), `${f}: o recorde saiu da faixa (W4)`);
  // Z1: o carregando é o padrão do site (o esqueleto saiu)
  assert.ok(file("ScaleGame.tsx").includes("<Loading />") && !file("ScaleGame.tsx").includes("ScaleSkeleton"));
  // S4: régua antes da resposta, sem números; os números entram com a resposta (Cravar na revelação)
  assert.match(cravar, /<Ruler [^\n]*numbers=\{revealing\}/);
  // (09, P5: o Qual é maior? ficou sem régua; o teste "09" confere)
  // o número some com opacidade: o espaço fica e nada pula quando ele entra (S4, S5)
  assert.match(file("Ruler.tsx"), /numbers \? "" : "opacity-0"/);
});

ok("Y4 alça do Empilhar: 14 px = 1 peça; para em 1 e em 30, sem guardar o que passou da borda", () => {
  assert.equal(m.DRAG_PX_PIECE, 14);
  assert.equal(m.TAG_ROOM, 48);
  const go = (n0, ...dys) => {
    let st = { n: n0, anchor: { n: n0, dy: 0 } };
    for (const dy of dys) st = m.dragCopies(st.anchor, dy);
    return st.n;
  };
  assert.equal(go(10, -14), 11);
  assert.equal(go(10, 14), 9);
  assert.equal(go(10, -6), 10);
  assert.equal(go(10, -70), 15);
  assert.equal(go(10, 0), 10);
  assert.equal(go(10, -14 * 100), m.MAX_COPIES);
  assert.equal(go(10, 14 * 100), 1);
  // na borda para de contar: subir 100 peças e descer 14 px tira 1 (não precisa "desfazer" o que passou)
  assert.equal(go(10, -1400, -1386), m.MAX_COPIES - 1);
  assert.equal(go(3, 1400, 1386), 2);
  for (let dy = -800; dy <= 800; dy += 5) {
    const k = go(15, dy);
    assert.ok(k >= 1 && k <= m.MAX_COPIES && Number.isInteger(k));
  }
});
ok("Y-C11 o arrasto não responde: só mexe no palpite com a rodada aberta e sem travar; a nota sai só do palpite", () => {
  const file = (f) => readFileSync(new URL(`../src/components/scale/${f}`, import.meta.url), "utf8");
  for (const f of ["CravarGame.tsx", "StackGame.tsx"]) {
    const c = file(f);
    const drags = [...c.matchAll(/useDrag\(([\s\S]*?)\n {2}\);/g)].map((x) => x[1]);
    assert.equal(drags.length, 2, `${f}: corpo e alça`);
    for (const d of drags) {
      assert.match(d, /return !locked && open\(\);/, f);
      assert.ok(!/onAnswer|confirm\(|ready\(/.test(d), `${f}: o arrasto não confirma`);
    }
    // a alça e a área só existem antes de confirmar (Y5 e Y11)
    assert.match(c, /\{!locked && <DragBox [^\n]*body=\{body\} grab=\{grab\} \/>\}/, f);
    // a resposta não usa a posição
    const answer = c.match(/onAnswer\(([^\n]*)\);/)[1];
    assert.ok(!/\bx\b|spot/.test(answer), answer);
  }
  const grab = file("DragBox.tsx");
  assert.ok(grab.includes('aria-hidden="true"') && grab.includes("tabIndex={-1}") && grab.includes("touch-none") && grab.includes("cursor-nesw-resize"));
  const kit = file("boardKit.ts");
  assert.match(kit, /onMouseDown: \(e: React\.MouseEvent\) => e\.preventDefault\(\)/);
  assert.match(kit, /onPointerDown\(e[^\n]*\{\n\s*e\.preventDefault\(\);/);
  // o Qual é maior? não arrasta (Y-C12)
  assert.ok(!file("CompareGame.tsx").includes("useDrag"));
});
ok('Z1 a Z8 (07/12, tarde): carregando, hover e botões do Qual é maior?, faixas, barra do Cravar, caixa de arrastar e "Perdeu"', () => {
  const file = (f) => readFileSync(new URL(`../src/components/scale/${f}`, import.meta.url), "utf8");
  const cravar = file("CravarGame.tsx");
  const compare = file("CompareGame.tsx");
  // Z1: o esqueleto saiu; o carregando ocupa o lugar do quadro
  assert.ok(!existsSync(new URL("../src/components/scale/ScaleSkeleton.tsx", import.meta.url)));
  assert.match(file("Board.tsx"), /export const LOADING_BOX = `flex items-center justify-center \$\{FRAME_SIZE\}`/);
  // Z2 e Z4 (substituídos pela spec 09): hover é a borda grape do card, e os dois botões são lime, sem sombra própria
  assert.match(file("ScaleCard.tsx"), /step === 0 \? "border-lavender hover:border-grape"/);
  assert.ok(!/[^-]shadow-\[/.test(compare + file("ScaleCard.tsx")) && !file("ControlBar.tsx").includes("LIME_EDGE"));
  // Z5: sem número nem "Seu palpite" na barra e em cima da silhueta; − e + dentro do controle, que o leitor de tela lê em metros
  assert.ok(!cravar.includes("<Tag") && !cravar.includes("guessTag"));
  const spin = file("GuessSpin.tsx");
  assert.ok(!spin.includes("guessTag") && !spin.includes("guessNumber") && spin.includes("aria-valuetext={spokenMeters(meters)}"));
  assert.match(cravar, /<GuessSpin [^\n]*>\s*<ScaleStepper quiet hold dir=\{-1\}[^\n]*\/>\s*<ScaleStepper quiet hold dir=\{1\}/);
  // Z6: a alça do canto aumenta para cima e para a direita, com o passo do Y3/Y4
  assert.match(cravar, /dragGuess\(from\.current\.m, dy - dx\)/);
  assert.match(file("StackGame.tsx"), /dragCopies\(anchor\.current, dy - dx\)/);
  const box = file("DragBox.tsx");
  assert.ok(box.includes("border-[1.5px] border-dashed border-grape") && box.includes("rounded-lg") && box.includes("opacity-40"));
  // Z7: na última vida, "Perdeu" no selo e no leitor de tela, nos 3 modos; nos outros erros, "−1 vida"
  const miss = { points: 0, lostLife: true, hit: false };
  assert.equal(txt.sealOf(miss, true), "Perdeu");
  assert.equal(txt.sealOf(miss), "−1 vida");
  assert.equal(txt.resultSaid(miss, true), "Perdeu.");
  assert.equal(txt.resultSaid(miss), "Errou. −1 vida.");
  assert.equal(txt.sealOf({ points: 100, lostLife: false, hit: true }, true), "+100 pontos");
  for (const f of ["CravarGame.tsx", "CompareGame.tsx", "StackGame.tsx"]) assert.match(file(f), /over=\{reveal\?\.lives === 0\}/, f);
  assert.match(file("ScaleGame.tsx"), /resultSaid\(r, left === 0\)/);
  // Z8: o Cravar sem a frase do meio; os outros dois com ela
  assert.match(cravar, /<ResultBar [^\n]*phrase=\{false\}/);
  for (const f of ["CompareGame.tsx", "StackGame.tsx"]) assert.ok(!file(f).includes("phrase={false}"), f);
});

ok("09 Qual é maior? em cards (A1 a A19, o que dá para conferir sem navegador) e cores dos quadradinhos", () => {
  const file = (f) => readFileSync(new URL(`../src/components/scale/${f}`, import.meta.url), "utf8");
  const compare = file("CompareGame.tsx");
  const card = file("ScaleCard.tsx");
  // A4 e P5: sem régua, faixa, pílulas, fichas nem chão neste modo
  for (const gone of ["<Ruler", "<ItemFacts", "<LabelPill", "pills="]) assert.ok(!compare.includes(gone), gone);
  assert.match(compare, /strip=\{false\}/);
  assert.match(compare, /floor=\{false\}/);
  assert.match(file("Board.tsx"), /\{pills !== undefined && \(/);
  // A6 e P2 (AA2: o card inteiro é o único botão; o teste "AA" confere o resto)
  assert.equal((card.match(/onClick=/g) ?? []).length, 1);
  assert.ok(!compare.includes("onClick"));
  // A5 e A7: o tamanho só a partir do passo 2, numa linha reservada; P1: a obra visível antes
  // (specs/tamanho/12, CL1: a palavra "comprimento" entra antes; o número continua só do passo 2 em diante)
  assert.match(card, /\{step >= 2 && formatSize\(item\.meters\)\}/);
  // (a linha da obra saiu no AA22 e voltou no AB2)
  assert.match(card, /\{workOf\(item\)\}/);
  // A8 e P6: o certo com borda ink e faixa lime, o errado com borda danger e "Você escolheu"; silhueta grape (nunca lime)
  // (AB12: a borda do escolhido fica clara no tom do estado; AB11: rodapé blush no escolhido errado)
  assert.ok(card.includes('const edge = hit ? "border-lime-deep" : wrong ? "border-blush-deep" :') && !/\bring-/.test(card));
  assert.ok(card.includes('${right ? "bg-lime" : wrong ? "bg-blush" : "bg-track"}'));
  assert.match(card, /\{wrong && \(\s*<span[^>]*bg-danger[^>]*>\s*\{SCALE_TEXT\.chosen\}/);
  assert.ok(!card.includes("text-lime"));
  // A9: o "OU" sai no passo 3 (o selo do meio entra no lugar)
  assert.match(compare, /\{step < 3 && \(/);
  // A11, A18 e A19: uma fonte só, verde, amarelo com borda ink, danger; o verde é token
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  assert.match(css, /--color-green: #15803d;/);
  // (AB7 e AB10: os quadradinhos usam as cores das barras do resultado: lime no acerto, blush no erro)
  assert.match(file("ScaleEnd.tsx"), /TILE_BG: Record<string, string> = \{ "🟩": "bg-lime", "🟨": "border-\[1\.5px\] border-ink bg-sun", "🟥": "bg-blush" \}/);
  // (AB15: a linha de baixo usa o RecentTiles, que tira as cores do TILE_BG)
  assert.match(readFileSync(new URL("../src/components/RecentTiles.tsx", import.meta.url), "utf8"), /import \{ TILE_BG \} from "@\/components\/scale\/ScaleEnd"/);
  // contraste WCAG: o danger (texto de erro, "Você escolheu") continua acima de 3:1 no paper; o blush-deep da borda é token
  const hex = (name) => css.match(new RegExp(`--color-${name}: (#[0-9a-f]{6})`))[1];
  const lum = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, k) => s + c * [0.2126, 0.7152, 0.0722][k], 0);
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  assert.ok(ratio(hex("danger"), hex("paper")) >= 3);
  assert.ok(lum(hex("blush-deep")) < lum(hex("blush")) && lum(hex("lime-deep")) < lum(hex("lime")));
});
ok("AA1 a AA6 (ajustes do dono depois das figuras novas): sem pingue-pongue, card-botão, OU pulsando, 10 quadradinhos, silhuetas e fundo", () => {
  const file = (f) => readFileSync(new URL(`../src/components/scale/${f}`, import.meta.url), "utf8");
  const card = file("ScaleCard.tsx");
  const compare = file("CompareGame.tsx");
  // AA1: a mesa de pingue-pongue saiu (item, silhueta e textos)
  assert.ok(!RAW.some((i) => i.id === "tam-113") && !("tam-113" in FILES) && !existsSync(new URL("../public/scale/tam-113.svg", import.meta.url)));
  assert.ok(!readFileSync(new URL("../src/data/tamanho/articles.ts", import.meta.url), "utf8").includes("tam-113"));
  // AA2: o card inteiro é o botão, com "Escolher {nome}"; o botão "Esse é maior" saiu; teclado, foco, hover e trava continuam
  assert.equal(txt.SCALE_TEXT.choose, "Escolher");
  assert.ok(!("thisIsBigger" in txt.SCALE_TEXT) && !card.includes("CHOICE") && (card.match(/<button/g) ?? []).length === 1);
  assert.match(card, /<button\s+ref=\{buttonRef\}\s+type="button"\s+aria-label=\{`\$\{SCALE_TEXT\.choose\} \$\{plainName\(item\.name\)\}`\}\s+aria-describedby=\{id\}\s+aria-disabled=\{step > 0\}\s+onClick=\{onChoose\}/);
  assert.ok(card.includes("focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-grape"));
  assert.ok(compare.includes('e.key === "ArrowLeft" || e.key === "1"') && compare.includes("if (reveal || !ready()) return;"));
  // AA3: o vão do meio cresce 16 px no celular e 24 no computador; o OU pulsa com o sonar do site (parado com movimento reduzido)
  assert.ok(compare.includes("_64px_") && compare.includes("_88px_"));
  assert.match(compare, /animate-sonar rounded-full bg-ink/);
  // AA4: 10 quadradinhos sempre, com os últimos 10 resultados do modo guardados no aparelho, separados por modo
  assert.equal(s.RECENT_TILES, 10);
  assert.deepEqual(s.loadRecent("empilhar"), []);
  const miss = { points: 0, lostLife: true, hit: false };
  const near = { points: 50, lostLife: false, hit: false };
  const hit = { points: 100, lostLife: false, hit: true };
  for (let k = 0; k < 12; k++) s.addRecent("empilhar", k === 11 ? miss : k === 10 ? near : hit);
  assert.deepEqual(s.loadRecent("empilhar"), [...Array(8).fill("hit"), "near", "miss"]);
  assert.deepEqual(s.loadRecent("maior"), []);
  localStorage.setItem("aknewme.scale.maior.recent", "lixo");
  assert.deepEqual(s.loadRecent("maior"), []);
  const line = file("RecordLine.tsx");
  // (AB15 trocou os 10 quadradinhos vazios pelas "Últimas jogadas" do Mais ou Menos: sem jogadas, a linha fica vazia)
  assert.ok(line.includes("<RecentTiles results={recent.list.map((v) => v !== \"miss\")}"));
  assert.match(file("ScaleGame.tsx"), /<div className=\{SOURCES_BOX\}>\s*<RecordLine /);
  // AA5 (com o teto de largura do AA10): antes da resposta, a altura comum vai até 80% da vaga; o mais largo cabe pela largura
  const slot = { w: 300, h: 400 };
  const cap = { w: slot.w * 0.9, h: slot.h * 0.8 };
  const tall = s.sameHeight([{ w: 0.5, h: 2 }, { w: 0.3, h: 1 }], cap);
  assert.equal(tall[0] * 2, 320);
  const wide = s.sameHeight([{ w: 10, h: 1 }, { w: 1, h: 1 }], cap);
  assert.ok(wide[0] * 10 <= cap.w + 1e-9 && wide[0] * 1 <= 320);
  // AA6: fundo branco na área da silhueta, numa constante fácil de desfazer; a borda lavanda de 2 px continua
  assert.match(card, /export const AREA_BG = "bg-paper";/);
  assert.ok(card.includes('${hit ? "" : AREA_BG}'));
  assert.ok(card.includes("rounded-2xl border-2") && card.includes('"bg-paper"') && card.includes('"border-lavender hover:border-grape"'));
});
ok("AA7 a AA14: cards 50/50, mais largos e alinhados, escolhido sem crescer, teto e centro da silhueta, filete, quadradinho a cada resposta", () => {
  const file = (f) => readFileSync(new URL(`../src/components/scale/${f}`, import.meta.url), "utf8");
  const compare = file("CompareGame.tsx");
  const card = file("ScaleCard.tsx");
  // AA7: as duas colunas dos cards são iguais e somam 100% menos o vão; nenhuma é fr, auto, fit-content ou min/max-content
  const cols = compare.match(/export const CARD_COLUMNS = "([^"]+)";/)[1].split(" ");
  for (const c of cols) {
    const [, a, gap, b] = c.match(/grid-cols-\[calc\(50%-(\d+)px\)_(\d+)px_calc\(50%-(\d+)px\)\]$/);
    assert.ok(a === b && Number(a) * 2 === Number(gap), c);
  }
  assert.deepEqual(cols.map((c) => c.match(/_(\d+)px_/)[1]), ["64", "88"]);
  assert.ok(!/\bfr\b|auto|fit|content/.test(cols.join(" ")));
  assert.ok(!/w-fit|fit-content|justify-self|max-content|min-content/.test(compare + card));
  // AA14: no computador, 8 px de margem dos lados em vez de 24 (cada card 16 px mais largo); o celular fica como estava
  assert.ok(compare.includes("grid ${CARD_COLUMNS} grid-rows-[minmax(0,1fr)] ${CARD_PAD}"));
  // AA7 e AA8: o card preenche a célula na largura e na altura (mesmo topo e mesma base)
  // (AB17: a célula não corta mais, para a sombra e o foco do card aparecerem; o card continua com overflow-hidden)
  assert.ok(compare.includes("row-start-1 flex h-full min-h-0 w-full min-w-0 ${"));
  assert.ok(card.includes("flex h-full min-h-0 w-full min-w-0 flex-1"));
  // AA8: o "ou" centrado na altura dos cards (sem o deslocamento para cima)
  assert.ok(compare.includes('className="col-start-2 row-start-1 flex items-center justify-center"') && !/pb-16|lg:pb-20/.test(compare));
  // AA9 (e AA19): nada cresce na resposta: sem contorno no escolhido, sem ring, sem scale; acerto = card lime e confete
  assert.ok(!/chosen \? "outline/.test(card) && !/\bscale-|hover:scale|animate-beat/.test(card));
  assert.ok(card.includes("const hit = right && chosen;") && card.includes('${hit ? "bg-lime" : "bg-paper"}'));
  assert.ok(m.confettiFor({ points: 100, lostLife: false, hit: true }) && !m.confettiFor({ points: 0, lostLife: true, hit: false }));
  // AA10: antes e depois da resposta, a maior silhueta vai até 80% da altura e 90% da largura da vaga; a outra na mesma escala
  assert.match(compare, /export const SILHOUETTE_MAX = \{ w: 0\.9, h: 0\.8 \};/);
  assert.ok(compare.includes("const to = fitScale(sizes, cap);") && compare.includes("const before = sizes.map((x) => fitScale([x], cap));"));
  const box = { w: 200, h: 400 };
  for (const sizes of [[{ w: 1, h: 5 }, { w: 0.3, h: 1 }], [{ w: 12, h: 3 }, { w: 1, h: 1.8 }]]) {
    const px = s.fitScale(sizes, { w: box.w * 0.9, h: box.h * 0.8 });
    const used = Math.max(...sizes.map((x) => Math.max((x.w * px) / box.w / 0.9, (x.h * px) / box.h / 0.8)));
    assert.ok(Math.abs(used - 1) < 1e-9 && sizes.every((x) => x.h * px <= 320 + 1e-9 && x.w * px <= 180 + 1e-9));
  }
  // AA12 (e AA17): filete lavanda fino em cima do nome, com o mesmo respiro em cima e embaixo
  assert.ok(card.includes("border-t border-lavender px-2 py-2.5") && card.includes("lg:py-3.5"));
  // AA13: a silhueta no centro (x e y) da área de cima, em camada absoluta (não empurra o card)
  assert.ok(card.includes('<div className="absolute inset-0 flex items-center justify-center">') && !card.includes("bottom-2 flex justify-center"));
  // AA11: o quadradinho entra com o resultado em toda resposta, nos 3 modos; no ?new=1 também (só não fica guardado)
  const game = file("ScaleGame.tsx");
  assert.ok(game.includes("const nextRecent = testingNew() ? [...recent.list, verdictOf(r)].slice(-RECENT_TILES) : addRecent(mode, r);"));
  assert.match(game, /if \(s !== 3\) return;\s*setRecent\(\(old\) => \(\{ list: nextRecent, total: old\.total \+ 1 \}\)\);/);
});
ok("AA15 a AA22: cores iguais no Mais ou Menos, cards iguais em toda largura, rodapé, centro vertical, sem iPhone, sem 'no ombro' e sem origem", () => {
  const file = (f) => readFileSync(new URL(`../src/components/scale/${f}`, import.meta.url), "utf8");
  const compare = file("CompareGame.tsx");
  const card = file("ScaleCard.tsx");
  // AA15: as últimas jogadas do Mais ou Menos usam as cores dos quadradinhos do Tamanho (TILE_BG), sem lime/blush
  const hl = readFileSync(new URL("../src/components/games/HigherLowerGame.tsx", import.meta.url), "utf8");
  // (AB15: agora pelo componente comum RecentTiles, que usa TILE_BG)
  assert.ok(hl.includes('import RecentTiles from "@/components/RecentTiles";') && hl.includes("<RecentTiles results={recent} first={plays - recent.length} />"));
  assert.ok(readFileSync(new URL("../src/components/RecentTiles.tsx", import.meta.url), "utf8").includes('${TILE_BG[ok ? "🟩" : "🟥"]}'));
  // AA16: largura dos dois cards, conta da grade, em cada largura de tela pedida (padding e vão de CARD_PAD e CARD_COLUMNS)
  const cols = compare.match(/export const CARD_COLUMNS = "([^"]+)";/)[1];
  const [phoneCol, deskCol] = cols.split(" ").map((c) => c.match(/calc\(50%-(\d+)px\)_(\d+)px_calc\(50%-(\d+)px\)/).slice(1).map(Number));
  const pad = compare.match(/export const CARD_PAD = "([^"]+)";/)[1];
  assert.equal(pad, "px-5 py-3 lg:px-6 lg:pt-[99px] lg:pb-2");
  for (const vw of [1920, 1536, 1485, 1440, 1366, 1280, 768, 390, 375]) {
    const desk = vw >= 1024;
    // o quadro tem no máximo max-w-7xl (1280) menos as margens da página; a conta vale para qualquer largura do conteúdo
    const content = Math.min(vw, 1280) - 2 * (desk ? 40 : vw >= 640 ? 24 : 12) - 4 - 2 * (desk ? 24 : 20);
    const [a, gap, b] = desk ? deskCol : phoneCol;
    const left = content * 0.5 - a;
    const right = content * 0.5 - b;
    assert.equal(left, right, `${vw}px`);
    assert.equal(left + gap + right, content, `${vw}px`);
  }
  // nome longo não empurra a coluna: o card (overflow-hidden) e a célula têm min-w-0; colunas fixas. Spec 13 (M6): no celular, o nome
  // quebra em até 2 linhas, sem "…"; no computador, corta como antes
  assert.ok(card.includes('className="line-clamp-2 font-display') && card.includes("lg:line-clamp-none lg:truncate") && card.includes("min-w-0") && card.includes("overflow-hidden") && compare.includes("w-full min-w-0 ${"));
  // AA17: rodapé com fundo lavanda claro (track) e o mesmo padding em cima e embaixo
  assert.ok(card.includes('${right ? "bg-lime" : wrong ? "bg-blush" : "bg-track"}') && card.includes("py-2.5") && card.includes("lg:py-3.5") && !/\b(pt|pb)-/.test(card));
  // (AA18 foi trocado pelo AB1: o teste "AB1 a AB7" confere a altura)
  // AA19: na resposta só a cor muda: borda de 2 px sem ring, sem contorno no escolhido, mesmo padding; o confete do acerto continua
  assert.ok(!/\bring-|outline-offset-3 outline-grape" :|scale-/.test(card.replace(/focus-visible:[^\s`"]+/g, "")));
  assert.ok(card.includes("rounded-2xl border-2 text-left") && card.includes('const edge = hit ? "border-lime-deep" : wrong ? "border-blush-deep"'));
  // AA20: o iPhone 15 saiu (item, silhueta, textos)
  assert.ok(!RAW.some((i) => i.id === "tam-101") && !("tam-101" in FILES) && !existsSync(new URL("../public/scale/tam-101.svg", import.meta.url)));
  assert.ok(!readFileSync(new URL("../src/data/tamanho/articles.ts", import.meta.url), "utf8").includes("tam-101"));
  // AA21: sem "(no ombro)" nos nomes da tela (nem nos curtos); a medida continua no ombro
  const shoulder = ITEMS.filter((i) => i.shoulder);
  assert.ok(shoulder.length >= 4);
  for (const i of shoulder) for (const t of [i.name, txt.shortName(i), txt.pillName(i, "?"), txt.pillName(i, "?", true)]) assert.ok(!/ombro/.test(t), t);
  assert.deepEqual(["tam-118", "tam-114", "tam-135"].map((id) => by(id).name), ["Elefante-africano", "São Bernardo", "Pastor-alemão"]);
  assert.ok(shoulder.every((i) => txt.measureLabel(i).endsWith("no ombro")));
  // (AA22 foi desfeito pelo AB2: o teste "AB1 a AB7" confere a origem)
});
ok("AB1 a AB7 (07/12, noite 2): cards na altura toda, origem de volta, nomes sem complemento, sem zoom, barra do resultado, padding e vermelho", () => {
  const file = (f) => readFileSync(new URL(`../src/components/scale/${f}`, import.meta.url), "utf8");
  const compare = file("CompareGame.tsx");
  const card = file("ScaleCard.tsx");
  // AB1 (com o AB9 por cima): no celular, 12 px em cima e embaixo; no computador, folga de cima = folga de baixo (8 px + a barra)
  const pad = compare.match(/export const CARD_PAD = "([^"]+)";/)[1];
  const board = file("Board.tsx");
  const barH = Number(board.match(/lg:h-\[(\d+)px\]/)[1]);
  const barMb = Number(board.match(/lg:mb-\[(\d+)px\]/)[1]);
  assert.ok(/\bpy-3\b/.test(pad) && pad.includes("lg:pb-2"));
  assert.equal(Number(pad.match(/lg:pt-\[(\d+)px\]/)[1]), 8 + barH + barMb);
  // AB8: antes da resposta, cada silhueta cabe no próprio card (até 80% da altura ou 90% da largura, o que bater primeiro)
  const cap = { w: 300 * 0.9, h: 400 * 0.8 };
  for (const pair of [[{ w: 1.2, h: 2.2 }, { w: 30, h: 6 }], [{ w: 0.3, h: 1.7 }, { w: 2, h: 5 }]]) {
    const each = pair.map((x) => s.fitScale([x], cap));
    for (const [k, x] of pair.entries()) {
      const w = x.w * each[k];
      const h = x.h * each[k];
      assert.ok(w <= cap.w + 1e-9 && h <= cap.h + 1e-9 && (Math.abs(w - cap.w) < 1e-9 || Math.abs(h - cap.h) < 1e-9));
    }
  }
  assert.ok(compare.includes("grid-rows-[minmax(0,1fr)]") && compare.includes("row-start-1 flex h-full"));
  // AB2: a origem volta nos cards e nas pílulas (na revelação, nas pílulas)
  assert.ok(card.includes("{workOf(item)}") && file("LabelPill.tsx").includes("{originOf(item)}"));
  for (const f of ["CravarGame.tsx", "StackGame.tsx"]) assert.equal((file(f).match(/origin=\{step >= 3\}/g) ?? []).length, 2, f);
  // AB3: sem "(máximo)", "(máximo estimado)", "(sem pedestal)" e "(no ombro)" em nenhum nome da tela, curtos também; a medida fica
  // (todos os itens do banco, também os que ainda não estão no jogo)
  const ALL = s.fromJson(RAW, FILES);
  const any = (id) => ALL.find((i) => i.id === id);
  for (const i of ALL) for (const t of [i.name, txt.shortName(i), txt.pillName(i, "?"), txt.pillName(i, "?", true)]) assert.ok(!/máximo|pedestal|ombro/.test(t), t);
  assert.deepEqual(["tam-121", "tam-123", "tam-139", "tam-110"].map((id) => any(id).name), ["Girafa", "Estátua da Liberdade", "Tubarão-branco", "Cavalo"]);
  assert.deepEqual(["tam-121", "tam-123", "tam-139"].map((id) => txt.measureLabel(any(id))), ["altura máxima", "altura sem pedestal", "comprimento máximo"]);
  // 14, A e C: o modo caça saiu (tam-030); a Valkyrie e a pessoa ficam sem detalhe no nome (a pessoa segue referência pelo id)
  assert.deepEqual(["tam-029", "tam-030", "tam-059"].map((id) => any(id)?.name), ["VF-1 Valkyrie", undefined, "Pessoa"]);
  // AB4: nada de escala ou transform no card ao pressionar
  assert.ok(card.includes("transform-none") && card.includes("active:transform-none") && !/active:(scale|translate)|scale-\d/.test(card));
  // AB5: barra do resultado com largura toda, cantos de 16 px (não pílula) e 16/24 px dos lados; altura da caixa igual
  const bar = file("ResultBar.tsx");
  // (AB14 juntou as duas formas em BAR_SHAPE; o teste "AB8 a AB16" confere cantos, largura e padding)
  assert.ok(!bar.includes("rounded-full\"") && bar.includes("${BAR_SHAPE}"));
  assert.ok(file("Board.tsx").includes("lg:h-[78px]"));
  // AB6: padding dos lados da área dos cards: 20 px no celular (era 12) e 24 no computador (era 8)
  assert.ok(/(^| )px-5( |$)/.test(pad) && /lg:px-6/.test(pad));
  // AB7: o quadradinho de erro é o blush da barra de erro, no Tamanho e no Mais ou Menos (com o ícone em ink)
  assert.ok(bar.includes('miss: "bg-blush text-ink"') && file("ScaleEnd.tsx").includes('"🟥": "bg-blush"'));
  assert.ok(readFileSync(new URL("../src/components/RecentTiles.tsx", import.meta.url), "utf8").includes('text-ink max-md:size-5 max-md:text-[10px] ${TILE_BG[ok ? "🟩" : "🟥"]}'));
});
ok("AB8 a AB16 (07/12): silhueta no próprio card, centro vertical, cores dos quadradinhos e das bordas, botões e barra iguais, últimas jogadas e placar de 4", () => {
  const file = (f) => readFileSync(new URL(`../src/components/scale/${f}`, import.meta.url), "utf8");
  const card = file("ScaleCard.tsx");
  const tiles = readFileSync(new URL("../src/components/RecentTiles.tsx", import.meta.url), "utf8");
  // AB10: acerto em lime (o do card certo e da barra de acerto), erro em blush; no Tamanho e no Mais ou Menos (mesmo componente)
  assert.ok(file("ScaleEnd.tsx").includes('"🟩": "bg-lime"') && file("ResultBar.tsx").includes('hit: "bg-lime text-ink"'));
  // AB11: rodapé blush no escolhido errado, como o lime no acerto
  assert.ok(card.includes('${right ? "bg-lime" : wrong ? "bg-blush" : "bg-track"}'));
  // AB12: borda clara no tom do estado só no escolhido (lime-deep no acerto, blush-deep no erro); o outro fica lavanda; 2 px sempre
  assert.ok(card.includes('const edge = hit ? "border-lime-deep" : wrong ? "border-blush-deep" : step === 0 ? "border-lavender hover:border-grape" : "border-lavender";'));
  assert.ok(!/border-ink|border-danger|ring-/.test(card) && card.includes("rounded-2xl border-2 text-left"));
  // AB13: os 3 botões da barra com a mesma classe (44 px no celular, 48 no computador, mesmo padding e letra)
  const control = file("ControlBar.tsx");
  const bar = file("ResultBar.tsx");
  assert.match(control, /export const BAR_BUTTON = "h-11 [^"]*text-base font-bold[^"]*lg:h-12 lg:px-6";/);
  assert.ok(control.includes("${BAR_BUTTON} focus-visible") && bar.includes("${BAR_BUTTON} justify-self-end") && !/lg:h-\[58px\]|text-sm font-bold whitespace-nowrap text-white/.test(bar));
  // AB14: a mesma forma antes e depois (BAR_SHAPE: cantos de 16 px, largura e altura da caixa, 16/24 px dos lados)
  assert.match(control, /export const BAR_SHAPE = `h-full w-full rounded-2xl px-4 [^`]*lg:px-6`;/);
  assert.ok(!control.includes("rounded-full\"") && bar.includes("${BAR_SHAPE}") && control.includes("py-1 lg:flex lg:gap-6 lg:py-0 ${BAR_SHAPE}")); // spec 13 (M10): 3 linhas no celular, py-1
  // AB15: a linha de baixo é o RecentTiles (rótulo, ✓/✕, cores, tamanhos, vazio = nada); o quase vira ✓; sem recorde na linha
  const line = file("RecordLine.tsx");
  assert.ok(line.includes('import RecentTiles from "@/components/RecentTiles";') && !/recordText|record[,}:]|best/.test(line));
  assert.ok(tiles.includes('export const RECENT_LABEL = "Últimas jogadas";') && tiles.includes("if (!results.length) return null;") && tiles.includes("faCheck : faXmark"));
  // AB16: placar com 4 caixas: Recorde · Pontos · Vidas · Sequência; o recorde é o de sequência do modo
  const hud = file("ScaleHud.tsx");
  const order = ["SCALE_TEXT.streakRecord", "SCALE_TEXT.pointsLabel", "SCALE_TEXT.livesLabel", "SCALE_TEXT.streak}"].map((k) => hud.indexOf(k));
  assert.ok(order.every((x, k) => x > 0 && (k === 0 || x > order[k - 1])), String(order));
  assert.ok(hud.includes("grid-cols-4") && hud.includes("lg:grid-cols-[auto_auto_auto_auto]"));
  assert.ok(readFileSync(new URL("../src/components/scale/ScaleGame.tsx", import.meta.url), "utf8").includes("<ScaleHud best={recordOf(saved, counted).best}"));
});
ok("AB17 (prova): cards com a sombra da barra do resultado e foco sem cantos quadrados", () => {
  const file = (f) => readFileSync(new URL(`../src/components/scale/${f}`, import.meta.url), "utf8");
  const card = file("ScaleCard.tsx");
  const control = file("ControlBar.tsx");
  // a mesma sombra (uma constante só) na barra e nos cards, antes e depois da resposta; fácil de voltar (CARD_SHADOW = "")
  assert.match(control, /export const BAR_SHADOW = "shadow-\[0_5px_0_var\(--color-lavender\)\]";/);
  assert.ok(control.includes("rounded-2xl px-4 ${BAR_SHADOW}") && card.includes("export const CARD_SHADOW = BAR_SHADOW;"));
  assert.ok(card.includes("rounded-2xl border-2 text-left ${CARD_SHADOW}"));
  // foco e hover: contorno que segue o arredondamento (outline num elemento rounded), sem célula cortando em volta, e o fundo de
  // dentro com o mesmo raio (16 − 2 de borda) para nenhum canto quadrado aparecer
  assert.ok(card.includes("focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-grape") && card.includes("rounded-2xl"));
  assert.ok(!/row-start-1 flex[^`]*overflow-hidden/.test(file("CompareGame.tsx")));
  assert.ok(card.includes("rounded-t-[14px]") && card.includes("rounded-b-[14px]"));
});
ok("Z9 modo de teste ?new=1: toda rodada tem uma figura nova, todas saem antes de repetir, e as regras de cada modo valem", () => {
  const F = m.NEW_FIGURES;
  assert.equal(F.length, 15);
  for (const mode of ["cravar", "maior", "empilhar"]) {
    const rng = seeded(909);
    let mem = m.newMemory();
    let shown = [];
    const hits = [];
    for (let k = 0; k < 60; k++) {
      const d = m.dealFocus(mode, mem, ITEMS, TARGETS, k % 12, F, shown, rng);
      assert.ok(d && d.hit, `${mode}: rodada ${k} sem figura nova`);
      assert.ok(m.itemsOf(d.round).some((i) => i.id === d.hit));
      shown = [...shown.filter((id) => id !== d.hit), d.hit];
      hits.push(d.hit);
      mem = d.mem;
      const r = d.round;
      if (mode === "maior") assert.ok(s.crossWorld(...r.pair) && r.pair.every((i) => TARGETS.includes(i)), "Qual é maior?: dois alvos, um de cada mundo");
      if (mode === "empilhar") {
        assert.ok(m.smallsOf(r.target, ITEMS).some((x) => x.id === r.small.id), `Empilhar: ${r.small.id} não empilha em ${r.target.id}`);
        assert.ok(!s.isWide(r.small) && r.small.id in PLURAL && !r.small.shoulder, `Empilhar: ${r.small.id} não mede em pé`);
      }
      if (mode === "cravar") assert.ok(!m.humanSized(r.target) && r.target.role === "target", "Cravar: alvo fora do tamanho de gente");
    }
    // percorre todas as que o modo deixa antes de repetir
    const reach = new Set(hits);
    assert.equal(new Set(hits.slice(0, reach.size)).size, reach.size, `${mode}: repetiu antes de passar por todas`);
    console.log(`     ${mode}: ${reach.size} de 15 figuras (fora: ${F.filter((id) => !reach.has(id)).join(", ") || "nenhuma"})`);
    assert.ok(reach.size >= 12, mode);
  }
  // só fora de produção, e a partida de teste não salva recorde
  const game = readFileSync(new URL("../src/components/scale/ScaleGame.tsx", import.meta.url), "utf8");
  // AD4: ?new=1 (e o antigo ?novos=1), lido por testingNewIn
  assert.match(game, /const testingNew = \(\) => process\.env\.NODE_ENV !== "production" && testingNewIn\(location\.search\);/);
  assert.match(game, /if \(!testingNew\(\)\) keepBest\(/);
  assert.match(game, /testingNew\(\) \? \{ save: loadScale\(mode\), newBest: false \} : finishGame\(/);
});
ok("Z9 (07/12): 15 figuras novas no jogo, com silhueta, textos e as regras de cada modo", () => {
  const NEW = ["130", "131", "132", "133", "134", "135", "136", "137", "138", "139", "140", "141", "143", "145", "146"].map((k) => `tam-${k}`);
  const raw = RAW.filter((r) => NEW.includes(r.id));
  assert.equal(raw.length, 15);
  // fora do lote: Ohmu e Big Zam; sem a frase do gerador de imagem
  assert.ok(!RAW.some((r) => r.id === "tam-142" || r.id === "tam-144"));
  assert.ok(raw.every((r) => !("prompt_silhueta_en" in r) && !("fora" in r)));
  for (const id of NEW) assert.ok(ITEMS.some((i) => i.id === id && i.silhouette), `${id}: no jogo, com silhueta`);
  // comprimento no Fusca e no tubarão (o tubarão é "máximo"); o pastor-alemão mede no ombro
  assert.deepEqual(["tam-138", "tam-139"].map((id) => by(id).measure), ["length", "length"]);
  assert.equal(txt.measureLabel(by("tam-139")), "comprimento máximo");
  assert.equal(txt.measureLabel(by("tam-135")), "altura no ombro");
  // Empilhar: só empilha quem mede em pé (altura, sem ombro)
  for (const id of NEW.filter((x) => x in PLURAL)) assert.ok(by(id).measure === "height" && !by(id).shoulder, id);
  assert.ok(!("tam-135" in PLURAL) && !("tam-138" in PLURAL) && !("tam-139" in PLURAL));
  // o nome da roda entrega o tamanho: é referência (nunca alvo), e a pílula com "?" tira as polegadas
  assert.equal(by("tam-136").role, "reference");
  assert.equal(txt.withoutSize(by("tam-136").name), "Roda de bicicleta");
  // Cravar: nenhum dos novos é personagem do tamanho de gente
  assert.ok(!NEW.map(by).some(m.humanSized));
  // textos: curto, tipo e artigo
  assert.deepEqual(["tam-136", "tam-139", "tam-141"].map((id) => txt.shortName(by(id))), ["Roda", "Tubarão-branco", "Obelisco"]);
  assert.equal(txt.kindOf(by("tam-140")), "Torre");
  for (const r of raw) assert.ok(r.artigo === "o" || r.artigo === "a", r.id);
});

ok("13 (celular): letra mínima de 11 px, pílula de 44 px em até 2 linhas, barra em 3 linhas, pisos e deitado em 2 colunas", () => {
  const file = (f) => readFileSync(new URL(`../src/components/scale/${f}`, import.meta.url), "utf8");
  // M5: nenhum texto do /scale abaixo de 11 px
  for (const f of ["Board.tsx", "ControlBar.tsx", "LabelPill.tsx", "Ruler.tsx", "ScaleHud.tsx", "ScaleCard.tsx", "CravarGame.tsx", "StackGame.tsx", "ModeSwitch.tsx"])
    assert.ok(!/text-\[(?:[0-9]|10)px\]/.test(file(f)), f);
  // M6 e M7: pílula com 44 px, nome em até 2 linhas, sem "…"; título em 2 linhas a 0,62 no mínimo
  assert.match(file("Board.tsx"), /PILLS_BOX = "relative h-11 /);
  assert.ok(file("LabelPill.tsx").includes("line-clamp-2") && file("LabelPill.tsx").includes("h-11"));
  assert.match(file("RoundTitle.tsx"), /TITLE_MIN = 0\.62;/);
  // M10: rótulo em cima no celular e "Confirmar" na largura toda; no Cravar, o valor só no celular
  assert.ok(file("ControlBar.tsx").includes("lg:hidden") && file("ControlBar.tsx").includes("max-lg:w-full"));
  assert.ok(file("CravarGame.tsx").includes("label={SCALE_TEXT.guessLabel}") && file("CravarGame.tsx").includes("${BAR_VALUE} lg:hidden"));
  // M2, M3, M9 e M1.3: os pisos
  const kit = file("boardKit.ts");
  for (const c of ["PHONE_FLOOR_PX = 24", "SMALL_PX = 120", "LOSER_FLOOR_PX = 72", "STACK_MIN_W = 28"]) assert.ok(kit.includes(c), c);
  assert.ok(file("ScaleCard.tsx").includes('wrong ? "text-danger" : "text-grape"'));
  // M4: a variante do deitado, a barra na coluna da direita e o cabeçalho só com o Menu
  assert.ok(readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8").includes("@custom-variant land (@media (orientation: landscape) and (max-height: 500px));"));
  assert.ok(file("Board.tsx").includes("createPortal(") && file("ScaleGame.tsx").includes("id={SIDE_PANEL_ID}") && file("ScaleGame.tsx").includes("<SiteHeader floating />"));
});

ok("14, E: título fixo por modo, o mesmo em todo tamanho; abas e leitor de tela seguem com o nome do modo e a pergunta", () => {
  assert.deepEqual(txt.MODE_TITLE, { cravar: "Crave o tamanho", maior: "Qual dos dois é maior?", empilhar: "Empilhe até o topo" });
  assert.deepEqual(txt.MODE_NAME, { cravar: "Cravar", maior: "Qual é maior?", empilhar: "Empilhar" });
  // S1 e W5: em 1 linha no celular de 375 (343 px a ~0,53 em, no menor tamanho de 22 px)
  for (const title of Object.values(txt.MODE_TITLE)) assert.ok(title.length * 0.53 * 22 <= 343, title);
  const game = readFileSync(new URL("../src/components/scale/ScaleGame.tsx", import.meta.url), "utf8");
  assert.ok(game.includes("const question = [MODE_TITLE[mode], \"\", \"\"];") && game.includes("full={question} short={question}"));
  // E4: o leitor de tela ainda ouve a pergunta da rodada
  assert.ok(/questionOf\(/.test(game));
});

ok("K3 deitado (QA 22/12): a barra da rodada nova já nasce no painel lateral, para o foco do grabFocus não cair no body", () => {
  const board = readFileSync(new URL("../src/components/scale/Board.tsx", import.meta.url), "utf8");
  assert.match(board, /useState<HTMLElement \| null>\(\(\) => \(land && typeof document !== "undefined" \? document\.getElementById\(SIDE_PANEL_ID\) : null\)\)/);
  // o painel existe em todas as fases do ScaleGame (inclusive no fim), antes de a rodada montar
  const game = readFileSync(new URL("../src/components/scale/ScaleGame.tsx", import.meta.url), "utf8");
  assert.equal((game.match(/id=\{SIDE_PANEL_ID\}/g) ?? []).length, 1);
  assert.ok(!/\{phase[^}]*\n?[^}]*id=\{SIDE_PANEL_ID\}/.test(game));
});

console.log(`check-scale-modes: ${n} testes ok`);
