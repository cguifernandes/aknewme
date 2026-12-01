// Prazo do convite de duelo (specs/login-duelo/18-janela-de-duelo.md, seção C): vale até a meia-noite de Brasília do
// dia do desafio. Uso: npm test
import assert from "node:assert/strict";
import { register } from "node:module";

delete process.env.DUEL_INVITE_SECONDS; // o prazo de verdade (o encurtado é só para os testes de tela)
register("./ts-alias-hooks.mjs", import.meta.url);
const { inviteSeconds } = await import("../src/lib/duelChallenges.ts");

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log(`  ok ${name}`);
};
const brt = (y, m, d, h, min) => Date.UTC(y, m - 1, d, h + 3, min); // hora de Brasília → instante

ok("convite do #203 (28/11) enviado às 10:00 vale 14 h (até a meia-noite)", () => {
  assert.equal(inviteSeconds(203, brt(2026, 11, 28, 10, 0)), 14 * 3600);
});
ok("às 23:59 ainda vale 60 s", () => {
  assert.equal(inviteSeconds(203, brt(2026, 11, 28, 23, 59)), 60);
});
ok("à meia-noite (0:00 de 29/11) acabou: 0", () => {
  assert.equal(inviteSeconds(203, brt(2026, 11, 29, 0, 0)), 0);
  assert.equal(inviteSeconds(203, brt(2026, 11, 29, 9, 0)), 0);
});
ok("o #204 (29/11) enviado à 0:01 vale quase 24 h", () => {
  assert.equal(inviteSeconds(204, brt(2026, 11, 29, 0, 1)), 24 * 3600 - 60);
});

console.log(`check-invite: ${n} testes ok`);
