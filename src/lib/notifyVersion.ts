import { createClient } from "redis";

// Versão das notificações por usuário (specs/login-duelo/21-aviso-leve-3s.md): um número no Redis (`notifv:<id>`) que
// aumenta em toda mudança que a pessoa precisa ver (notificação criada para ela, convite que ela recebeu apagado,
// aceito ou encerrado). O navegador pergunta só esse número a cada 3 s e busca a lista (no banco) quando ele muda.
// Nada aqui toca no banco, e nada aqui derruba quem chama: sem Redis ou com erro, ignora (a busca completa de 60 s
// e a de 15 s sem Redis seguram).

/** TTL da versão (renovado a cada aumento): sem mudança por 2 dias, some e volta a "0" */
const TTL_S = 2 * 86_400;
/** Limite próprio da consulta de versão, só por usuário: 1 aba a cada 3 s = 20/min; cabe ~4 abas com as de foco (QA da spec 21) */
export const VERSION_LIMIT = 90;
const WINDOW_S = 60;

/** O que usamos do cliente do Redis (o real ou o falso dos testes) */
type Multi = {
  incr(k: string): Multi;
  expire(k: string, s: number, mode?: "NX"): Multi;
  get(k: string): Multi;
  exec(): Promise<unknown[]>;
};
type Kv = { multi(): Multi };

const REDIS_URL = process.env.KV_REDIS_URL;
const newClient = () =>
  createClient({ url: REDIS_URL, socket: { connectTimeout: 1500, reconnectStrategy: false } }).on("error", () => {});
let redis: ReturnType<typeof newClient> | null = null;
/** Cliente trocado pelos testes (scripts/check-notifv.mjs); null = o Redis de verdade */
let override: Kv | null | undefined;
export function setVersionStore(kv: Kv | null | undefined) {
  override = kv;
}

async function kv(): Promise<Kv | null> {
  if (override !== undefined) return override;
  if (!REDIS_URL) return null;
  try {
    const r = (redis ??= newClient());
    if (!r.isOpen) await r.connect();
    return r as unknown as Kv;
  } catch {
    redis = null;
    return null;
  }
}

export const versionKey = (uid: string) => `notifv:${uid}`;

/** Aumenta a versão de cada usuário (sem repetir). Nunca falha. */
export async function bumpNotifications(users: string | (string | null | undefined)[] | null | undefined) {
  const ids = [...new Set([users].flat().filter((u): u is string => !!u))];
  if (!ids.length) return;
  try {
    const r = await kv();
    if (!r) return;
    const m = r.multi();
    for (const id of ids) m.incr(versionKey(id)).expire(versionKey(id), TTL_S);
    await m.exec();
  } catch (e) {
    console.error("[notify] version", (e as { code?: string })?.code ?? (e as Error)?.name);
  }
}

/**
 * A versão de `uid` e o limite, numa ida só ao Redis (INCR + EXPIRE NX + GET). "limited" acima de 90/min;
 * `{ v: null }` sem Redis ou com erro (o navegador volta para a busca completa a cada 15 s).
 */
export async function readVersion(uid: string): Promise<{ v: string | null } | "limited"> {
  try {
    const r = await kv();
    if (!r) return { v: null };
    const rl = `rl:notifv:u:${uid}`;
    const [count, , v] = await r.multi().incr(rl).expire(rl, WINDOW_S, "NX").get(versionKey(uid)).exec();
    if (Number(count) > VERSION_LIMIT) return "limited";
    return { v: v == null ? "0" : String(v) };
  } catch {
    return { v: null };
  }
}
