// Opening começa rápido (specs/visual/12-opening-comeca-rapido.md, O1 a O5): o áudio do dia é baixado antes do clique, um
// elemento só serve a todas as tentativas, nada toca sozinho e o conserto do iPhone (01/12) continua. Sem navegador: um
// Audio falso registra o que o código pede ao elemento. Uso: npm test
import assert from "node:assert/strict";
import { register } from "node:module";

register("./ts-alias-hooks.mjs", import.meta.url);

/** Audio falso: guarda a URL, quantas vezes baixou, cada mudança de currentTime e quantos plays */
const made = [];
class FakeAudio {
  constructor(src) {
    this.loads = 0;
    this.plays = 0;
    this.seeks = [];
    this.readyState = 0;
    this.error = null;
    this.paused = true;
    this.preload = "";
    this.volume = 1;
    this.muted = false;
    this._t = 0;
    this._src = src ?? "";
    this.listeners = new Map();
    made.push(this);
  }
  get src() {
    return this._src;
  }
  set src(v) {
    this._src = v;
  }
  removeAttribute(name) {
    if (name === "src") this._src = "";
  }
  get currentTime() {
    return this._t;
  }
  set currentTime(v) {
    // o que quebrava no iPhone: mexer no tempo antes dos metadados
    assert.ok(this.readyState >= 1, "currentTime mudou antes dos metadados");
    this.seeks.push(v);
    this._t = v;
  }
  load() {
    this.loads++;
  }
  play() {
    this.plays++;
    this.paused = false;
    return this.playResult ?? Promise.resolve();
  }
  pause() {
    this.paused = true;
  }
  addEventListener(type, fn, opts = {}) {
    const list = this.listeners.get(type) ?? [];
    const entry = { fn, once: !!opts.once };
    list.push(entry);
    this.listeners.set(type, list);
    opts.signal?.addEventListener("abort", () => this.listeners.set(type, (this.listeners.get(type) ?? []).filter((e) => e !== entry)));
  }
  emit(type) {
    for (const e of [...(this.listeners.get(type) ?? [])]) {
      if (e.once) this.listeners.set(type, this.listeners.get(type).filter((x) => x !== e));
      e.fn();
    }
  }
  count(type) {
    return (this.listeners.get(type) ?? []).length;
  }
}
globalThis.Audio = FakeAudio;
let frames = [];
globalThis.requestAnimationFrame = (fn) => frames.push(fn);
globalThis.cancelAnimationFrame = () => {};

const { prepareOpening, playOpening } = await import("../src/lib/audio.ts");
const SRC = "https://audio-ssl.itunes.apple.com/itunes-assets/x/preview.m4a";
const tick = () => {
  const list = frames;
  frames = [];
  for (const fn of list) fn();
};
const flush = () => new Promise((r) => setTimeout(r, 0));
const sound = { volume: 0.5, muted: false };
const noop = () => {};

let passed = 0;
const ok = async (name, fn) => {
  await fn();
  passed++;
  console.log(`  ok ${name}`);
};

await ok("O1 e O5: baixa antes do clique, com preload, sem tocar e sem #t= na URL", () => {
  made.length = 0;
  const track = prepareOpening(SRC);
  assert.equal(made.length, 1);
  const a = made[0];
  assert.equal(a.preload, "auto");
  assert.equal(a.src, SRC);
  assert.ok(!a.src.includes("#t="));
  assert.equal(a.loads, 1);
  assert.equal(a.plays, 0, "nada toca sozinho");
  track.dispose();
});

await ok("O2: as tentativas e o Pular reusam o mesmo elemento, sem baixar de novo, voltando ao começo do trecho", async () => {
  made.length = 0;
  const track = prepareOpening(SRC);
  const a = made[0];
  a.readyState = 1; // metadados já chegaram enquanto a pessoa lia a página
  for (const secs of [1, 2, 4]) {
    const p = playOpening(track, secs, sound, noop, noop, noop, 3);
    await flush();
    a._t = 3 + secs; // o trecho tocou
    tick();
    p.stop();
  }
  assert.equal(made.length, 1, "um elemento só");
  assert.equal(a.loads, 1, "sem baixar de novo");
  assert.equal(a.plays, 3);
  assert.deepEqual(a.seeks, [3, 3, 3], "cada tentativa volta ao start");
  assert.equal(a.count("ended") + a.count("error"), 0, "os ouvintes de cada tentativa saem ao parar");
  assert.equal(a.src, SRC, "parar não larga o arquivo");
  track.dispose();
  assert.equal(a.src, "");
});

await ok("O3 e O4: play antes dos metadados espera por eles para pular o silêncio; o tempo só conta a partir do som", async () => {
  made.length = 0;
  const track = prepareOpening(SRC);
  const a = made[0];
  let release;
  a.playResult = new Promise((r) => (release = r));
  const ticks = [];
  let started = 0;
  const p = playOpening(track, 2, sound, (t) => ticks.push(t), noop, noop, 1.5, () => started++);
  assert.equal(a.seeks.length, 0, "sem currentTime antes dos metadados");
  a.readyState = 1;
  a.emit("loadedmetadata");
  assert.deepEqual(a.seeks, [1.5]);
  await flush();
  assert.equal(started, 0, "ainda carregando");
  assert.equal(frames.length, 0, "nada conta antes do som");
  release();
  await flush();
  assert.equal(started, 1);
  a._t = 2;
  tick();
  assert.deepEqual(ticks, [0.5]);
  p.stop();
  track.dispose();
});

await ok("O3: parar enquanto carrega não toca depois; o fim e a trava de tempo continuam", async () => {
  made.length = 0;
  const track = prepareOpening(SRC);
  const a = made[0];
  let release;
  a.playResult = new Promise((r) => (release = r));
  let started = 0;
  const p = playOpening(track, 1, sound, noop, noop, noop, 0, () => started++);
  p.stop();
  release();
  await flush();
  assert.equal(started, 0);
  assert.equal(a.paused, true);
  // trecho inteiro: termina pelo currentTime
  a.playResult = undefined;
  a.readyState = 1;
  let ended = 0;
  playOpening(track, 1, sound, noop, () => ended++, noop);
  await flush();
  a._t = 1;
  tick();
  assert.equal(ended, 1);
  assert.equal(a.paused, true);
  track.dispose();
});

await ok("erro de rede: a tentativa seguinte cria outro elemento para baixar de novo; volume e mudo valem na hora", async () => {
  made.length = 0;
  const track = prepareOpening(SRC);
  const a = made[0];
  let failed = 0;
  const p = playOpening(track, 1, sound, noop, noop, () => failed++);
  a.error = { code: 2 };
  a.emit("error");
  assert.equal(failed, 1);
  const q = playOpening(track, 1, { volume: 0.2, muted: true }, noop, noop, noop);
  assert.equal(made.length, 2);
  assert.equal(made[1].muted, true);
  q.setSound({ volume: 0.9, muted: false });
  assert.equal(made[1].volume, 0.9);
  p.stop();
  q.stop();
  track.dispose();
});

console.log(`check-opening-audio: ${passed} testes ok`);
