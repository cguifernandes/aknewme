import { auth } from "@/auth";
import { readVersion } from "@/lib/notifyVersion";
import { sameOrigin } from "@/lib/session"; // só a função de origem: o requireUser (que vai ao banco) não entra aqui

// GET /api/notifications/version → { v }: a versão das notificações de quem está logado (specs/login-duelo/21-aviso-leve-3s.md).
// O site pergunta a cada 3 s e busca a lista (/api/notifications) só quando muda. Leve de propósito: sessão só pelo JWT
// (auth(), sem o userById: NENHUMA consulta ao banco; conta excluída recebe só um número, a lista confere no banco),
// limite próprio de 90/min por usuário na mesma ida ao Redis, mesma origem (403 de outro site, mesmo sendo GET),
// 401 sem sessão, no-store. Sem Redis: { v: null }.

const NO_STORE = { "Cache-Control": "no-store" };
const out = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });

export async function GET(req: Request) {
  if (!sameOrigin(req)) return out({ error: "forbidden" }, 403);
  if (!process.env.AUTH_SECRET) return out({ error: "unavailable" }, 503);
  const uid = (await auth().catch(() => null))?.user?.id;
  if (!uid) return out({ error: "unauthorized" }, 401);
  const r = await readVersion(uid);
  if (r === "limited") return out({ error: "rate_limited" }, 429);
  return out(r);
}
