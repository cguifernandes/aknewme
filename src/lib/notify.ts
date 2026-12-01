// Notificações no navegador (specs/login-duelo/11-notificacoes.md): consulta /api/notifications ao abrir o site (junto
// do /api/me do AccountProvider) e a cada 60 s só com a aba visível; guarda a lista na memória da página e avisa quem
// mostra (bolinha do Menu e do item Amigos) pelo evento NOTIFY_EVENT. O que chega depois da 1ª consulta vira
// também um aviso (toast) com o link da ação. Sem conexão permanente, sem push e sem e-mail.

import { api, MODE_NAME } from "./account";
import { DUEL_TEXT } from "./duelTexts";
import { getDailyResult, type GameMode } from "./game";

export type NotificationItem = {
  id: string;
  type:
    | "friend_request"
    | "friend_accepted"
    | "room_invite"
    | "room_finished"
    | "duel_challenge"
    | "duel_answered"
    | "duel_closed";
  actor: {
    id: string;
    handle: string | null;
    name: string | null;
    image: string | null;
  };
  room: { id: string; mode: GameMode; day: number } | null;
  /** Desafio por notificação (15-desafio-por-notificacao.md); `href` = o link do duelo, no "te desafiou" */
  duel: {
    id: string;
    mode: GameMode;
    day: number;
    href: string | null;
    expiresAt: string | null;
  } | null;
  createdAt: string;
  read: boolean;
};
export type NotifyState = { unread: number; items: NotificationItem[] };

export const NOTIFY_EVENT = "aknewme:notifications";
/** A versão das notificações mudou (spec 21): toda mudança de amizade também muda, então /friends relê as listas (spec 10) */
export const NOTIFY_VERSION_EVENT = "aknewme:notifications-version";
/** Consulta leve da versão (spec 21): com a aba visível, a cada 3 s; a lista só é buscada quando a versão muda */
export const VERSION_MS = 3_000;
/** Busca completa de reserva com a versão funcionando (spec 21) */
export const FULL_MS = 60_000;
/** Busca completa sem a versão (sem Redis, { v: null }, ou 429): como na spec 20 */
export const POLL_MS = 15_000;
/** Voltar para a aba e ganhar foco costumam vir juntos: uma consulta só dentro deste intervalo */
const WAKE_GAP_MS = 2_000;
const EMPTY: NotifyState = { unread: 0, items: [] };

/** A frase de cada notificação, montada aqui (o banco guarda só ids e o tipo). */
export function notificationText(n: NotificationItem): string {
  const who =
    n.actor.name ?? (n.actor.handle ? `@${n.actor.handle}` : "Alguém");
  if (n.type === "friend_request")
    return `${who} te mandou um pedido de amizade.`;
  if (n.type === "friend_accepted")
    return `${who} aceitou seu pedido de amizade.`;
  if (n.type === "duel_challenge" && n.duel)
    return DUEL_TEXT.invited(who, MODE_NAME[n.duel.mode], n.duel.day);
  if (n.type === "duel_answered" && n.duel)
    return DUEL_TEXT.answered(who, MODE_NAME[n.duel.mode]);
  if (n.type === "duel_closed" && n.duel)
    return DUEL_TEXT.closed(who, MODE_NAME[n.duel.mode]);
  if (n.type === "room_invite")
    return `${who} te desafiou${n.room ? ` no ${MODE_NAME[n.room.mode]} #${n.room.day}` : ""}.`;
  return `${who} terminou o duelo. Veja o placar.`;
}

/** Para onde a notificação leva e o nome do link no aviso. */
export function notificationAction(n: NotificationItem): {
  href: string;
  label: string;
} {
  if (n.type === "friend_request")
    return { href: "/friends", label: "Ver pedidos" };
  if (n.type === "friend_accepted")
    return { href: "/friends", label: "Ver amigos" };
  // "Jogar" abre o duelo (o mesmo link do duelo por link); "Ver placar" abre a janela Duelos da home no rival
  if (n.type === "duel_challenge")
    return {
      href: n.duel?.href ?? "/friends",
      label: DUEL_TEXT.play, // só pendentes chegam (spec 22): nunca "Ver duelo"
    };
  if (n.type === "duel_answered" || n.type === "duel_closed")
    return { href: `/?duelos=${n.actor.id}`, label: DUEL_TEXT.seeScore };
  return {
    href: n.room ? `/room/${n.room.id}` : "/friends",
    label: n.type === "room_invite" ? "Entrar na sala" : "Ver placar",
  };
}

