import { PLURAL } from "@/data/tamanho/articles";
import {
  crossWorld,
  drawRound,
  fitScale,
  isAnime,
  isWide,
  MAX_RATIO,
  newDraw,
  pick,
  prefer,
  sizeAt,
  type Draw,
  type Rng,
  type RoundResult,
  type ScaleItem,
  type Size,
  verdictOf,
} from "./scale";

// Os 3 modos de /scale (specs/tamanho/07-mais-diversao.md): Cravar, Qual é maior? e Empilhar. Tudo puro, para
// scripts/check-scale-modes.mjs.

export const MODES = ["cravar", "maior", "empilhar"] as const;
export type Mode = (typeof MODES)[number];
/** AD1 (specs/tamanho/08): o valor de `?mode=` na URL; as chaves internas (recorde, partidas salvas) continuam as de MODES (AD5) */
export const MODE_PARAM = { cravar: "guess", maior: "compare", empilhar: "stack" } as const satisfies Record<Mode, string>;
/** `?mode=` da URL (ou o antigo `?modo=`, AD3); valor desconhecido abre o Cravar */
export const modeOf = (q: string | null): Mode => MODES.find((m) => m === q || MODE_PARAM[m] === q) ?? "cravar";

/**
 * AD3/AD4: a query de /scale na forma nova. Com `m`, põe `?mode=` desse modo; sem, só traduz o que veio no formato antigo
 * (`?modo=` vira `?mode=`, `?novos=` vira `?new=`). Os outros parâmetros (ex.: `?video=1`) ficam. Devolve "" ou "?...".
 */
export function scaleQuery(search: string, m?: Mode): string {
  const p = new URLSearchParams(search);
  const legacy = p.get("modo");
  const mode = m || legacy !== null ? MODE_PARAM[m ?? modeOf(p.get("mode") ?? legacy)] : null;
  const rename: Record<string, string> = { modo: "mode", novos: "new" };
  const out = new URLSearchParams();
  // na ordem em que vieram, cada chave uma vez: o nome antigo vira o novo no mesmo lugar
  for (const [key, value] of p) {
    const k = rename[key] ?? key;
    if (out.has(k)) continue;
    out.set(k, k === "mode" && mode ? mode : k === "new" ? (p.get("new") ?? value) : value);
  }
  if (mode && !out.has("mode")) out.set("mode", mode);
  const s = out.toString();
  return s ? `?${s}` : "";
}
/** AD4: modo de teste das figuras novas, `?new=1` (o antigo `?novos=1` ainda vale) */
export const testingNewIn = (search: string): boolean => {
  const p = new URLSearchParams(search);
  return (p.get("new") ?? p.get("novos")) === "1";
};

export type CravarRound = { mode: "cravar"; target: ScaleItem; reference: ScaleItem };
/** `pair` na ordem da tela: esquerda, direita */
export type CompareRound = { mode: "maior"; pair: [ScaleItem, ScaleItem] };
export type StackRound = { mode: "empilhar"; target: ScaleItem; small: ScaleItem };
export type Round = CravarRound | CompareRound | StackRound;
/** Os dois itens da rodada */
export const itemsOf = (r: Round): [ScaleItem, ScaleItem] => (r.mode === "maior" ? r.pair : [r.target, r.mode === "empilhar" ? r.small : r.reference]);

/** Empilhar: alvos e itens empilhados na partida, os últimos alvos da anterior e quantas vezes saiu cada faixa de quantidade */
type Stacked = { targets: string[]; smalls: string[]; late: string[]; bands: number[] };
/** A memória da partida: o sorteio do Cravar, quem já saiu no "Qual é maior?" (do mais velho ao mais novo) e o Empilhar */
export type Memory = { draw: Draw; seen: string[]; stacked: Stacked };
export const newMemory = (prev?: Memory): Memory => ({
  draw: newDraw(prev?.draw),
  seen: [],
  stacked: { targets: [], smalls: [], late: prev?.stacked.targets.slice(-5) ?? [], bands: [0, 0, 0, 0, 0] },
});

/** Mesmo eixo do desenho: em pé com em pé, deitado com deitado */
const sameAxis = (a: ScaleItem, b: ScaleItem) => isWide(a) === isWide(b);
const ratio = (a: ScaleItem, b: ScaleItem) => Math.max(a.meters / b.meters, b.meters / a.meters);

