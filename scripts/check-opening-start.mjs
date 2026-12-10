// Aberturas do lote 03 tocam desde o 1º segundo (specs/catalogo/02-menos-repeticao.md, D1 e D2). Uso: npm test
// O começo do som de cada prévia foi medido uma vez com o ffmpeg (silencedetect a −50 dB, como o QA, 04/12/2026) e fica
// na tabela abaixo, junto com o arquivo medido: o teste não baixa áudio. Se a prévia (audioSrc) mudar, a medida vale
// para outro arquivo e o teste falha até medir de novo. Regra: o `start` pula o silêncio sem cortar som (start ≤ começo)
// e, a partir dele, o som vem em até 0,2 s (na etapa de 1 s sobra ao menos 0,8 s de música).
import assert from "node:assert/strict";
import { register } from "node:module";

register("./ts-alias-hooks.mjs", import.meta.url);
const { ANIMES } = await import("../src/data/animes/index.ts");

/** título → [arquivo da prévia medida, segundo em que o som começa] */
const MEASURED = {
  "Log Horizon": ["mzaf_1315160812876137380", 0],
  "Magi: The Labyrinth of Magic": ["mzaf_5446122942699598526", 0],
  "Black Lagoon": ["mzaf_10010782124677314263", 1.14],
  "Wotakoi: Love Is Hard for Otaku": ["mzaf_6358809492375421581", 0],
  "Kanojo, Okarishimasu": ["mzaf_1257827614484973085", 0],
  "Go-toubun no Hanayome": ["mzaf_17673527503072701754", 0.59],
  "Kimi ni Todoke": ["mzaf_13428585829406828528", 0],
  "Mahouka Koukou no Rettousei": ["mzaf_17249924019822395231", 0],
  "Kami no Tou: Tower of God": ["mzaf_7233545761748474042", 0.04],
  "Youjo Senki": ["mzaf_184283698389091745", 1.17],
  "Komi-san wa, Komyushou desu.": ["mzaf_7227900211851801402", 0],
  "Kaichou wa Maid-sama!": ["mzaf_12280636436865886945", 0.68],
  "Dororo": ["mzaf_12918579736967280639", 0.15],
  "Kobayashi-san Chi no Maid Dragon": ["mzaf_17019996119581379635", 0],
  "Sakurasou no Pet na Kanojo": ["mzaf_6970268916164615938", 0],
  "Deadman Wonderland": ["mzaf_13242020655900117865", 0.49],
  "Goblin Slayer": ["mzaf_13019467875372041210", 0],
  "K-On!": ["mzaf_14500538825935710941", 0],
  "Plastic Memories": ["mzaf_11920330725698217990", 0],
  "Mushishi": ["mzaf_1359872284048108303", 0],
  "Serial Experiments Lain": ["mzaf_17099126382276763793", 1.16],
  "Kekkai Sensen": ["mzaf_9735568930787133942", 0.41],
  "Akatsuki no Yona": ["mzaf_1717644555638129765", 0],
  "Beastars": ["mzaf_6068950879761787855", 0],
  "Banana Fish": ["mzaf_9957394120571790990", 0],
  "Fruits Basket": ["mzaf_16626778654036500465", 0],
  "Suzumiya Haruhi no Yuuutsu": ["mzaf_15020414258088871680", 0.67],
  "91 Days": ["mzaf_1849070379551380847", 0],
  "Yofukashi no Uta": ["mzaf_16999557806437919111", 0],
};
const MAX_WAIT = 0.2;

let n = 0;
for (const [title, [file, sound]] of Object.entries(MEASURED)) {
  const a = ANIMES.find((x) => x.title === title);
  assert.ok(a, `${title} sumiu do banco`);
  const o = a.openings.find((x) => x.audioSrc);
  assert.ok(o, `${title} ficou sem áudio`);
  assert.ok(o.audioSrc.includes(file), `${title}: a prévia mudou; meça o silêncio de novo (ffmpeg silencedetect) e atualize a tabela`);
  const start = o.start ?? 0;
  assert.ok(start <= sound, `${title}: start ${start} corta som (começa em ${sound} s)`);
  assert.ok(sound - start <= MAX_WAIT, `${title}: ${(sound - start).toFixed(2)} s de silêncio depois do start (começa em ${sound} s)`);
  n++;
}
// Date A Live fica sem áudio (decisão do dono, 04/12)
assert.ok(!ANIMES.find((x) => x.title === "Date A Live").openings.some((o) => o.audioSrc));
console.log(`check-opening-start: ${n} aberturas do lote 03 com som no 1º segundo`);
