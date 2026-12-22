// Modo Tamanho (/scale, protótipo): pontos (A3), vidas (A4), sorteio sem repetir (A5), recorde (A6), compartilhar sem
// spoiler (A7) e itens sem fonte fora do jogo (A8). specs/tamanho/02-requisitos.md e 06-silhueta-ao-vivo.md. Uso: npm test
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { register } from "node:module";

register("./ts-alias-hooks.mjs", import.meta.url);
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const s = await import("../src/lib/scale.ts");
const ruler = await import("../src/lib/scaleRuler.ts");
const { parseSilhouette } = await import("../src/lib/silhouette.ts");
const txt = await import("../src/lib/scaleTexts.ts");
const { FEMININE, COMMON, PLURAL, SHORT, SHORT_PLURAL } = await import("../src/data/tamanho/articles.ts");
// o itens.json direto do arquivo (src/data/tamanho/index.ts importa o json pelo bundler do Next)
const raw = JSON.parse(readFileSync(new URL("../src/data/tamanho/itens.json", import.meta.url), "utf8")).itens;
const FILES = JSON.parse(readFileSync(new URL("../src/data/tamanho/silhuetas.json", import.meta.url), "utf8"));
const ITEMS = s.fromJson(raw, FILES);
const times = (a, b) => Math.max(a / b, b / a);

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log(`  ok ${name}`);
};
/** sorteio repetível: gerador linear com semente */
const seeded = (seed) => () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const item = (id, meters, extra = {}) => ({ id, name: id, series: "X", category: "personagem", meters, source: "https://x.test/" + id, confidence: "wiki de fã", note: null, shape: "human", silhouette: null, measure: "height", role: "target", confirmed: false, ...extra });

