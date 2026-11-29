// Qual cartão a janela "Duelo de hoje" mostra (specs/login-duelo/20-convite-rapido-e-cancelar.md, falha do QA de 29/11):
// o convite do servidor vale mais que o jogo salvo no aparelho. Uso: npm test
import assert from "node:assert/strict";
import { register } from "node:module";

register("./ts-alias-hooks.mjs", import.meta.url);
const { cardView, canCopyLink } = await import("../src/lib/duelCard.ts");

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log(`  ok ${name}`);
};
const inv = (status, remaining = null) => ({ mode: "emoji", status, remaining });

ok("sem jogo aqui, com convite esperando: o cartão do duelo (Duelo enviado ✓ + Cancelar), sem Copiar link", () => {
  assert.equal(cardView(false, inv("pending", 3600), false), "duel");
  assert.equal(canCopyLink(false), false);
});
ok("sem jogo aqui, convite aceito ou respondido: o cartão do duelo (Duelo aceito / Ver placar)", () => {
  assert.equal(cardView(false, inv("accepted"), false), "duel");
  assert.equal(cardView(false, inv("answered"), false), "duel");
});
ok("sem jogo aqui e sem convite (ou cancelado/vencido): Ainda não jogou hoje", () => {
  assert.equal(cardView(false, undefined, false), "notPlayed");
  assert.equal(cardView(false, inv("pending", 0), false), "notPlayed");
});
ok("com jogo aqui: sempre o cartão do duelo, com Copiar link", () => {
  assert.equal(cardView(true, undefined, false), "duel");
  assert.equal(cardView(true, inv("pending", 60), false), "duel");
  assert.equal(canCopyLink(true), true);
});
ok("estado do servidor ainda chegando: esqueleto, jogando aqui ou não", () => {
  assert.equal(cardView(true, undefined, true), "loading");
  assert.equal(cardView(false, undefined, true), "loading");
});

console.log(`check-duelcard: ${n} testes ok`);
