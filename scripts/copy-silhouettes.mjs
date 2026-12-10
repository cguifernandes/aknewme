// Modo Tamanho (specs/tamanho/06-silhueta-ao-vivo.md, R7): copia o que o Bonitinho entrega para o projeto.
// Uso: npm run silhouettes (pode rodar de novo a cada entrega)
//   specs/tamanho/itens.json                → src/data/tamanho/itens.json
//   specs/tamanho/silhuetas/silhuetas.json  → só os SVG listados ali (campo svg) vão para public/scale/
//   e gera src/data/tamanho/silhuetas.json ({ id: { src, ratio, origin, license } })
// A proporção vem do próprio arquivo (viewBox do SVG); a do silhuetas.json só confere.
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const at = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const FROM = at("specs/tamanho/silhuetas/");
const TO = at("public/scale/");
const warn = (id, msg) => console.warn(`  aviso ${id}: ${msg}`);

const items = JSON.parse(readFileSync(at("specs/tamanho/itens.json"), "utf8")).itens;
const list = JSON.parse(readFileSync(FROM + "silhuetas.json", "utf8"));
const ids = new Set(items.map((i) => i.id));

/**
 * SVG (specs/tamanho/08, "Estado do SVG"): do arquivo só saem o viewBox e o d dos caminhos "o" e "i", conferidos, e o SVG
 * copiado é montado aqui com eles, com 1 casa decimal (os comandos são todos absolutos: arredondar não acumula erro).
 */
function readSvg(svg) {
  const box = /\sviewBox="(-?[\d.]+(?: -?[\d.]+){3})"/.exec(svg)?.[1];
  if (!box) throw new Error("sem viewBox");
  const path = (id) => {
    const tag = [...svg.matchAll(/<path\s[^>]*>/g)].map((m) => m[0]).find((t) => t.includes(`id="${id}"`));
    const d = tag && /\sd="([^"]*)"/.exec(tag)?.[1];
    if (d && !/^[MLCZ\d\s.,-]*$/.test(d)) throw new Error(`caminho "${id}" com comando inesperado`);
    return (d ?? "").replace(/-?\d+\.\d+/g, (n) => String(Number(Number(n).toFixed(1)))).replace(/, /g, " ");
  };
  const [o, i] = [path("o"), path("i")];
  if (!o) throw new Error('sem o caminho "o"');
  const [, , w, h] = box.split(" ").map(Number);
  const data = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"><path id="o" fill-rule="evenodd" d="${o}"/>${i ? `<path id="i" fill-rule="evenodd" d="${i}"/>` : ""}</svg>`;
  return { data, ratio: w / h };
}

mkdirSync(TO, { recursive: true });
const out = {};
const kept = new Set();
for (const m of list) {
  try {
    if (!ids.has(m.id)) throw new Error("não está no itens.json");
    if (!/^svg\/tam-\d+\.svg$/.test(m.svg ?? "")) throw new Error(`campo svg inesperado: ${m.svg}`);
    const file = m.svg.slice(4);
    const { data, ratio } = readSvg(readFileSync(FROM + m.svg, "utf8"));
    if (!(ratio > 0) || !Number.isFinite(ratio)) throw new Error("sem proporção no arquivo");
    if (Math.abs(m.proporcao / ratio - 1) > 0.03) warn(m.id, `proporção ${m.proporcao} no json, ${ratio.toFixed(3)} no arquivo (vale o arquivo)`);
    if (!m.origem) warn(m.id, "sem origem no silhuetas.json (S5)");
    if (!m.licenca) warn(m.id, "sem licença no silhuetas.json (S5)");
    writeFileSync(TO + file, data);
    kept.add(file);
    // ?v= muda com o arquivo: o navegador não fica com a silhueta velha
    const v = createHash("sha1").update(data).digest("hex").slice(0, 8);
    out[m.id] = { src: `/scale/${file}?v=${v}`, ratio: Number(ratio.toFixed(4)), origin: m.origem ?? null, license: m.licenca ?? null };
  } catch (e) {
    warn(m.id, `${e.message} (fica sem silhueta)`);
  }
}
// silhueta que saiu da lista também sai de public/scale
for (const f of readdirSync(TO)) if (/^tam-\d+\.(svg|png)$/.test(f) && !kept.has(f)) rmSync(TO + f);
copyFileSync(at("specs/tamanho/itens.json"), at("src/data/tamanho/itens.json"));
writeFileSync(at("src/data/tamanho/silhuetas.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`${kept.size} silhuetas copiadas; ${items.length - kept.size} itens sem silhueta; ${items.filter((i) => !i.medida).length} sem "medida"`);