ok("pontos (06): exato 100, 10% ≈ 91, 1,5× = 63, 3× ou mais 0, igual para cima e para baixo", () => {
  assert.equal(s.points(15, 15), 100);
  assert.equal(s.points(16.5, 15), 91);
  assert.equal(s.points(15 / 1.1, 15), 91);
  assert.equal(s.points(22.5, 15), 63);
  assert.equal(s.points(10, 15), 63);
  assert.ok(s.points(2.9 * 15, 15) > 0);
  assert.equal(s.points(45, 15), 0);
  assert.equal(s.points(5, 15), 0);
  assert.equal(s.points(1000, 0.4), 0);
});
ok("A3 palpite zero ou negativo é recusado", () => {
  assert.throws(() => s.points(0, 15), RangeError);
  assert.throws(() => s.points(-2, 15), RangeError);
  assert.throws(() => s.costsLife(0, 15), RangeError);
});
ok("vidas (06): 1,6× e 1/1,6 custam vida; 1,4×, 1/1,4 e exatamente 1,5× não", () => {
  assert.equal(s.costsLife(16, 10), true);
  assert.equal(s.costsLife(10 / 1.6, 10), true);
  assert.equal(s.costsLife(14, 10), false);
  assert.equal(s.costsLife(10 / 1.4, 10), false);
  assert.equal(s.costsLife(15, 10), false);
  assert.equal(s.costsLife(10 / 1.5, 10), false);
});
/** Joga `rounds` rodadas com os itens dados e devolve as rodadas e a memória do sorteio */
function play(items, targets, rounds, rng, draw = s.newDraw()) {
  const list = [];
  for (let i = 0; i < rounds; i++) {
    const before = draw;
    const d = s.drawRound(draw, items, targets, rng);
    draw = d.draw;
    list.push({ ...d, before });
  }
  return { list, draw };
}
const REAL = s.playable(ITEMS, false, true);
const REAL_T = s.targetsOf(REAL);
ok("faixas do Cravar (08, R3): até 1,1× Isso!, até 1,5× Quase, acima errou com 0 ponto", () => {
  const v = (g) => [s.verdictOf(s.cravarResult(g, 10)), s.cravarResult(g, 10).points];
  assert.deepEqual([10, 11, 10 / 1.1, 11.2, 15, 10 / 1.5, 15.2, 6.5].map((g) => v(g)[0]), ["hit", "hit", "hit", "near", "near", "near", "miss", "miss"]);
  assert.deepEqual([10, 11, 15, 15.2].map((g) => v(g)[1]), [100, 91, 63, 0]);
  assert.deepEqual([10, 14, 16].map((g) => s.tileOf(s.cravarResult(g, 10))), ["🟩", "🟨", "🟥"]);
});
ok("A5 sorteio: cada ciclo tem todos os alvos uma vez, e o ciclo novo não abre com os últimos", () => {
  const n = REAL_T.length;
  for (let seed = 1; seed < 200; seed++) {
    const ids = play(REAL, REAL_T, n * 3, seeded(seed * 7919)).list.map((r) => r.target.id);
    for (let c = 0; c < 3; c++) assert.equal(new Set(ids.slice(c * n, c * n + n)).size, n, `semente ${seed}, ciclo ${c}`);
    for (const c of [n, 2 * n]) assert.notEqual(ids[c], ids[c - 1]);
  }
});
ok("A5 banco de 2 alvos: alterna sem repetir na virada; sem alvo, null", () => {
  const two = [item("a", 2), item("b", 3, { series: null })];
  const ids = play(two, two, 40, seeded(7)).list.map((r) => r.target.id);
  for (let i = 1; i < 40; i++) assert.notEqual(ids[i], ids[i - 1]);
  assert.equal(s.drawRound(s.newDraw(), [], []), null);
});
ok("K2: o ônibus (comprimento) sai como referência, e nunca como alvo", () => {
  const { list } = play(REAL, REAL_T, 5000, seeded(11));
  assert.ok(list.some((r) => r.reference.id === "tam-058"));
  assert.ok(!list.some((r) => r.target.id === "tam-058"));
});
/** referências que servem ao alvo: visíveis no celular e, se dado, diferentes da última */
const refsOf = (t, last) => REAL.filter((r) => r.id !== last && s.canPair(t, r) && s.phonePx(t, r) >= 20);
ok("K4: pessoa em no máximo 15% das rodadas (partidas de 5, 10 e 30), e nunca a mesma referência em seguida", () => {
  for (const size of [5, 10, 30]) {
    const rng = seeded(size * 101);
    let draw;
    let person = 0;
    let total = 0;
    while (total < 12000) {
      const g = play(REAL, REAL_T, size, rng, s.newDraw(draw));
      draw = g.draw;
      // repete só se o alvo não tem outra referência boa
      g.list.forEach((r, i) => i && assert.ok(r.reference.id !== g.list[i - 1].reference.id || !refsOf(r.target, r.reference.id).length, r.target.name));
      person += g.list.filter((r) => r.reference.id === s.DEFAULT_REF).length;
      total += size;
    }
    assert.ok(person / total <= 0.15, `${size} rodadas: ${((person / total) * 100).toFixed(1)}%`);
    assert.ok(person > 0);
  }
});
ok("K5: alvo que já foi referência na partida só sai quando não sobra outro; partida nova não abre com os últimos alvos", () => {
  for (let seed = 1; seed < 300; seed++) {
    const rng = seeded(seed * 7919);
    const g = play(REAL, REAL_T, REAL_T.length, rng);
    for (const r of g.list)
      if (r.before.shown.includes(r.target.id)) assert.ok(r.before.deck.every((d) => r.before.shown.includes(d)), `semente ${seed}`);
    const last = g.list.slice(-5).map((r) => r.target.id);
    const fresh = s.newDraw(g.draw);
    assert.deepEqual([fresh.deck, fresh.shown], [[], []]);
    const again = play(REAL, REAL_T, 5, rng, fresh).list.map((r) => r.target.id);
    assert.ok(!again.some((id) => last.includes(id)), `semente ${seed}`);
  }
});
ok("K6: par com silhueta abaixo de 20 px no celular só quando não há outra referência", () => {
  const [pikachu, liberty] = ["tam-045", "tam-123"].map((id) => REAL.find((i) => i.id === id));
  for (const r of play(REAL, REAL_T, 5000, seeded(13)).list) assert.ok(s.phonePx(r.target, r.reference) >= 20 || !refsOf(r.target).length, `${r.target.name} × ${r.reference.name}`);
  // sem alternativa, o par pequeno ainda sai (silhueta estreita, para não passar de 20 px)
  // 1,15 m: ~2,9× o Pikachu, dentro do MAX_RATIO de 3× (14, B1)
  const far = { ...liberty, meters: 1.15, silhouette: { ...liberty.silhouette, ratio: 8 } };
  assert.ok(s.phonePx(pikachu, far) < 20);
  assert.equal(s.pickReference(pikachu, [pikachu, far]).id, far.id);
});
for (const need of [true, false])
  ok(`par (06 e 10, REQUIRE_SILHOUETTE=${need}): todo alvo tem referência, nunca ele mesmo, até 3×`, () => {
    const items = s.playable(ITEMS, false, need);
    const targets = s.targetsOf(items);
    assert.ok(targets.length > 0);
    for (const t of targets)
      for (let seed = 1; seed < 60; seed++) {
        const r = s.pickReference(t, items, seeded(seed * 7919));
        assert.ok(r, t.name);
        assert.notEqual(s.isAnime(r), s.isAnime(t));
        assert.ok(times(r.meters, t.meters) <= 3 + 1e-6, `${t.name} × ${r.name}`);
      }
  });
