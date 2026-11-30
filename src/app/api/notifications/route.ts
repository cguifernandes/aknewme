import { listNotifications, markRead } from "@/lib/notifications";
import { fail, json, noContent, readJson, requireUser, safe } from "@/lib/session";

// GET /api/notifications → { unread, items }: as últimas 20 notificações de quem está logado e quantas não foram lidas
// (specs/login-duelo/11-notificacoes.md). O site busca ao abrir, quando a versão muda (/api/notifications/version, a cada
// 3 s: specs/login-duelo/21-aviso-leve-3s.md), a cada 60 s de reserva (15 s sem a versão) e na hora ao voltar para a aba
// ou ganhar foco. Limite do grupo "notifications": 20/min por usuário e 120/min por IP (IPs divididos: spec 20, QA).
// POST /api/notifications { read: "all" | "<id>" }: marca como lida(s). Só as próprias. Grupo de limite próprio
// ("notifications-read"): o site marca uma por vez, e isso não pode tirar a vez das consultas.

export const GET = safe(async (req: Request) => {
  const me = await requireUser(req, "notifications");
  if (me instanceof Response) return me;
  return json(await listNotifications(me.id)); // inclui now (o relógio do banco, para o prazo dos convites)
});

export const POST = safe(async (req: Request) => {
  const me = await requireUser(req, "notifications-read");
  if (me instanceof Response) return me;
  const read = (await readJson(req))?.read;
  if (typeof read !== "string" || !read) return fail(400, "invalid");
  await markRead(me.id, read === "all" ? undefined : read);
  return noContent();
});
