import type { GameMode } from "./game";

// Qual cartão a janela "Duelo de hoje" mostra em cada modo (specs/login-duelo/19 e 20). O estado do servidor (o convite
// do dia, GET /api/duel-challenges) vale mais que o resultado salvo neste aparelho: quem jogou e mandou pelo celular e
// abre a janela no computador vê o convite (e pode cancelar), mesmo sem o jogo aqui.

/** O convite já mandado para esse amigo nesse modo hoje, como o servidor diz (GET /api/duel-challenges) */
export type Invite = { mode: GameMode; status: "pending" | "accepted" | "answered"; remaining: number | null };

/**
 * "loading": o estado do servidor ainda não chegou (esqueleto; com amigo, nenhum cartão aparece "falso").
 * "duel": cartão do duelo (FriendChallengeButton): há convite vivo (esperando no prazo, aceito ou respondido) ou o modo
 * foi jogado neste aparelho. "notPlayed": nem convite nem jogo aqui ("Ainda não jogou hoje" / "Jogue agora").
 */
export function cardView(hasGame: boolean, invite: Invite | undefined, loading: boolean): "loading" | "duel" | "notPlayed" {
  if (loading) return "loading";
  if (invite && (invite.status !== "pending" || (invite.remaining ?? 0) > 0)) return "duel";
  return hasGame ? "duel" : "notPlayed";
}

/**
 * "Copiar link" só com o jogo neste aparelho: o link leva o resultado de quem desafia (quadradinhos e se acertou), que
 * está no outro aparelho. Sem ele, o cartão mostra só o estado do convite (e o "Cancelar convite").
 */
export const canCopyLink = (hasGame: boolean) => hasGame;

const BRT = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
/**
 * Até que horas (Brasília) o convite vale, para "vale até 23:59": o prazo de verdade é a meia-noite, mostrada como 23:59.
 * Com o prazo encurtado dos testes (DUEL_INVITE_SECONDS), a hora certa. `deadline` em ms (pode ter alguns segundos de erro
 * do relógio do aparelho: arredonda para o minuto).
 */
export function inviteUntil(deadline: number): string {
  const t = BRT.format(new Date(Math.round(deadline / 60_000) * 60_000));
  return t === "00:00" ? "23:59" : t;
}