ok("par (10 e 14, B1): um de cada mundo; sem mínimo, 3× pode, 3,1× não; alvo sem par sai do sorteio", () => {
  assert.equal(s.MAX_RATIO, 3);
  const t = item("t", 10);
  const real = (id, m) => item(id, m, { series: null });
  assert.equal(s.canPair(t, real("a", 10)), true);
  assert.equal(s.canPair(t, real("b", 30)), true);
  assert.equal(s.canPair(t, real("c", 3.34)), true);
  assert.equal(s.canPair(t, real("d", 31)), false);
  assert.equal(s.canPair(t, real("d2", 3.2)), false);
  assert.equal(s.canPair(t, item("e", 10)), false);
  assert.equal(s.canPair(real("f", 10), real("g", 10)), false);
  assert.deepEqual(s.targetsOf([t, real("perto", 12), real("longe", 500), item("anime longe", 0.5)]).map((i) => i.id), ["t", "perto"]);
  assert.equal(s.pickReference(t, [t, real("longe", 500), item("anime", 10)]), null);
});
ok("14, B1 e B2: nenhum par acima de 3×, ~40% até 1,5×, e os 7 arranha-céus e torres sem par fora do Cravar", () => {
  const { list } = play(REAL, REAL_T, 20000, seeded(2024));
  const r = list.map((x) => times(x.target.meters, x.reference.meters));
  assert.ok(r.every((x) => x <= 3 + 1e-6));
  const near = r.filter((x) => x <= 1.5 + 1e-9).length / r.length;
  assert.ok(near > 0.33 && near < 0.5, `${(near * 100).toFixed(1)}% até 1,5×`);
  const tall = ["Torre Eiffel", "Tokyo Tower", "Tokyo Skytree", "Burj Khalifa", "Taipei 101", "Shanghai Tower", "Empire State Building"];
  const out = REAL.filter((i) => !REAL.some((o) => s.canPair(i, o))).map((i) => i.name);
  assert.deepEqual(out.sort(), tall.filter((n) => REAL.some((i) => i.name === n)).sort());
  assert.ok(!REAL_T.some((t) => tall.includes(t.name)));
});
ok("R7: com REQUIRE_SILHOUETTE só entra item com silhueta (e a pessoa, desenhada no projeto); sem ela, os outros voltam", () => {
  const file = { src: "/scale/x.png", ratio: 1, origin: null, license: null };
  const list = [item("com", 2, { silhouette: file }), item("sem", 2), item("tam-059", 1.7, { source: null, role: "reference" })];
  assert.deepEqual(s.playable(list, false, true).map((i) => i.id), ["com", "tam-059"]);
  assert.deepEqual(s.playable(list, false, false).map((i) => i.id), ["com", "sem", "tam-059"]);
  assert.equal(s.REQUIRE_SILHOUETTE, true);
  // dados reais: exatamente os do silhuetas.json, mais a pessoa; e cada arquivo existe em public/
  assert.deepEqual(s.playable(ITEMS, false, true).map((i) => i.id).sort(), [...new Set([...Object.keys(FILES), "tam-059"])].sort());
  for (const [id, x] of Object.entries(FILES)) {
    assert.ok(existsSync(new URL("../public" + x.src.split("?")[0], import.meta.url)), id);
    assert.ok(x.ratio > 0, id);
  }
  // o contrato do SVG: viewBox com a proporção do json, o contorno, e só comandos de caminho
  for (const [id, x] of Object.entries(FILES)) {
    const svg = readFileSync(new URL("../public" + x.src.split("?")[0], import.meta.url), "utf8");
    const v = parseSilhouette(svg);
    assert.ok(v?.o.startsWith("M"), id);
    const [, , w, h] = v.box.split(" ").map(Number);
    assert.ok(Math.abs(w / h - x.ratio) < 0.001, id);
    if (svg.includes('id="i"')) assert.ok(v.i.startsWith("M"), id);
  }
  assert.equal(parseSilhouette('<svg viewBox="0 0 1 1"><path id="o" d="M0 0\u0022 onload=x"/></svg>')?.o, "M0 0");
  assert.equal(parseSilhouette('<svg viewBox="0 0 1 1"><path id="o" d="javascript:x"/></svg>'), null);
  assert.equal(parseSilhouette("<html>404</html>"), null);
});
ok("medida: altura escala a altura, comprimento a largura, maior-lado o maior lado; sem o campo, altura", () => {
  const base = { id: "x", nome: "X", serie: "Y", categoria: "criatura", metros: 10, fonte: "https://x.test", confianca: "oficial", silhueta: "criatura" };
  const of = (medida, ratio) => s.fromJson([{ ...base, medida }], { x: { src: "", ratio, origin: null, license: null } })[0];
  assert.equal(of(undefined, 2).measure, "height");
  assert.deepEqual(s.sizeAt(of("altura", 2), 10), { w: 20, h: 10 });
  assert.deepEqual(s.sizeAt(of("comprimento", 2), 10), { w: 10, h: 5 });
  assert.deepEqual(s.sizeAt(of("maior-lado", 2), 10), { w: 10, h: 5 });
  assert.deepEqual(s.sizeAt(of("maior-lado", 0.5), 10), { w: 5, h: 10 });
  assert.equal(ITEMS.find((i) => i.name === "Wailord").measure, "longest");
});
ok("escala (08): a maior encosta no limite da vaga, pela altura ou pela largura; sem vaga, 0", () => {
  const slot = { w: 150, h: 200 };
  assert.equal(s.fitScale([{ w: 1, h: 2 }, { w: 1, h: 4 }], slot) * 4, 200);
  assert.ok(Math.abs(s.fitScale([{ w: 8, h: 1 }], slot) * 8 - 150) < 1e-9);
  assert.equal(s.fitScale([{ w: 1, h: 1 }], { w: 0, h: 0 }), 0);
});
ok("régua (08, seção 4): o passo do desenho, marcas até a primeira acima do maior, e o passo não pisca com a câmera andando", () => {
  const D = ruler.MARK_GAP.desktop;
  assert.deepEqual([272 / 1.2, 272 / 2.1, 272 / 4.5].map((k) => ruler.stepFor(k, D)), [0.2, 0.5, 1]);
  assert.deepEqual(ruler.marksOf(0.2, 1.2, 272 / 1.2, 418), [0.2, 0.4, 0.6, 0.8, 1, 1.2]);
  assert.deepEqual(ruler.marksOf(1, 4.5, 272 / 4.5, 418), [1, 2, 3, 4, 5]); // a marca de folga (F3)
  assert.deepEqual(ruler.marksOf(1, 4.5, 272 / 4.5, 280), [1, 2, 3, 4]); // sem espaço para ela
  assert.deepEqual([0.2, 0.4, 1, 1.2, 60].map(s.formatSize), ["0,20 m", "0,40 m", "1 m", "1,2 m", "60 m"]);
  for (const gap of Object.values(ruler.MARK_GAP))
    for (let k = 0.2; k < 3000; k *= 1.07) {
      const step = ruler.stepFor(k, gap);
      assert.ok(step * k >= gap - 1e-9);
      assert.ok(ruler.marksOf(step, 272 / k, k, 418).length <= 10);
    }
  assert.equal(ruler.nextStep(0.2, 180, D, false), 0.2); // 36 px: ainda serve no meio do caminho
  assert.equal(ruler.nextStep(0.2, 180, D, true), 0.5); // parou
  assert.equal(ruler.nextStep(0.2, 50, D, false), 1); // juntou demais
});
ok("A8 só entra item com fonte; com a regra de confirmados, só os confirmados", () => {
  const list = [item("com", 2), item("sem", 2, { source: "" }), item("texto", 2, { source: "livro tal" }), item("conf", 3, { confirmed: true })];
  assert.deepEqual(s.playable(list, false, false).map((i) => i.id), ["com", "conf"]);
  assert.deepEqual(s.playable(list, true, false).map((i) => i.id), ["conf"]);
  // a "referência do projeto" (sem link) só como referência, nunca como alvo
  assert.deepEqual(s.playable([item("p", 1.7, { source: null }), item("q", 1.7, { source: null, role: "reference" })], false, false).map((i) => i.id), ["q"]);
});
ok("A15: nenhum nome, nota ou fonte cita o jogo de inspiração", () => {
  for (const i of ITEMS) assert.ok(!/size\s*-?\s*up/i.test(`${i.name} ${i.note ?? ""} ${i.source ?? ""}`), i.id);
});
ok("dados reais: faixa de 0,1 a 1 000 m, ônibus em comprimento e só referência, montanhas fora", () => {
  const items = s.playable(ITEMS, false, false);
  assert.equal(new Set(ITEMS.map((i) => i.id)).size, ITEMS.length, "ids repetidos");
  assert.ok(items.every((i) => i.meters >= 0.1 && i.meters <= 1000));
  const bus = items.find((i) => i.id === "tam-058");
  assert.equal(bus.measure, "length");
  assert.ok(!s.targetsOf(items).some((i) => i.id === "tam-058"));
  assert.ok(!items.some((i) => /Fuji|Everest/.test(i.name)));
  assert.ok(items.every((i) => i.shape in s.SHAPE_BOX));
});
ok("controle (06): 1/12 a 12× da referência, meio = referência, − e + valem ×1,1, e o formato pt-BR", () => {
  assert.ok(Math.abs(s.sliderToMeters(0, 24) - 2) < 1e-9);
  assert.ok(Math.abs(s.sliderToMeters(1000, 2) - 24) < 1e-9);
  assert.equal(s.sliderToMeters(500, 1.7), 1.7);
  for (const k of [0.1, 0.5, 1, 3, 10]) assert.ok(Math.abs(s.sliderToMeters(s.metersToSlider(k * 5, 5), 5) / (k * 5) - 1) < 0.003);
  assert.ok(Math.abs(s.sliderToMeters(s.stepSlider(500, 1), 1) - 1.1) < 0.005);
  assert.ok(Math.abs(s.sliderToMeters(s.stepSlider(500, -1), 1) - 1 / 1.1) < 0.005);
  assert.equal(s.stepSlider(1000, 1), 1000);
  assert.equal(s.stepSlider(0, -1), 0);
  assert.equal(s.formatGuess(0.033), "0,03 m");
  assert.equal(s.formatGuess(0.857), "0,86 m");
  assert.equal(s.formatGuess(1.7), "1,7 m");
  assert.equal(s.formatGuess(3.478), "3,48 m");
  assert.equal(s.formatGuess(634.2), "634 m");
  assert.equal(s.formatGuess(1000), "1.000 m");
  // X2: sem teto, mínimo de 1 cm, 10% por toque (n toques de uma vez com Shift ou segurando); X3: o número sem "m"
  assert.ok(Math.abs(s.stepGuess(1, 1) - 1.1) < 1e-9 && Math.abs(s.stepGuess(1, -1) - 1 / 1.1) < 1e-9);
  assert.ok(Math.abs(s.stepGuess(2, 1, 10) - 2 * 1.1 ** 10) < 1e-9);
  assert.ok(s.stepGuess(1000, 1) > 1000 && s.stepGuess(1e6, 1) > 1e6, "sem teto");
  assert.equal(s.stepGuess(0.0105, -1), s.GUESS_MIN);
  assert.equal(s.stepGuess(s.GUESS_MIN, -1, 10), 0.01);
  assert.equal(s.guessNumber(1.58), "1,58");
  assert.equal(s.guessNumber(0.01), "0,01");
  assert.equal(s.guessNumber(12345.6), "12.346");
  assert.equal(s.spokenMeters(1.58), "1,58 metros");
  assert.equal(s.formatSize(1.75), "1,75 m");
  for (const x of [0.4, 0.148, 0.85, 0.994, 1, 1.2]) assert.equal(s.formatGuess(x), s.formatSize(x)); // o mesmo número, o mesmo texto
  assert.equal(s.spokenMeters(23.5), "23,5 metros");
});
ok("P5 artigo e N2 pergunta da rodada: do/da, ao/à, um/uma; nome comum em minúscula", () => {
  const by = (id) => ITEMS.find((i) => i.id === id);
  const [lucario, eiffel, person, pikachu, fridge] = ["tam-044", "tam-046", "tam-059", "tam-045", "tam-106"].map(by);
  const q = (r) => txt.questionOf(r).join("");
  assert.deepEqual(txt.questionOf({ mode: "cravar", target: lucario, reference: person }), ["Qual é o tamanho do ", "Lucario", "?"]);
  assert.equal(q({ mode: "cravar", target: eiffel, reference: person }), "Qual é o tamanho da Torre Eiffel?");
  // o S2 (os dois nomes) foi cancelado no W5: a pergunta curta continua
  assert.equal(q({ mode: "maior", pair: [lucario, person] }), "Qual dos dois é maior?");
  assert.equal(q({ mode: "empilhar", target: by("tam-053"), small: pikachu }), "Quantos Pikachus empilhados dão um Cristo Redentor?");
  assert.equal(q({ mode: "empilhar", target: eiffel, small: fridge }), "Quantas geladeiras empilhadas dão uma Torre Eiffel?");
  assert.deepEqual(txt.withArticle("para", eiffel), { article: "para a", name: "Torre Eiffel" });
  assert.deepEqual(txt.withArticle("para", by("tam-035")), { article: "para o", name: "Kyogre" });
  assert.deepEqual(txt.withArticle("a", person), { article: "à", name: "pessoa" });
  for (const id of [...FEMININE, ...COMMON]) assert.ok(by(id), `${id} não existe no itens.json`);
});
ok("03-dados, nome genérico (09/12): tam-115 é 'Carro' (era 'Carro popular', 14, A), com 'Fiat Mobi' antes do site nas fontes; sem rótulo, só o site", () => {
  const car = ITEMS.find((i) => i.id === "tam-115");
  assert.equal(car.name, "Carro");
  assert.equal(car.sourceLabel, "Fiat Mobi");
  assert.equal(txt.sourceText(car), "Fiat Mobi · car.blog.br");
  assert.ok(COMMON.has("tam-115"));
  assert.deepEqual(txt.withArticle("de", car), { article: "do", name: "carro" });
  const plain = ITEMS.find((i) => i.id === "tam-044");
  assert.equal(plain.sourceLabel, undefined);
  assert.ok(!txt.sourceText(plain).includes("·"));
  assert.equal(ITEMS.filter((i) => i.sourceLabel).length, 1);
});
ok("11 personagens novos (C1 e C3): Gon, All Might, Mt. Lady e Gyomei no jogo, com silhueta, artigo, plural e nome curto", () => {
  const ids = ["tam-155", "tam-156", "tam-157", "tam-158"];
  for (const id of ids) assert.ok(REAL.some((i) => i.id === id) && FILES[id], id);
  const [gon, allMight, lady, gyomei] = ids.map((id) => ITEMS.find((i) => i.id === id));
  assert.deepEqual(txt.withArticle("o", lady), { article: "a", name: "Mt. Lady" });
  assert.deepEqual(txt.withArticle("o", gon), { article: "o", name: "Gon Freecss" });
  assert.deepEqual([gon, allMight, lady, gyomei].map(txt.shortName), ["Gon", "All Might", "Mt. Lady", "Gyomei"]);
  assert.equal(txt.stackedWord(lady), "empilhadas");
  assert.ok(!REAL.some((i) => i.id === "tam-159"), "estátua do Netero só com a medida");
});
ok("G2: sem o tamanho da referência antes da revelação, nem no nome (pessoa e ônibus)", () => {
  for (const i of ITEMS) for (const name of [i.name, txt.shortName(i)]) assert.ok(!/\d\s*m\b/.test(txt.withoutSize(name)), name);
  assert.deepEqual(["tam-059", "tam-136", "tam-018"].map((id) => txt.withoutSize(ITEMS.find((i) => i.id === id).name)), ["Pessoa", "Roda de bicicleta", "Gundam RX-78-2"]);
});
ok("medida e eixo, já no palpite: horizontal ou vertical conforme o desenho, sem número", () => {
  const by = (name) => REAL.find((i) => i.name === name);
  assert.equal(txt.measureSpoken(by("Kyogre")), "comprimento, na horizontal");
  assert.equal(txt.measureSpoken(by("Lucario")), "altura, na vertical");
  assert.equal(txt.measureSpoken(REAL.find((i) => i.id === "tam-058")), "comprimento, na horizontal");
  for (const i of REAL) assert.ok(!/\d/.test(txt.measureSpoken(i)));
});
ok("12 comprimento claro: CL1, CL3 e CL4 (palavra na pílula e no cartão; maior lado deitado; leitor de tela uma vez)", () => {
  const any = (id) => ITEMS.find((i) => i.id === id);
  const wide = ITEMS.filter(s.isWide);
  assert.ok(wide.some((i) => i.measure === "length") && wide.some((i) => i.measure === "longest"), "há os dois tipos de item deitado");
  // CL1: todo item deitado tem a palavra; o de comprimento usa o measureLabel ("comprimento máximo")
  for (const i of wide) {
    assert.match(txt.lengthLabel(i), /^comprimento( máximo)?$/, i.id);
    if (i.measure === "length") assert.equal(txt.lengthLabel(i), txt.measureLabel(i), i.id);
  }
  assert.equal(txt.lengthLabel(any("tam-128")), "comprimento máximo");
  // CL3: o maior lado deitado (Kyogre) diz comprimento, não "tamanho na Pokédex"
  const kyogre = ITEMS.find((i) => i.name === "Kyogre");
  assert.ok(kyogre.measure === "longest" && s.isWide(kyogre));
  assert.equal(txt.lengthLabel(kyogre), "comprimento");
  // C2: item em pé não ganha nada
  for (const i of ITEMS.filter((i) => !s.isWide(i))) {
    assert.equal(txt.lengthLabel(i), "", i.id);
    assert.ok(!txt.measureSpoken(i).includes("comprimento"), i.id);
  }
  // CL4: o leitor de tela diz "comprimento" uma vez só
  for (const i of wide) assert.equal(txt.measureSpoken(i).split("comprimento").length - 1, 1, i.id);
  // CL5: a forma curta do celular
  assert.equal(txt.SCALE_TEXT.lengthShort, "compr.");
});
ok("S3: o começo fica entre 1/3 e 3× da referência, dos dois lados, e não recebe o alvo", () => {
  const all = Array.from({ length: 500 }, (_, i) => s.sliderToMeters(s.startSlider(() => i / 500), 1));
  assert.ok(Math.min(...all) > 0.33 && Math.min(...all) < 0.34);
  assert.ok(Math.max(...all) < 3.02 && Math.max(...all) > 2.9);
  assert.ok(all.filter((m) => m < 1).length > 200 && all.filter((m) => m > 1).length > 200);
});
ok("A6 sequência e recorde: zera ao perder vida; o recorde fica no localStorage", () => {
  const R = (pts, lost = false) => ({ points: pts, lostLife: lost });
  const g1 = [R(90), R(80), R(10, true), R(60), R(0, true), R(0, true)];
  assert.equal(s.longestStreak(g1), 2);
  let r = s.finishGame(g1);
  assert.equal(r.newBest, true);
  assert.deepEqual(s.loadScale(), { best: 2, games: 1, totalPoints: 240, bestGame: 240 });
  r = s.finishGame([R(0, true), R(0, true), R(0, true)]);
  assert.equal(r.newBest, false);
  assert.equal(s.loadScale().best, 2); // "recarregar": lê de novo do mesmo armazenamento
  assert.equal(s.loadScale().games, 2);
});
ok("A7 compartilhar: sem nome do alvo nem tamanho real; últimas 15 rodadas", () => {
  const rounds = Array.from({ length: 20 }, (_, i) => ({ points: i % 3 ? 80 : 55, lostLife: i % 7 === 6 }));
  const text = s.shareText(rounds, 14, "https://aknewme.com/scale");
  assert.match(text, /^Tamanho · Cravar · 20 rodadas · \d+ pts · recorde 14\n/);
  assert.equal(Array.from(text.split("\n")[1]).length, 15);
  for (const i of ITEMS) assert.ok(!text.includes(i.name), i.name);
  assert.ok(!/\d+(,\d+)? m\b/.test(text));
});

