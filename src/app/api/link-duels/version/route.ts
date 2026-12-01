import { dailyNumber } from "@/lib/game";
import { duelsVersion } from "@/lib/linkDuels";
import { fail, json, requireUser, safe, sameOrigin } from "@/lib/session";

// GET /api/link-duels/version → { version, open } (specs/login-duelo/17-amigos-atualiza-sozinho.md): uma "versão" dos
// duelos da conta (muda quando termina um duelo seu ou chega uma notificação de duelo) e se há duelo em aberto com um
// amigo. /friends consulta a cada ~20 s só enquanto `open` e com a aba visível, e relê a lista só quando a versão muda.
// Sessão obrigatória (401), limite por usuário e IP (429), só dados da própria conta. GET: nada muda no servidor.
export const GET = safe(async (req: Request) => {
  if (!sameOrigin(req)) return fail(403, "forbidden"); // GET de outro site: recusa, como os métodos que escrevem
  const me = await requireUser(req, "duels-version");
  if (me instanceof Response) return me;
  return json(await duelsVersion(me.id, dailyNumber()));
});