let state: NotifyState = EMPTY;
let timer: ReturnType<typeof setInterval> | null = null;
/** quando começou a última consulta (o relógio da aba): evita consultas grudadas */
let lastAt = 0;
let vTimer: ReturnType<typeof setInterval> | null = null;
/** a última versão vista (undefined: ainda nenhuma); a versão respondeu da última vez? */
let lastV: string | undefined;
let versionOk = false;
let vBusy = false;
/** ids já vistos nesta página; null até a 1ª consulta (o que já existia ao abrir não vira aviso). */
let known: Set<string> | null = null;
let onNew: ((n: NotificationItem) => void) | null = null;

export const notifyState = () => state;

/** Relógio do banco menos o do aparelho (ms): o prazo do convite (expires_at) é contado no relógio do banco */
let skew = 0;
let expiry: ReturnType<typeof setTimeout> | null = null;
/** Convite de duelo com o prazo vencido (15-desafio-por-notificacao.md): sai da tela e da bolinha na hora, sem esperar a próxima consulta */
export const expiredInvite = (n: NotificationItem) =>
  n.type === "duel_challenge" &&
  !!n.duel?.expiresAt &&
  !playedHere(n) &&
  Date.parse(n.duel.expiresAt) <= Date.now() + skew;

/** Quem recebeu o convite já tem neste aparelho o resultado daquele modo e dia: não expira, vira "Ver duelo" */
export function playedHere(n: NotificationItem): boolean {
  if (n.type !== "duel_challenge" || !n.duel || typeof window === "undefined")
    return false;
  return getDailyResult(n.duel.mode)?.day === n.duel.day;
}

/** Quanto falta (ms) para o convite de duelo vencer, no relógio do banco; null se não tem prazo */
export const inviteMsLeft = (n: NotificationItem) =>
  n.type === "duel_challenge" && n.duel?.expiresAt
    ? Date.parse(n.duel.expiresAt) - (Date.now() + skew)
    : null;

function set(next: NotifyState) {
  // /friends aberto: a regra dele vale aqui, em toda atualização (spec 11)
  if (friendsOpen) {
    const r = applyFriendsRead(next);
    next = r.state;
    if (r.flipped) postFriendsRead();
  }
  const gone = next.items.filter(expiredInvite);
  state = gone.length
    ? {
        unread: Math.max(0, next.unread - gone.filter((n) => !n.read).length),
        items: next.items.filter((n) => !expiredInvite(n)),
      }
    : next;
  // o próximo convite a vencer: tira da lista nessa hora
  if (expiry) clearTimeout(expiry);
  const at = Math.min(
    ...state.items
      .filter(
        (n) =>
          n.type === "duel_challenge" && n.duel?.expiresAt && !playedHere(n),
      )
      .map((n) => Date.parse(n.duel!.expiresAt!) - skew),
  );
  expiry = Number.isFinite(at)
    ? setTimeout(() => set(state), Math.max(0, at - Date.now()) + 50)
    : null;
  window.dispatchEvent(new Event(NOTIFY_EVENT));
}

/** Consulta as notificações agora (ex.: /friends viu que a versão dos duelos mudou); só com a consulta já ligada */
export function refreshNotifications() {
  if (timer) void refresh();
}