ok("Y3 alça do Cravar: 12 px para cima = +10%, para baixo = −10%; sem teto; mínimo 0,01 m; toque parado não muda", () => {
  const close = (a, b) => assert.ok(Math.abs(a / b - 1) < 1e-9, `${a} ≠ ${b}`);
  assert.equal(s.DRAG_PX_CRAVAR, 12);
  close(s.dragGuess(1.5, -12), 1.65);
  close(s.dragGuess(1.5, 12), 1.5 / 1.1);
  close(s.dragGuess(2, -120), 2 * 1.1 ** 10);
  // o mesmo passo do − e do + (P5)
  close(s.dragGuess(0.7, -36), s.stepGuess(0.7, 1, 3));
  assert.equal(s.dragGuess(1.5, 0), 1.5);
  assert.ok(s.dragGuess(1, -12 * 60) > 100, "sem teto (X2)");
  assert.equal(s.dragGuess(0.05, 5000), s.GUESS_MIN);
  assert.equal(s.dragGuess(s.GUESS_MIN, 1), s.GUESS_MIN);
});
ok("Y2 limites do x: o centro fica entre m e a largura − m; área estreita, no meio", () => {
  assert.equal(s.dragX(300, 40, 800), 300);
  assert.equal(s.dragX(10, 40, 800), 40);
  assert.equal(s.dragX(-500, 40, 800), 40);
  assert.equal(s.dragX(790, 40, 800), 760);
  assert.equal(s.dragX(5000, 40, 800), 760);
  assert.equal(s.dragX(10, 300, 500), 250);
  for (let x = -100; x <= 900; x += 7) {
    const v = s.dragX(x, 52, 800);
    assert.ok(v >= 52 && v <= 748, String(v));
  }
});
ok("13 (celular), M1: rótulo curto da régua (até 4 letras, \"k\" a partir de 1000 m) e 24 px entre marcas", () => {
  assert.deepEqual([0.2, 1, 1.2, 60, 500, 1000, 1500, 10000].map(txt.rulerShort), ["0,20", "1", "1,2", "60", "500", "1k", "1,5k", "10k"]);
  for (let m = 0.1; m < 20000; m *= 1.13) for (const v of ruler.marksOf(ruler.stepFor(272 / m, 32), m, 272 / m, 418)) assert.ok(txt.rulerShort(v).length <= 4, txt.rulerShort(v));
  assert.equal(ruler.MARK_MIN, 24);
  for (let k = 0.2; k < 3000; k *= 1.07) assert.ok(ruler.stepFor(k, ruler.MARK_GAP.phone) * k >= ruler.MARK_MIN);
  assert.match(txt.SCALE_TEXT.notToScale, /^Não à escala$/);
});
ok("14, A3 e C: nome só com o nome (sem parênteses, medida nem código de modelo na frente) e sem nome repetido; ombro, máximo e referência por id", () => {
  const MEASURE = /\d\s*(m|L|cm|polegadas)\b|polegadas/;
  // código de modelo na frente: "XXXG-00W0 Wing Gundam Zero", "OZ-13MS Gundam Epyon"; "VF-1 Valkyrie" e "Gundam RX-78-2" são o nome
  const CODE = /^[A-Z]{4,}-|^[A-Z]+-\d+[A-Z]+\w* /;
  for (const r of raw) assert.ok(!/[()]/.test(r.nome) && !MEASURE.test(r.nome) && !CODE.test(r.nome), r.nome);
  const names = raw.map((r) => r.nome);
  // C1 revisto: a de 93 m (tam-054) saiu; tam-123 é só "Estátua da Liberdade" e segue medida sem pedestal
  assert.ok(!raw.some((r) => r.id === "tam-054") && raw.find((r) => r.id === "tam-123").nome === "Estátua da Liberdade");
  assert.ok(ITEMS.find((i) => i.id === "tam-123").noBase && txt.measureLabel(ITEMS.find((i) => i.id === "tam-123")) === "altura sem pedestal");
  assert.equal(new Set(names).size, names.length, "nome repetido");
  // C2: a Valkyrie fica só em Battroid
  assert.ok(!raw.some((r) => r.id === "tam-030") && raw.find((r) => r.id === "tam-029").nome === "VF-1 Valkyrie");
  // o que o nome dizia continua valendo (A4: a medida e o papel não mudam)
  const by = (id) => ITEMS.find((i) => i.id === id);
  assert.deepEqual(["tam-110", "tam-114", "tam-118", "tam-135"].map((id) => by(id).shoulder), [true, true, true, true]);
  assert.deepEqual(["tam-120", "tam-121", "tam-128", "tam-139"].map((id) => by(id).maximum), [true, true, true, true]);
  assert.deepEqual(["tam-058", "tam-059", "tam-136"].map((id) => by(id).role), ["reference", "reference", "reference"]);
  assert.deepEqual(["tam-153", "tam-055", "tam-060", "tam-157"].map((id) => by(id).name), ["Ônibus de dois andares", "Big Ben", "Estátua do Gundam", "Mt. Lady"]);
  // A1: as frases continuam com artigo e gênero certos
  assert.deepEqual(txt.withArticle("para", by("tam-059")), { article: "para a", name: "pessoa" });
  assert.deepEqual(txt.withArticle("de", by("tam-060")), { article: "da", name: "estátua do Gundam" });
});
ok("14, A1 (QA 22/12): PLURAL, COMMON e SHORT batem com os nomes do itens.json", () => {
  const name = Object.fromEntries(raw.map((r) => [r.id, r.nome]));
  const words = (x) => x.split(" ").length;
  const letters = (x) => x.toLowerCase().split(/[\s-]+/).filter((w) => /\p{L}/u.test(w));
  for (const id of [...FEMININE, ...COMMON, ...Object.keys(PLURAL), ...Object.keys(SHORT), ...Object.keys(SHORT_PLURAL)]) assert.ok(name[id], `${id} não existe`);
  // o plural não traz palavra a mais que o nome (era "gatos domésticos" com o nome "Gato")
  for (const [id, plural] of Object.entries(PLURAL)) assert.ok(words(plural) <= words(name[id]), `${name[id]} -> ${plural}`);
  for (const [id, plural] of Object.entries(SHORT_PLURAL)) assert.ok(plural.length <= PLURAL[id].length, `${PLURAL[id]} -> ${plural}`);
  // o curto é mais curto que o nome e só usa pedaços dele (era "T. rex Sue" com o nome "Tiranossauro"); número escrito vale ("2" = "dois")
  for (const [id, short] of Object.entries(SHORT)) {
    assert.ok(short.length < name[id].length, `${name[id]} -> ${short}`);
    for (const w of letters(short)) assert.ok(name[id].toLowerCase().includes(w.replace(/\.$/, "")), `${name[id]} -> ${short}`);
  }
  // nome comum (minúsculo no meio da frase): sem número de modelo (era "do cessna 172"); os bichos são comuns, menos a raça São Bernardo
  for (const id of COMMON) assert.ok(!/\d/.test(name[id]), name[id]);
  for (const r of raw) if (r.categoria === "bichos" && r.id !== "tam-114") assert.ok(COMMON.has(r.id), r.nome);
  const by = (id) => ITEMS.find((i) => i.id === id);
  assert.deepEqual(["tam-150", "tam-115", "tam-117"].map((id) => txt.pluralOf(by(id))), ["gatos", "carros", "caminhões"]);
  assert.deepEqual(txt.withArticle("de", by("tam-122")), { article: "do", name: "Cessna 172" });
  assert.deepEqual(txt.withArticle("o", by("tam-152")), { article: "o", name: "tiranossauro" });
  assert.equal(txt.shortName(by("tam-152")), "Tiranossauro");
  assert.equal(txt.questionOf({ mode: "empilhar", target: by("tam-044"), small: by("tam-150") }).join(""), "Quantos gatos empilhados dão um Lucario?");
});
console.log(`check-scale: ${n} testes ok`);