// --- Qual é maior? ---------------------------------------------------------------

/**
 * Diferença entre os dois (14, B3): 1,3 a 3× (sequência 0 a 4), 1,2 a 2× (5 a 9) e 1,1 a 1,5× (10 ou mais).
 * O alargamento (`widenGap`) para no mesmo `MAX_RATIO` do Cravar (3×, spec 14, B1).
 */
export const gapOf = (streak: number): { min: number; max: number } =>
  // 14, B3: mais perto (era 1,5–4×, 1,25–2,5× e 1,1–1,6×)
  streak <= 4 ? { min: 1.3, max: 3 } : streak <= 9 ? { min: 1.2, max: 2 } : { min: 1.1, max: 1.5 };
/** Sem par na faixa: alarga aos poucos (o piso desce 5% e o teto sobe 25% por vez, até 1,05× e `MAX_RATIO`) */
export const widenGap = ({ min, max }: { min: number; max: number }, k: number) => ({
  min: Math.max(1.05, min / 1.05 ** k),
  max: Math.min(MAX_RATIO, max * 1.25 ** k),
});
const WIDEN_TRIES = 8;

export function dealCompare(mem: Memory, targets: readonly ScaleItem[], streak: number, rng: Rng = Math.random): { round: CompareRound; mem: Memory } | null {
  for (let k = 0; k <= WIDEN_TRIES; k++) {
    const dealt = dealCompareIn(mem, targets, widenGap(gapOf(streak), k), rng);
    if (dealt) return dealt;
  }
  return null;
}

function dealCompareIn(mem: Memory, targets: readonly ScaleItem[], { min, max }: { min: number; max: number }, rng: Rng): { round: CompareRound; mem: Memory } | null {
  const fits = (a: ScaleItem, b: ScaleItem) => crossWorld(a, b) && sameAxis(a, b) && ratio(a, b) >= min - 1e-9 && ratio(a, b) <= max + 1e-9;
  const matches = (a: ScaleItem) => targets.filter((b) => fits(a, b));
  /** quem não saiu na partida; se todos saíram, quem saiu há mais tempo */
  const fresh = (list: ScaleItem[]) => {
    const unseen = list.filter((i) => !mem.seen.includes(i.id));
    if (unseen.length) return unseen;
    const age = (i: ScaleItem) => mem.seen.lastIndexOf(i.id);
    return [...list].sort((a, b) => age(a) - age(b)).slice(0, Math.max(1, Math.ceil(list.length / 3)));
  };
  // parte do anime, o lado com menos itens
  const first = targets.filter((a) => isAnime(a) && matches(a).length);
  if (!first.length) return null;
  const a = pick(fresh(first), rng);
  const bigger = rng() < 0.5; // o outro é maior ou menor por sorteio: "o da vida real" não vira resposta pronta
  const b = pick(fresh(prefer(matches(a), (i) => i.meters > a.meters === bigger)), rng);
  return { round: { mode: "maior", pair: rng() < 0.5 ? [a, b] : [b, a] }, mem: { ...mem, seen: [...mem.seen, a.id, b.id] } };
}
export const biggerOf = ([a, b]: [ScaleItem, ScaleItem]) => (a.meters > b.meters ? a : b);
export const HIT_POINTS = 100;
export const compareResult = (pair: [ScaleItem, ScaleItem], chosen: string): RoundResult =>
  biggerOf(pair).id === chosen ? { points: HIT_POINTS, lostLife: false, hit: true } : { points: 0, lostLife: true, hit: false };

// --- Empilhar --------------------------------------------------------------------

/** 5 a 30 (08, R1; o mínimo era 3, 14, B4): os atalhos vão até 20, e a unidade precisa aparecer ao lado do alvo */
export const MAX_COPIES = 30;
export const STACK_PRESETS = [5, 10, 15, 20] as const;
/** Diferença que ainda é "Quase" */
export const NEAR_COPIES = 2;
/** Quantas cópias de `small` igualam `target`, no inteiro mais próximo */
export const copiesOf = (r: Pick<StackRound, "target" | "small">) => Math.round(r.target.meters / r.small.meters);
/** 14, B4: 3 e 4 cópias se contam de olho */
export const MIN_COPIES = 5;
/** O número certo vale 100; até 2 de diferença, 50; mais que isso custa 1 vida */
export function stackResult(n: number, real: number): RoundResult {
  const off = Math.abs(n - real);
  return { points: off === 0 ? 100 : off <= NEAR_COPIES ? 50 : 0, lostLife: off > NEAR_COPIES, hit: off === 0 };
}
/** O inteiro mais próximo erra no máximo isto: 2,42 não vira 2, nem 3,5 vira 4 */
const MAX_ROUNDING = 0.1;
/**
 * Pode empilhar: é do outro mundo (W3), tem plural em articles.ts e silhueta, cabe de 5 a 30 vezes, a conta fecha perto
 * de um inteiro, e os dois são medidos em pé: a pilha sobe, e a régua é vertical
 */
