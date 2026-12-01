// Qual cartão a janela "Duelo de hoje" mostra (specs/login-duelo/20-convite-rapido-e-cancelar.md, falha do QA de 29/11):
// o convite do servidor vale mais que o jogo salvo no aparelho. Uso: npm test
import assert from "node:assert/strict";
import { register } from "node:module";

register("./ts-alias-hooks.mjs", import.meta.url);
const { cardView, canCopyLink, inviteUntil } = await import("../src/lib/duelCard.ts");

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

ok("bloco do convite: \"vale até\" mostra 23:59 para a meia-noite de Brasília e a hora certa no prazo curto", () => {
  const brt = (d, h, m, s = 0) => Date.UTC(2026, 11, d, h + 3, m, s); // hora de Brasília → instante
  assert.equal(inviteUntil(brt(2, 0, 0)), "23:59"); // meia-noite: o fim do dia
  assert.equal(inviteUntil(brt(2, 0, 0) - 4_000), "23:59"); // alguns segundos de erro do relógio
  assert.equal(inviteUntil(brt(1, 14, 5, 10)), "14:05"); // DUEL_INVITE_SECONDS: a hora do prazo
});

console.log(`check-duelcard: ${n} testes ok`);
