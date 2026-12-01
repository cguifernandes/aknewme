import { listNotifications, markRead, markReadAnswered, markReadFriends, readTarget } from "@/lib/notifications";
import { fail, json, noContent, readJson, requireUser, safe } from "@/lib/session";

// GET /api/notifications → { unread, items }: as últimas 20 notificações de quem está logado e quantas não foram lidas
// (specs/login-duelo/11-notificacoes.md). O site busca ao abrir, quando a versão muda (/api/notifications/version, a cada
// 3 s: specs/login-duelo/21-aviso-leve-3s.md), a cada 60 s de reserva (15 s sem a versão) e na hora ao voltar para a aba
// ou ganhar foco. Limite do grupo "notifications": 20/min por usuário e 120/min por IP (IPs divididos: spec 20, QA).
// POST /api/notifications { read: "all" | "<id>" | "friends" | "answered:<rival>" }: marca como lida(s). Só as próprias.
// "friends": tudo menos o convite de duelo vivo; "answered:<rival>": os "respondeu seu duelo" desse rival (spec 11). Grupo de limite próprio
// ("notifications-read"): o site marca uma por vez, e isso não pode tirar a vez das consultas.

export const GET = safe(async (req: Request) => {
  const me = await requireUser(req, "notifications");
  if (me instanceof Response) return me;
  return json(await listNotifications(me.id)); // inclui now (o relógio do banco, para o prazo dos convites)
});

export const POST = safe(async (req: Request) => {
  const me = await requireUser(req, "notifications-read");
  if (me instanceof Response) return me;
  // só "all", "friends", um id válido ou "answered:<uuid>"; o resto é 400 (spec 11, QA)
  const t = readTarget((await readJson(req))?.read);
  if (!t) return fail(400, "invalid");
  if (t.kind === "friends") await markReadFriends(me.id); // abriu /friends: tudo menos o convite de duelo vivo
  else if (t.kind === "answered") await markReadAnswered(me.id, t.rival); // janela Duelos no rival
  else await markRead(me.id, t.kind === "id" ? t.id : undefined);
  return noContent();
});