export function smallsOf(target: ScaleItem, items: readonly ScaleItem[]): ScaleItem[] {
  return items.filter((a) => {
    const n = target.meters / a.meters;
    const whole = Math.round(n);
    return crossWorld(a, target) && a.id in PLURAL && a.silhouette !== null && !isWide(a) && !isWide(target) && whole >= MIN_COPIES && whole <= MAX_COPIES && Math.abs(whole / n - 1) <= MAX_ROUNDING;
  });
}
/** Alvos do Empilhar: em quem alguém cabe */
export const stackTargets = (items: readonly ScaleItem[], targets: readonly ScaleItem[]) => targets.filter((t) => smallsOf(t, items).length);
/** Faixas da resposta: 5 a 6 (14, B4), 7 a 11, 12 a 16, 17 a 22, 23 a 30. Um palpite fixo acerta 5 números, então cobre uma faixa, não mais */
const pileBand = (n: number) => [6, 11, 16, 22].filter((b) => n > b).length;

/**
 * Rodada do Empilhar: o mundo do alvo (metade anime), a faixa da resposta que menos saiu na partida, quem empilha e, por
 * último, o alvo. A faixa vem antes do alvo porque os alvos pequenos só dão respostas baixas. Cada preferência só vale se sobrar
 * alguém: alvo que não saiu na partida nem no fim da anterior, e item ainda não empilhado na partida. O par é sempre de
 * mundos diferentes (smallsOf).
 */
export function dealStack(mem: Memory, items: readonly ScaleItem[], targets: readonly ScaleItem[], rng: Rng = Math.random): { round: StackRound; mem: Memory } | null {
  const { stacked } = mem;
  let pool = targets.flatMap((target) => smallsOf(target, items).map((small) => ({ target, small, band: pileBand(copiesOf({ target, small })) })));
  if (!pool.length) return null;
  const anime = rng() < 0.5;
  // todos já saíram: recomeça, sem repetir o último
  const done = pool.every((p) => stacked.targets.includes(p.target.id)) ? stacked.targets.slice(-1) : stacked.targets;
  pool = prefer(pool, (p) => !done.includes(p.target.id));
  pool = prefer(pool, (p) => isAnime(p.target) === anime);
  pool = prefer(pool, (p) => !stacked.late.includes(p.target.id));
  pool = prefer(pool, (p) => p.small.id !== stacked.smalls.at(-1));
  pool = prefer(pool, (p) => !stacked.smalls.includes(p.small.id));
  const least = Math.min(...pool.map((p) => stacked.bands[p.band]));
  const band = pick([...new Set(pool.map((p) => p.band))].filter((b) => stacked.bands[b] === least), rng);
  pool = pool.filter((p) => p.band === band);
  const small = pick([...new Set(pool.map((p) => p.small))], rng);
  const { target } = pick(pool.filter((p) => p.small === small), rng);
  return {
    round: { mode: "empilhar", target, small },
    mem: {
      ...mem,
      stacked: {
        ...stacked,
        targets: [...(done === stacked.targets ? done : []), target.id],
        smalls: [...stacked.smalls, small.id],
        bands: stacked.bands.map((n, b) => (b === band ? n + 1 : n)),
      },
    },
  };
}
/** Palpite inicial, de 3 a 30 em escala log; não recebe o alvo, então não dá pista */
export const startCopies = (rng: Rng = Math.random) => Math.round(3 * 10 ** rng());
/** O que a etiqueta "× N" ocupa acima da pilha: 20 px de respiro (a alça fica no meio, Y8), até 26 dela e a borda */
export const TAG_ROOM = 48;
/** Arrastar a alça da pilha (08, Y4 e P5): cada 14 px = 1 peça; o passo é fixo em px, não muda com a escala */
export const DRAG_PX_PIECE = 14;
/** De onde o arrasto conta: as peças e o `dy` em que ele começou (ou em que bateu em 1 ou 30) */
export type CopiesAnchor = { n: number; dy: number };
/**
 * Peças com o arrasto em `dy` (px desde o começo, positivo para baixo). Na borda (1 ou 30), para de contar: o que passar dela não fica
 * guardado, e voltar o dedo já tira (ou põe) peça. Devolve as peças e a âncora para o próximo movimento.
 */
