// Título e descrição dos metadados (specs/visual/13-padrao-de-metadados.md, M1 a M3): o padrão de cada texto e nenhuma página
// herdando o título ou a descrição do Início, nem no og:* e no twitter:*. Uso: npm test
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { register } from "node:module";

register("./ts-alias-hooks.mjs", import.meta.url);
globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { PAGE_META, metaFor } = await import("../src/lib/pageMeta.ts");
const { SITE_NAME } = await import("../src/lib/site.ts");

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log(`  ok ${name}`);
};
const HOME = PAGE_META["/"];
const DAILY = ["/emoji", "/opening", "/clues"];
const ENDLESS = ["/higher-lower", "/scale"];
const pages = Object.keys(PAGE_META).filter((p) => p !== "/");
const count = (s, w) => s.split(w).length - 1;

ok("M1 títulos: jogos 'Modo: pergunta?', outras páginas só o nome, Início sem sufixo; sem '—' e com 'aknewme' 1 vez", () => {
  assert.equal(HOME.title, "aknewme: quiz diário de anime");
  assert.equal(metaFor("/").openGraph.title, HOME.title);
  for (const p of Object.keys(PAGE_META)) {
    const m = metaFor(p);
    const full = m.openGraph.title;
    assert.ok(!full.includes("—"), `${p}: travessão`);
    assert.equal(count(full, SITE_NAME), 1, `${p}: "${full}"`);
    if (p !== "/") {
      assert.equal(full, `${PAGE_META[p].title} | ${SITE_NAME}`, p);
      assert.equal(m.title, PAGE_META[p].title, `${p}: o " | aknewme" vem do modelo do Início`);
    }
  }
  for (const p of [...DAILY, ...ENDLESS]) assert.match(PAGE_META[p].title, /^[A-ZÀ-Ú][\p{L} ]+: [\p{Ll}].*\?$/u, p);
  for (const p of pages.filter((x) => ![...DAILY, ...ENDLESS].includes(x))) assert.ok(!PAGE_META[p].title.includes(":"), p);
});

ok("M2 descrições: sem '—', sem 'opening' (só o nome do modo, com maiúscula), até ~155 caracteres e com o fecho do tipo de jogo", () => {
  for (const [p, { description: d }] of Object.entries(PAGE_META)) {
    assert.ok(!d.includes("—"), `${p}: travessão`);
    assert.ok(!/\bopenings?\b/.test(d), `${p}: "opening" no texto`);
    assert.ok(d.length <= 160, `${p}: ${d.length} caracteres`);
    assert.match(d, /^[A-ZÀ-Ú].*[.?]$/, p);
  }
  for (const p of DAILY) assert.ok(PAGE_META[p].description.endsWith("Novo desafio todo dia."), p);
  for (const p of ENDLESS) assert.match(PAGE_META[p].description, /[Bb]ata seu recorde\.$/, p);
});

ok("M3 nenhuma página usa o título ou a descrição do Início, nem no og:* e no twitter:*", () => {
  const titles = new Set();
  for (const p of pages) {
    const m = metaFor(p);
    for (const t of [m.title, m.openGraph.title, m.twitter.title]) assert.ok(!t.includes(HOME.title), `${p}: título do Início`);
    for (const d of [m.description, m.openGraph.description, m.twitter.description]) assert.notEqual(d, HOME.description, `${p}: descrição do Início`);
    assert.equal(m.openGraph.description, m.description);
    assert.equal(m.twitter.description, m.description);
    assert.equal(m.twitter.title, m.openGraph.title);
    assert.ok(!titles.has(m.title), `${p}: título repetido`);
    titles.add(m.title);
  }
  // sem canônico próprio, a página não fica com o "/" do Início
  assert.equal(metaFor("/404", null).alternates.canonical, null);
});

ok("M3 toda rota com tela usa um texto da tabela (metaFor), na página ou no layout dela; nenhuma escreve título solto", () => {
  const app = new URL("../src/app/", import.meta.url);
  const read = (rel) => readFileSync(new URL(rel, app), "utf8");
  // /handle só redireciona para o Início: não tem tela nem <head> próprio
  const SKIP = new Set(["", "handle"]);
  const walk = (dir) => {
    for (const e of readdirSync(new URL(dir || ".", app))) {
      const rel = dir ? `${dir}/${e}` : e;
      if (statSync(new URL(rel, app)).isDirectory()) {
        if (e !== "api") walk(rel);
        continue;
      }
      if (e !== "page.tsx" || SKIP.has(dir)) continue;
      const own = [`${dir}/page.tsx`, `${dir}/layout.tsx`].filter((f) => existsSync(new URL(f, app))).map(read);
      assert.ok(own.some((s) => /metaFor\(/.test(s)), `/${dir}: sem metaFor, herda o Início`);
    }
  };
  walk("");
  assert.match(read("not-found.tsx"), /metaFor\("\/404"/);
  // 404: só o "noindex" do Next, sem o "index, follow" do layout (robots null); painel interno e páginas de conta fora da busca
  assert.match(read("not-found.tsx"), /export const metadata = \{ \.\.\.metaFor\("\/404", null\), robots: null \};/);
  for (const f of ["plays/page.tsx", "login/page.tsx", "account/page.tsx", "friends/page.tsx", "room/new/page.tsx", "room/[id]/page.tsx", "duel/layout.tsx", "scale/layout.tsx"])
    assert.match(read(f), /export const metadata[^;]*robots: \{ index: false/, `${f}: sem noindex`);
  assert.match(read("layout.tsx"), /\.\.\.metaFor\("\/"\)/);
  const all = [];
  const files = (dir) => {
    for (const e of readdirSync(new URL(dir || ".", app))) {
      const rel = dir ? `${dir}/${e}` : e;
      if (statSync(new URL(rel, app)).isDirectory()) files(rel);
      else if (/\.tsx?$/.test(e)) all.push(rel);
    }
  };
  files("");
  for (const f of all) {
    const s = read(f);
    assert.ok(!/export const metadata[^\n]*\btitle:/.test(s), `${f}: título fora da tabela`);
    assert.ok(!/pageMetadata\(\s*"/.test(s), `${f}: texto fora da tabela`);
  }
});

console.log(`check-metadata: ${n} testes ok`);
