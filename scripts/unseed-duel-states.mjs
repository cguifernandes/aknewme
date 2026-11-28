// Apaga só as contas falsas "duelo_*" de scripts/seed-duel-states.mjs (login "aknewme-seed-duel-N"), no banco do npm run
// dev (branch "teste-login"). Em cascata saem as amizades, partidas (link_duels) e notificações delas. A conta de
// verdade e as partidas dela ficam. Uso: node scripts/unseed-duel-states.mjs --dev
import { devDatabase } from "./seed-lib.mjs";

const sql = devDatabase();
const gone = await sql.query(
  "DELETE FROM users WHERE handle LIKE 'duelo\\_%' AND id IN (SELECT user_id FROM accounts WHERE provider_account_id LIKE 'aknewme-seed-duel-%') RETURNING id",
);
console.log(`unseed-duel: ${gone.length} contas duelo_* apagadas`);