export function dragCopies(anchor: CopiesAnchor, dy: number): { n: number; anchor: CopiesAnchor } {
  const raw = anchor.n + Math.round(-(dy - anchor.dy) / DRAG_PX_PIECE);
  const n = clampCopies(raw);
  return { n, anchor: n === raw ? anchor : { n, dy } };
}
/** A vaga da pilha e a do alvo (08, I1): quase toda a altura acima do chão e quase toda a metade do quadro */
export const stackSlot = (w: number, h: number): Size => ({ w: w * 0.46, h: Math.max(0, h - TAG_ROOM) });
/**
 * Px por metro do palpite (08, G9 e I1): o alvo na altura da pilha. A pilha vai de ~55% do limite, com 1, a 100%, com 30. Só
 * depende de n e da proporção dos desenhos: o tamanho real do alvo não entra.
 */
export const stackFit = ({ target, small }: StackRound, n: number, slot: Size) => {
  const one = sizeAt(small, small.meters);
  return (n / MAX_COPIES) ** 0.176 * fitScale([sizeAt(target, n * small.meters), { w: one.w, h: one.h * n }], slot);
};
/** A rodada e a tela de fim recém-abertas não aceitam nada por 400 ms: o 2º clique em "Próxima" cairia no que apareceu (08, J1, K1 e K6) */
export const ANSWER_LOCK_MS = 400;
/** `pressedAt`: quando o dedo, o mouse ou a tecla desceu. Um toque que começou no bloqueio não vale, mesmo que solte depois dele */
export const isOpen = (openedAt: number, now: number, pressedAt = -1) =>
  now - openedAt >= ANSWER_LOCK_MS && !(pressedAt >= openedAt && pressedAt - openedAt < ANSWER_LOCK_MS);
/** Para responder e para a tela de fim. `held`: tecla em repetição, segurada desde a tela anterior, que repete depois dos 400 ms */
export const canAnswer = (openedAt: number, now: number, held: boolean, pressedAt = -1) => !held && isOpen(openedAt, now, pressedAt);
export const clampCopies = (n: number) => Math.min(MAX_COPIES, Math.max(1, Math.round(n)));

/** Momentos da revelação, em ms depois de confirmar (G7): palpite travado, tamanho real, resultado. Com movimento reduzido, só o último, na hora */
export const REVEAL_STEPS: [1 | 2 | 3, number][] = [
  [1, 0],
  [2, 200],
  [3, 1100],
];
/** Resultado com festa (08, P2 e P3; UI do resultado, seção 2): o selo do meio fica 1,8 s e sai em 0,3 s; os pontos contam em 900 ms */
export const SEAL_SHOW_MS = 1800;
export const SEAL_FADE_MS = 300;
export const SEAL_MS = SEAL_SHOW_MS + SEAL_FADE_MS;
export const COUNT_MS = 900;
/** Os pontos do placar `t` ms depois do resultado: de `from` a `to`, ease-out, sempre inteiros */
export const countAt = (from: number, to: number, t: number) =>
  t >= COUNT_MS ? to : Math.round(from + (to - from) * (1 - (1 - Math.max(0, t) / COUNT_MS) ** 3));
/** Caixa de algo no quadro, em px a partir do canto de cima à esquerda da área das silhuetas */
export type Box = { top: number; bottom: number; left: number; right: number };
/** Folga mínima entre o selo e uma etiqueta (Q2) */
export const SEAL_GAP = 8;
/**
 * Onde fica o topo do selo, centrado na horizontal (Q2): o mais perto possível de 45% da altura, sem encostar em nenhuma etiqueta,
 * nome ou ficha (`boxes`) que esteja embaixo dele na horizontal. Sem lugar livre, fica nos 45%.
 */