async function refresh() {
  lastAt = Date.now();
  const r = await api<NotifyState & { now?: string }>("/api/notifications");
  if (!r.ok) {
    if (r.status === 401) stopNotifications(); // sem sessão: para de consultar
    return;
  }
  if (r.data.now) skew = Date.parse(r.data.now) - Date.now();
  const fresh = known
    ? r.data.items.filter(
        (n) => !n.read && !known!.has(n.id) && !expiredInvite(n),
      )
    : [];
  known = new Set(r.data.items.map((n) => n.id));
  set(r.data);
  // a mais nova das que chegaram (se vierem várias de uma vez, a bolinha mostra o total)
  if (fresh.length && onNew) onNew(fresh[0]);
}

/** Consulta leve (spec 21): só a versão; mudou desde a última → busca a lista na hora. null ou 429: volta aos 15 s. */
async function checkVersion() {
  if (vBusy || document.visibilityState !== "visible") return;
  vBusy = true;
  const r = await api<{ v: string | null }>("/api/notifications/version");
  vBusy = false;
  if (!r.ok) {
    if (r.status === 401) return stopNotifications();
    versionOk = false; // 429 ou erro: a busca completa a cada 15 s segura
    return;
  }
  if (r.data.v === null) {
    versionOk = false; // sem Redis
    return;
  }
  versionOk = true;
  if (lastV !== undefined && r.data.v !== lastV) {
    void refresh();
    window.dispatchEvent(new Event(NOTIFY_VERSION_EVENT));
  }
  lastV = r.data.v;
}

/**
 * Começa a consultar (uma vez por página, só com conta), só com a aba visível (aba escondida não consulta nada):
 * - a versão a cada 3 s (`/api/notifications/version`, sem banco); mudou → a lista na hora (o aviso chega em ~3 s);
 * - a lista completa agora, a cada 60 s de reserva (15 s sem a versão: sem Redis ou 429) e na hora ao voltar para a
 *   aba ou ganhar foco (uma vez só se os dois vierem juntos). O intervalo pula a vez se uma consulta acabou de sair.
 * Por aba: 20 versões e ~1 lista por minuto. `toast` recebe cada notificação nova que chega com o site aberto.
 */
export function startNotifications(toast: (n: NotificationItem) => void) {
  onNew = toast;
  if (timer) return;
  void refresh();
  timer = setInterval(() => {
    const every = versionOk ? FULL_MS : POLL_MS;
    if (document.visibilityState === "visible" && Date.now() - lastAt >= every - 1_000) void refresh();
  }, POLL_MS);
  void checkVersion();
  vTimer = setInterval(() => void checkVersion(), VERSION_MS);
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("focus", onVisible);
}

/** Voltou para a aba ou a janela ganhou foco: consulta na hora, uma vez só se os dois eventos vierem juntos */
const onVisible = () => {
  if (document.visibilityState === "visible" && Date.now() - lastAt >= WAKE_GAP_MS) void refresh();
};

/** Para de consultar e esvazia (sair da conta, 401). */
export function stopNotifications() {
  if (timer) clearInterval(timer);
  if (vTimer) clearInterval(vTimer);
  timer = vTimer = null;
  lastV = undefined;
  versionOk = false;
  known = null;
  document.removeEventListener("visibilitychange", onVisible);
  window.removeEventListener("focus", onVisible);
  set(EMPTY);
}

/** Marca como lidas as não lidas que batem com `match`, na tela na hora e no servidor (uma por vez). */
export async function markReadWhere(match: (n: NotificationItem) => boolean) {
  const ids = state.items.filter((n) => !n.read && match(n)).map((n) => n.id);
  if (!ids.length) return;
  set({
    unread: Math.max(0, state.unread - ids.length),
    items: state.items.map((n) =>
      ids.includes(n.id) ? { ...n, read: true } : n,
    ),
  });
  for (const id of ids) await api("/api/notifications", "POST", { read: id });
}

/** O mesmo, quando a lista ainda pode não ter chegado (tela aberta pelo link do aviso): agora ou na próxima consulta. */
export function markReadSoon(match: (n: NotificationItem) => boolean) {
  if (state.items.some((n) => !n.read && match(n)))
    return void markReadWhere(match);
  const once = () => {
    window.removeEventListener(NOTIFY_EVENT, once);
    void markReadWhere(match);
  };
  window.addEventListener(NOTIFY_EVENT, once);
}

