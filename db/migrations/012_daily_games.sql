-- Partida do dia salva na conta (specs/login-duelo/22-partida-salva-na-conta.md). Idempotente.

-- 1. Uma partida por conta, modo e dia: o resultado recalculado pelo servidor (replay) e as jogadas. Só com conta e só do
--    desafio do dia (±1). A primeira que chega vale (chave primária). Excluir a conta apaga em cascata. Guardada por
--    60 dias: quem grava apaga as antigas (src/lib/dailyGames.ts), sem cron.
CREATE TABLE IF NOT EXISTS daily_games (
  user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  mode text NOT NULL CHECK (mode IN ('emoji', 'opening', 'pistas')),
  day integer NOT NULL CHECK (day > 0),
  moves jsonb NOT NULL,
  -- { won, score, tiles }, recalculado
  result jsonb NOT NULL,
  finished_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, mode, day)
);
CREATE INDEX IF NOT EXISTS daily_games_finished_idx ON daily_games (finished_at);

-- 2. Duelo fechado sozinho (R2 e R3): quem recebeu o convite já tinha jogado. Entra no sino já lido, com "Ver placar".
ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_type_check;
ALTER TABLE notifications ADD CONSTRAINT notifications_type_check
  CHECK (type IN ('friend_request', 'friend_accepted', 'room_invite', 'room_finished', 'duel_challenge', 'duel_answered', 'duel_closed'));