export function sealTop(plot: { w: number; h: number }, seal: { w: number; h: number }, boxes: readonly Box[]): number {
  const left = (plot.w - seal.w) / 2;
  const right = left + seal.w;
  const under = boxes.filter((b) => b.right + SEAL_GAP > left && b.left - SEAL_GAP < right);
  const want = plot.h * 0.45 - seal.h / 2;
  const max = Math.max(0, plot.h - seal.h);
  const free = (t: number) => under.every((b) => t + seal.h + SEAL_GAP <= b.top || t >= b.bottom + SEAL_GAP);
  const tries = [want, 0, max, ...under.flatMap((b) => [b.top - SEAL_GAP - seal.h, b.bottom + SEAL_GAP])].map((t) => Math.min(max, Math.max(0, t)));
  return tries.filter(free).sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0] ?? Math.min(max, Math.max(0, want));
}

/** Confete só no "Isso!": nem no quase, nem no erro (C3) */
export const confettiFor = (r: RoundResult) => verdictOf(r) === "hit";

/** Personagem com tamanho de gente (1,4 a 2,2 m): todo mundo sabe a altura de uma pessoa, então não é alvo do Cravar (08, L3) */
export const humanSized = (i: ScaleItem) => i.category === "personagem" && i.meters >= 1.4 && i.meters <= 2.2;
/** Alvos do Cravar: os do jogo sem os de tamanho de gente (no Qual é maior? e no Empilhar eles continuam) */
export const cravarTargets = (targets: readonly ScaleItem[]) => targets.filter((t) => !humanSized(t));

/** Rodada do modo; null = nada para sortear */
export function deal(mode: Mode, mem: Memory, items: readonly ScaleItem[], targets: readonly ScaleItem[], streak: number, rng: Rng = Math.random): { round: Round; mem: Memory } | null {
  if (mode === "maior") return dealCompare(mem, targets, streak, rng);
  if (mode === "empilhar") return dealStack(mem, items, targets, rng);
  const d = drawRound(mem.draw, items, cravarTargets(targets), rng);
  return d && { round: { mode, target: d.target, reference: d.reference }, mem: { ...mem, draw: d.draw } };
}

/** As 15 figuras do Z9 (specs/tamanho/08): o modo de teste `?new=1` põe uma delas em toda rodada */
export const NEW_FIGURES = ["130", "131", "132", "133", "134", "135", "136", "137", "138", "139", "140", "141", "143", "145", "146"].map((k) => `tam-${k}`);

/**
 * Modo de teste `?new=1` (08, Z9; só fora de produção): a rodada tem pelo menos uma figura de `focus`, como alvo ou como par.
 * Vão primeiro as que ainda não saíram no ciclo (`shown`, a ordem em que saíram); todas saíram, recomeça pela mais antiga. As
 * regras do modo continuam: a figura entra só no papel que a regra deixa (Qual é maior?: só alvos, um de cada mundo, com o
 * alargamento de sempre; Empilhar: só quem mede em pé empilha; Cravar: sem os de tamanho de gente como alvo). Se a regra não deixa,
 * a figura fica de fora neste modo. `hit`: a figura da rodada (null = nenhuma coube; rodada normal).
 */
export function dealFocus(
  mode: Mode,
  mem: Memory,
  items: readonly ScaleItem[],
  targets: readonly ScaleItem[],
  streak: number,
  focus: readonly string[],
  shown: readonly string[],
  rng: Rng = Math.random,
): { round: Round; mem: Memory; hit: string | null } | null {
  const order = [...focus.filter((id) => !shown.includes(id)), ...shown.filter((id) => focus.includes(id))];
  for (const id of order) {
    const f = items.find((i) => i.id === id);
    if (!f) continue;
    const ways =
      mode === "maior"
        ? [() => targets.some((t) => t.id === id) && dealCompare(mem, targets.filter((t) => t.id === id || isAnime(t) !== isAnime(f)), streak, rng)]
        : [
            // Cravar: o baralho de alvos passa a ser só ela (o normal volta a encher o baralho depois)
            () => deal(mode, { ...mem, draw: { ...mem.draw, deck: [id] } }, items, targets.filter((t) => t.id === id), streak, rng),
            () => deal(mode, mem, [f], targets, streak, rng),
          ];
    for (const way of rng() < 0.5 ? ways : [...ways].reverse()) {
      const d = way();
      if (d && itemsOf(d.round).some((i) => i.id === id)) return { ...d, hit: id };
    }
  }
  const d = deal(mode, mem, items, targets, streak, rng);
  return d && { ...d, hit: null };
}