/**
 * O que /friends marca como lido ao chegar com a tela aberta (spec 11): o que leva a /friends (pedido, aceite), o
 * "respondeu seu duelo" e o duelo fechado. Nunca o convite de duelo: o vivo pede ação e continua na bolinha (N2; o link
 * dele também é /friends quando não tem a partida de quem desafiou), e o vencido já sai da lista sozinho.
 */
export const readOnFriends = (n: NotificationItem) =>
  n.type !== "duel_challenge" && (notificationAction(n).href === "/friends" || n.type === "duel_answered" || n.type === "duel_closed");

/** Convite de duelo vivo (no prazo e não aceito): o único aviso que continua na bolinha depois de abrir /friends */
const liveChallenge = (n: NotificationItem) => n.type === "duel_challenge" && !expiredInvite(n);

/**
 * Com /friends aberto (spec 11): o que bate com readOnFriends entra como lido e a bolinha fica só com os convites
 * vivos não lidos, mesmo se o servidor ainda manda o total antigo (o GET voltou antes do {read:"friends"} gravar).
 * Puro: devolve o estado novo e quantos avisos ainda não lidos no servidor foram virados aqui.
 */
export function applyFriendsRead(s: NotifyState): { state: NotifyState; flipped: number } {
  let flipped = 0;
  const items = s.items.map((n) => {
    if (n.read || !readOnFriends(n)) return n;
    flipped++;
    return { ...n, read: true };
  });
  return { state: { unread: items.filter((n) => !n.read && liveChallenge(n)).length, items }, flipped };
}

/** /friends aberto: a regra vale em cada set (ver applyFriendsRead) */
let friendsOpen = false;
/** o {read:"friends"} em andamento, e quando saiu o último (no máximo 1 a cada 3 s) */
let friendsPost: Promise<unknown> | null = null;
let friendsPostAt = 0;

/** Uma chamada só ao servidor, nunca 1 POST por id (o limite de 20/min do notifications-read não se gasta) */
function postFriendsRead(force = false) {
  if (friendsPost || (!force && Date.now() - friendsPostAt < 3_000)) return;
  friendsPostAt = Date.now();
  friendsPost = api("/api/notifications", "POST", { read: "friends" }).finally(() => (friendsPost = null));
}

/**
 * Abriu /friends (spec 11): marca como lido tudo o que não pede ação, na tela na hora e no servidor numa chamada só
 * (que pega também os avisos fora da lista de 20). Enquanto a tela estiver aberta, cada consulta passa pela mesma regra,
 * e o que chegar e bater nela manda de novo só o {read:"friends"}. Fica só o convite de duelo vivo. Devolve o "fechar".
 */
export function keepFriendsRead(): () => void {
  friendsOpen = true;
  set(state);
  postFriendsRead(true);
  return () => {
    friendsOpen = false;
  };
}

/** Abriu a janela Duelos no rival: os "respondeu seu duelo" dele saem da bolinha (na tela e no servidor) */
export async function markAnsweredRead(rival: string) {
  const hit = state.items.filter((n) => !n.read && n.type === "duel_answered" && n.actor.id === rival).length;
  if (hit) set({ unread: Math.max(0, state.unread - hit), items: state.items.map((n) => (n.type === "duel_answered" && n.actor.id === rival ? { ...n, read: true } : n)) });
  await api("/api/notifications", "POST", { read: `answered:${rival}` });
}

/** Marca como lida uma notificação (ou todas) na tela na hora, e no servidor. */
export async function markNotificationsRead(id?: string) {
  const items = state.items.map((n) =>
    !id || n.id === id ? { ...n, read: true } : n,
  );
  const cleared = state.items.filter(
    (n) => !n.read && (!id || n.id === id),
  ).length;
  set({ unread: id ? Math.max(0, state.unread - cleared) : 0, items });
  await api("/api/notifications", "POST", { read: id ?? "all" });
}
