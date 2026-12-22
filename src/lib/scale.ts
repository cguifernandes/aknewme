// Regras do modo Tamanho (/scale, protótipo local): specs/tamanho/06-silhueta-ao-vivo.md, que vale
// sobre o 02, o 04 e o 05, e 07-mais-diversao.md (vida real como alvo, sorteio por faixa). Os modos estão em scaleModes.ts.
// Tudo aqui é puro (sem React), para os testes de scripts/check-scale.mjs.

import { MAXIMUM, NO_BASE, SHOULDER, SIZED_REFERENCE } from "@/data/tamanho/articles";
import type { Mode } from "./scaleModes";

export const SCALE_PATH = "/scale";
/** Faixa dos itens do jogo (02, seção 5): fora dela, o item fica de fora */
export const MIN_M = 0.1;
export const MAX_M = 1000;
export const LIVES = 3;
/** Posições do controle deslizante: 0 a 1000, em escala log, cada passo ~0,5% */
export const SLIDER_MAX = 1000;
/**
 * Protótipo local (04, decisão 8): entram todos os itens com fonte, mesmo sem confirmação, com a confiança na
 * revelação. ANTES DE QUALQUER DEPLOY, volta para true (só `confirmed`).
 */
export const REQUIRE_CONFIRMED = false;
/**
 * Só entra item com a silhueta dele (06, R7): arquivo em silhuetas.json ou desenho do projeto (OWN_SHAPE). Com false (só
 * para testar o resto do banco), quem não tem arquivo usa uma das 5 formas de reserva.
 */
export const REQUIRE_SILHOUETTE = true;
/** A pessoa de 1,70 m: a forma humana desenhada no projeto já é a silhueta dela */
export const DEFAULT_REF = "tam-059";
const OWN_SHAPE: readonly string[] = [DEFAULT_REF];
/**
 * Referência e alvo diferem no máximo 3× (era 10×, depois 4×; specs/tamanho/10, P1, e 14, B1). Quem não tem par até 3× sai do Cravar
 * e do Qual é maior?; o Empilhar não usa este teto (14, B5)
 */
export const MAX_RATIO = 3;
/** O controle vai de 1/12 a 12× da referência (06, Ajustes) */
export const RANGE = 12;
/** O palpite começa sorteado entre 1/3 e 3× da referência (06, Ajustes) */
export const START_RANGE = 3;
/** Cravar (08, R3): até 1,1× é "Isso!", até 1,5× é "Quase"; acima, errou: −1 vida e 0 pontos */
export const HIT_RATIO = 1.1;
export const LIFE_RATIO = 1.5;
export const ZERO_RATIO = 3;

/** As formas desenhadas no projeto (src/components/scale/Silhouette.tsx) e a caixa rente a cada uma: x, y, largura, altura */
export const SHAPE_BOX = {
  human: [5, 1, 30, 95],
  creature: [10, 4, 69, 68],
  mecha: [1, 0, 54, 100],
  tower: [2, 0, 40, 100],
  wide: [0, 6, 100, 40],
} as const;
export type Shape = keyof typeof SHAPE_BOX;
/** Arquivo da silhueta em public/, proporção largura/altura, origem e licença (gerado por scripts/copy-silhouettes.mjs) */
export type SilhouetteFile = { src: string; ratio: number; origin: string | null; license: string | null };
/**
 * O que o número mede, e portanto por onde a silhueta é escalada: altura, comprimento (largura do desenho) ou o maior
 * lado (bichos compridos em pose enrolada: "tamanho na Pokédex")
 */
export type Measure = "height" | "length" | "longest";
export type ScaleItem = {
  id: string;
  name: string;
  /** anime de origem; null = mundo real */
  series: string | null;
  category: string;
  meters: number;
  /** URL da fonte; null = referência definida pelo projeto (a pessoa de 1,70 m) */
  source: string | null;
  /** o que foi medido, quando o nome é genérico ("Fiat Mobi" no "Carro popular"); vai antes do site na lista de fontes (03-dados.md) */
  sourceLabel?: string;
  /** "oficial", "via terceiros", "enciclopédia", "wiki de fã", "notícia", "estimativa", "referência do projeto" */
  confidence: string;
  note: string | null;
  shape: Shape;
  /** a silhueta do item; null = sem arquivo */
  silhouette: SilhouetteFile | null;
  measure: Measure;
  /** gênero do nome, do campo `artigo`; sem ele, vale a lista FEMININE */
  article?: "o" | "a";
  /** bicho medido no ombro (07, V2) */
  shoulder?: boolean;
  /** valor máximo da espécie, não o típico (07, V3) */
  maximum?: boolean;
  /** medida sem o pedestal (a Estátua da Liberdade) */
  noBase?: boolean;
  /** "target": alvo, e também referência de outros; "reference": só referência (o nome diz o tamanho, ou não tem fonte) */
  role: "target" | "reference";
  confirmed: boolean;
};

/** Uma linha de specs/tamanho/itens.json (campos em português, como o Bonitinho entrega) */
export type RawItem = {
  id: string;
  nome: string;
  serie: string;
  categoria: string;
  metros: number;
  fonte: string;
  /** opcional: o modelo medido quando o nome é genérico ("Fiat Mobi") */
  fonteRotulo?: string;
  confianca: string;
  silhueta: string;
  nota?: string;
  /** "altura", "comprimento" ou "maior-lado"; sem o campo, conta como altura */
  medida?: string;
  confirmado?: boolean;
  artigo?: string;
};

const SHAPES: Record<string, Shape> = { humanoide: "human", criatura: "creature", mecha: "mecha", "prédio": "tower", largo: "wide" };
const MEASURES: Record<string, Measure> = { altura: "height", comprimento: "length", "maior-lado": "longest" };
const REAL_WORLD = "Mundo real";
/** "Ônibus urbano de 12 m" e "Roda de bicicleta de 26 polegadas": o nome entrega a resposta */
const NAME_HAS_SIZE = /\d\s*(m|polegadas)\b/;
/**
 * AB3: o complemento que não ajuda sai do nome na tela, em todos os modos: "(no ombro)", "(máximo)", "(máximo estimado)", "(sem
 * pedestal)". Ficam os que distinguem itens ("VF-1 Valkyrie (modo caça)" × "(modo Battroid)", "Big Ben (Torre Elizabeth)",
 * "Kaiju No. 10 (forma gigante)") e os nomes de referência com tamanho ("Pessoa de 1,70 m").
 */
export const QUALIFIER = / \((no ombro|máximo( estimado)?|sem pedestal)\)/;
const isUrl = (s: string) => /^https?:\/\/\S+$/.test(s);

/**
 * Converte o itens.json para o jogo. "alto" vira humano nos titãs e personagens (o Titã Colossal) e torre no resto
 * (torres, estátuas). `files`: as silhuetas por id.
 */
export function fromJson(raw: RawItem[], files: Record<string, SilhouetteFile> = {}): ScaleItem[] {
  return raw.map((r) => {
    const projectRef = r.confianca === "referência do projeto";
    return {
      id: r.id,
      // AA21 e AB3: o complemento sai do nome na tela; o que ele dizia fica em `shoulder`, `maximum` e `noBase` (a medida não muda)
      name: r.nome.replace(QUALIFIER, ""),
      series: r.serie === REAL_WORLD ? null : r.serie,
      category: r.categoria,
      meters: r.metros,
      source: isUrl(r.fonte) ? r.fonte : projectRef ? null : "",
      ...(r.fonteRotulo?.trim() ? { sourceLabel: r.fonteRotulo.trim() } : {}),
      confidence: r.confianca,
      note: r.nota?.trim() || null,
      shape: SHAPES[r.silhueta] ?? (r.categoria === "titã" || r.categoria === "personagem" ? "human" : "tower"),
      silhouette: files[r.id] ?? null,
      measure: MEASURES[r.medida ?? ""] ?? "height",
      article: r.artigo === "a" || r.artigo === "o" ? r.artigo : undefined,
      // spec 14, A: o nome não diz mais "(no ombro)" nem "(máximo)"; vale a lista por id (o nome antigo ainda é aceito)
      shoulder: SHOULDER.has(r.id) || /\(no ombro\)/.test(r.nome),
      maximum: MAXIMUM.has(r.id) || /\(máximo( estimado)?\)/.test(r.nome),
      noBase: NO_BASE.has(r.id) || /\(sem pedestal\)/.test(r.nome),
      role: projectRef || SIZED_REFERENCE.has(r.id) || NAME_HAS_SIZE.test(r.nome) ? "reference" : "target",
      confirmed: r.confirmado === true,
    };
  });
}

/**
 * Entra no jogo (A8): tem fonte (URL; a referência do projeto só como referência), tamanho dentro da faixa
 * (as montanhas, que são altitude, passam dela), a silhueta dele (R7) e, fora do protótipo, `confirmed`. Item com `source: ""` (fonte que não é link) nunca entra.
 */
export function playable(items: ScaleItem[], requireConfirmed = REQUIRE_CONFIRMED, requireSilhouette = REQUIRE_SILHOUETTE): ScaleItem[] {
  return items.filter(
    (i) =>
      (i.source ? isUrl(i.source) : i.source === null && i.role === "reference") &&
      Number.isFinite(i.meters) &&
      i.meters >= MIN_M &&
      i.meters <= MAX_M &&
      (!requireConfirmed || i.confirmed) &&
      (!requireSilhouette || i.silhouette !== null || OWN_SHAPE.includes(i.id)),
  );
}
/** Quantas vezes um é maior que o outro (sempre ≥ 1) */
const times = (a: number, b: number) => Math.max(a / b, b / a);
export const isAnime = (i: ScaleItem) => i.series !== null;
/** Toda rodada, nos 3 modos, compara um item de anime com um da vida real (07, W1 a W4); a pessoa e o ônibus são vida real */
export const crossWorld = (a: ScaleItem, b: ScaleItem) => isAnime(a) !== isAnime(b);
/** O par pode ser sorteado: um de cada mundo e até 10× de diferença (sem mínimo: podem ter o mesmo tamanho) */
export const canPair = (a: ScaleItem, b: ScaleItem) => crossWorld(a, b) && times(a.meters, b.meters) <= MAX_RATIO + 1e-9;
/** Alvos (07, V1: anime e vida real): os itens com ao menos uma referência possível em `items` (qualquer item serve de referência) */
/** Alvos do Empilhar (14, B5): todo item que é alvo, sem o teto de par (MAX_RATIO); quem não tem quem empilhe cai em stackTargets */
export const stackPoolOf = (items: readonly ScaleItem[]) => items.filter((i) => i.role === "target");
export const targetsOf = (items: ScaleItem[]) => items.filter((i) => i.role === "target" && items.some((r) => canPair(i, r)));

// --- Pontos e vidas (02, seção 1) ---------------------------------------------

/** Pontos da rodada: 100 no exato, ~91 com 10% de diferença, 63 em 1,5×, 0 com 3× ou mais */
export function points(guess: number, real: number): number {
  if (!(guess > 0) || !(real > 0)) throw new RangeError("palpite e tamanho precisam ser maiores que zero");
  const e = Math.abs(Math.log(guess / real));
  return Math.round(100 * Math.max(0, 1 - e / Math.log(ZERO_RATIO)));
}
/** Palpite acima de 1,5× o real ou abaixo de 1/1,5 dele custa 1 vida; exatamente 1,5× não custa */
export function costsLife(guess: number, real: number): boolean {
  if (!(guess > 0) || !(real > 0)) throw new RangeError("palpite e tamanho precisam ser maiores que zero");
  return times(guess, real) > LIFE_RATIO + 1e-9;
}
export type Verdict = "hit" | "near" | "miss";
export type RoundResult = { points: number; lostLife: boolean; /** "Isso!"; sem ele e sem perder vida, "Quase" */ hit: boolean };
export const verdictOf = (r: RoundResult): Verdict => (r.lostLife ? "miss" : r.hit ? "hit" : "near");
export function cravarResult(guess: number, real: number): RoundResult {
  const lostLife = costsLife(guess, real);
  return { points: lostLife ? 0 : points(guess, real), lostLife, hit: times(guess, real) <= HIT_RATIO + 1e-9 };
}

// --- Controle logarítmico, relativo à referência (06, U2 e U3) -------------------

const clampV = (v: number) => Math.min(SLIDER_MAX, Math.max(0, v));
/** Posição do controle (0 a 1000) → metros: de 1/12 a 12× da referência; o meio é o tamanho dela */
export const sliderToMeters = (v: number, ref: number) => ref * RANGE ** ((2 * clampV(v)) / SLIDER_MAX - 1);
export const metersToSlider = (m: number, ref: number) => Math.round(clampV(((Math.log(m / ref) / Math.log(RANGE) + 1) * SLIDER_MAX) / 2));
/** Um toque no − ou no + (×1,1), em posições do controle */
const STEP_V = metersToSlider(1.1, 1) - SLIDER_MAX / 2;
export const stepSlider = (v: number, dir: 1 | -1) => clampV(v + dir * STEP_V);
/** Palpite em metros na posição do controle */
export const metersOf = (v: number, ref: ScaleItem) => sliderToMeters(v, ref.meters);
/** Cravar sem barra (08, X2): o palpite vai direto em metros, sem teto, e nunca abaixo de 1 cm */
export const GUESS_MIN = 0.01;
/** `n` toques no − ou no + (10% cada) */
export const stepGuess = (m: number, dir: 1 | -1, n = 1) => Math.max(GUESS_MIN, m * 1.1 ** (dir * n));
/** O número do palpite sem a unidade, no controle e na etiqueta (08, X3): "1,58"; o leitor de tela ouve spokenMeters */
export const guessNumber = (m: number) => formatGuess(m).replace(/ m$/, "");
/** Arrastar a alça (08, Y3 e P5): a cada 12 px o palpite muda 10%, o mesmo passo do − e do + */
export const DRAG_PX_CRAVAR = 12;
/** `m0`: o palpite no começo do arrasto; `dy`: px desde o começo, positivo para baixo (para cima aumenta). Sem teto, mínimo 1 cm */
export const dragGuess = (m0: number, dy: number) => Math.max(GUESS_MIN, m0 * 1.1 ** (-dy / DRAG_PX_CRAVAR));
/**
 * Posição do palpite no chão (08, Y2): o centro fica entre `half` e `w − half` (`half`: metade do maior entre o desenho, a etiqueta
 * e a área de toque). Área mais estreita que o palpite: no meio.
 */
export const dragX = (x: number, half: number, w: number) => (w <= 2 * half ? w / 2 : Math.min(w - half, Math.max(half, x)));
/** Posição inicial: sorteada entre 1/3 e 3× da referência. Não recebe o alvo, então não tem como dar pista (R2, S3) */
export const startSlider = (rng: Rng = Math.random) => metersToSlider(START_RANGE ** (2 * rng() - 1), 1);

// --- Escala do quadro (08, seção 4); as marcas da régua estão em scaleRuler.ts ------

export type Size = { w: number; h: number };
/** Forma do projeto para quem não tem arquivo (o item de comprimento usa a deitada) */
export const shapeOf = (i: ScaleItem): Shape => (i.measure === "length" ? "wide" : i.shape);
/** Largura/altura do desenho do item */
export const ratioOf = (i: ScaleItem) => i.silhouette?.ratio ?? SHAPE_BOX[shapeOf(i)][2] / SHAPE_BOX[shapeOf(i)][3];
/** A medida do item corre na horizontal do desenho (comprimento, ou maior lado de um desenho mais largo que alto) */
export const isWide = (i: ScaleItem) => i.measure === "length" || (i.measure === "longest" && ratioOf(i) > 1);
/** Largura e altura do desenho quando a medida do item vale `m` */
export const sizeAt = (i: ScaleItem, m: number): Size => (isWide(i) ? { w: m, h: m / ratioOf(i) } : { w: m * ratioOf(i), h: m });
/** Quanto da vaga a maior silhueta ocupa com 1 px por metro (ocupação = need × px por metro) */
export const needOf = (sizes: Size[], slot: Size) => Math.max(...sizes.map((x) => Math.max(x.w / slot.w, x.h / slot.h)));
/** Px por metro em que a maior das `sizes` encosta no limite da vaga; 0 = vaga ainda não medida */
export const fitScale = (sizes: Size[], slot: Size) => (slot.w > 0 && slot.h > 0 ? 1 / needOf(sizes, slot) : 0);

const nf = (digits: number) => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: digits, minimumFractionDigits: 0 });
/** Palpite, ao vivo e na revelação: "0,40 m", "3,48 m", "23,5 m", "634 m", "1.000 m"; abaixo de 1 m, igual ao formatSize */
export const formatGuess = (m: number) => (m < 0.995 ? formatSize(m) : `${nf(m < 10 ? 2 : m < 100 ? 1 : 0).format(m)} m`);
/** Tamanho real, com a precisão da fonte, e a régua: "0,40 m", "1,2 m", "12,68 m", "828 m" */
export const formatSize = (m: number) => (m < 0.995 ? `${m.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m` : `${nf(m < 100 ? 2 : 0).format(m)} m`);
/** Para o leitor de tela: "23,5 metros" */
export const spokenMeters = (m: number, real = false) => (real ? formatSize(m) : formatGuess(m)).replace(/ m$/, " metros");

/** Px por metro de cada uma para todas terem a mesma altura na tela (08, I9): a mais larga que não couber diminui todas */
export function sameHeight(sizes: Size[], slot: Size): number[] {
  const h = Math.min(slot.h, ...sizes.map((x) => (slot.w * x.h) / x.w));
  return sizes.map((x) => h / x.h);
}

// --- Sorteio (02, seção 2) ----------------------------------------------------

export type Rng = () => number;
/** Fatia das rodadas em que a pessoa de 1,70 m é a referência, quando cabe e há outra (K4: no máximo ~15%) */
const PERSON_SHARE = 0.12;
/** A vaga de cada silhueta a 375×667 (estimativa de specs/tamanho/08) e o menor tamanho que ainda se compara bem nela (K6) */
const PHONE_SLOT: Size = { w: 145, h: 206 };
const MIN_PHONE_PX = 20;
/** Lado maior, em px no celular, da menor silhueta do par com o alvo no tamanho real */
export function phonePx(a: ScaleItem, b: ScaleItem): number {
  const sizes = [sizeAt(a, a.meters), sizeAt(b, b.meters)];
  const k = fitScale(sizes, PHONE_SLOT);
  return Math.min(...sizes.map((x) => Math.max(x.w, x.h) * k));
}

/** Faixas de tamanho (07, Produto item 4): até 1 m, 1 a 3, 3 a 10, 10 a 50, acima de 50 */
const BANDS = [1, 3, 10, 50];
export const bandOf = (m: number) => BANDS.filter((b) => m > b).length;
/** Fatia das rodadas do Cravar com alvo de anime e a vida real de régua (07, W1); no resto, o contrário */
const ANIME_SHARE = 0.7;

/** A memória do sorteio numa partida */
export type Draw = {
  /** alvos que ainda não saíram neste ciclo */
  deck: string[];
  /** referências já mostradas (com o tamanho) neste ciclo */
  shown: string[];
  /** últimos alvos, do mais velho ao mais novo: passam para a partida seguinte */
  recent: string[];
  /** alvos do fim do ciclo anterior: só saem quando não sobra outro */
  late: string[];
  /** quantas vezes cada faixa de tamanho saiu na partida */
  bands: number[];
  lastRef: string | null;
};
/** Partida nova: baralho novo, que não abre com os últimos alvos da anterior (K5) */
export const newDraw = (prev?: Draw): Draw => ({ deck: [], shown: [], recent: prev?.recent ?? [], late: [], bands: [0, 0, 0, 0, 0], lastRef: null });
const RECENT = 5;

/** Só quem passa em `ok`; se sobrarem menos de `min`, a lista toda */
export function prefer<T>(list: T[], ok: (x: T) => boolean, min = 1): T[] {
  const kept = list.filter(ok);
  return kept.length >= min ? kept : list;
}
export const pick = <T>(list: readonly T[], rng: Rng): T => list[Math.floor(rng() * list.length)];

/**
 * Fatia das rodadas em que a referência tem quase o tamanho do alvo (até 1,5×). Nas outras ela difere mais, para o
 * palpite "igual à referência" não passar (07, item 4). 0,15 → 0,25 e sem a fatia "mais de 3×" (10-pares-mais-perto.md, P2 e P3); 0,25 → 0,4 (14, B2).
 */
const NEAR_SHARE = 0.4;

/**
 * Alvo da rodada (07, W1): ~70% anime; depois a faixa de tamanho que menos saiu na partida; depois o item. Não repete enquanto houver outro, e quem já foi referência só sai quando não há outro (K5).
 * Um mundo sem alvo disponível dá a vez ao outro. `fine`: preferência de quem chama (ter uma boa referência).
 */
export function pickTarget(draw: Draw, targets: readonly ScaleItem[], rng: Rng = Math.random, fine: (t: ScaleItem) => boolean = () => true): { target: ScaleItem; draw: Draw } | null {
  if (!targets.length) return null;
  let { deck, shown, late } = draw;
  if (!deck.length) {
    deck = targets.map((t) => t.id);
    shown = [];
    late = draw.recent.slice(-Math.min(RECENT, Math.floor(targets.length / 2)));
  }
  let pool = targets.filter((t) => deck.includes(t.id));
  pool = prefer(pool, (t) => !shown.includes(t.id));
  pool = prefer(pool, (t) => !late.includes(t.id));
  pool = prefer(pool, fine);
  const anime = rng() < ANIME_SHARE;
  pool = prefer(pool, (t) => isAnime(t) === anime);
  const least = Math.min(...pool.map((t) => draw.bands[bandOf(t.meters)]));
  const band = pick([...new Set(pool.map((t) => bandOf(t.meters)))].filter((b) => draw.bands[b] === least), rng);
  const target = pick(pool.filter((t) => bandOf(t.meters) === band), rng);
  return {
    target,
    draw: {
      ...draw,
      deck: deck.filter((d) => d !== target.id),
      shown,
      late,
      recent: [...draw.recent, target.id].slice(-RECENT),
      bands: draw.bands.map((n, b) => (b === band ? n + 1 : n)),
    },
  };
}

/**
 * Referência da rodada: do outro mundo, até `MAX_RATIO` (3×, spec 14) maior ou menor que o alvo, de qualquer medida (o ônibus também: K2). Cada
 * preferência só vale se sobrar alguém, nesta ordem: silhueta visível no celular (K6); não repetir a da rodada anterior (K4); a pessoa
 * em ~12% (K4); perto do alvo (chutar o tamanho dela não custa vida) em 40% (NEAR_SHARE, spec 14); e
 * quem ainda não apareceu na partida (`seen`).
 */
export function pickReference(
  target: ScaleItem,
  items: readonly ScaleItem[],
  rng: Rng = Math.random,
  lastRef: string | null = null,
  seen: (id: string) => boolean = () => false,
): ScaleItem | null {
  let pool = items.filter((r) => canPair(target, r));
  if (!pool.length) return null;
  pool = prefer(pool, (r) => phonePx(target, r) >= MIN_PHONE_PX);
  pool = prefer(pool, (r) => r.id !== lastRef);
  const person = pool.find((r) => r.id === DEFAULT_REF);
  if (person && rng() < PERSON_SHARE) return person;
  pool = prefer(pool, (r) => r.id !== DEFAULT_REF);
  const near = rng() < NEAR_SHARE;
  pool = prefer(pool, (r) => costsLife(r.meters, target.meters) !== near);
  const bigger = rng() < 0.5;
  pool = prefer(pool, (r) => r.meters > target.meters === bigger);
  pool = prefer(pool, (r) => !seen(r.id));
  return pick(pool, rng);
}

/** Rodada do Cravar: alvo e referência. null = nada para sortear */
export function drawRound(draw: Draw, items: readonly ScaleItem[], targets: readonly ScaleItem[], rng: Rng = Math.random) {
  // quem só tem referência minúscula no celular (K6), ou só a da rodada anterior (K4), fica para quando não há outro
  const fine = (t: ScaleItem) => items.some((r) => r.id !== draw.lastRef && canPair(t, r) && phonePx(t, r) >= MIN_PHONE_PX);
  const t = pickTarget(draw, targets, rng, fine);
  if (!t) return null;
  const { target } = t;
  const { deck, shown } = t.draw;
  const reference = pickReference(target, items, rng, draw.lastRef, (r) => shown.includes(r) || (targets.some((x) => x.id === r) && !deck.includes(r)));
  if (!reference) return null;
  return { target, reference, draw: { ...t.draw, shown: [...shown, reference.id], lastRef: reference.id } };
}

// --- Resultado e compartilhar (02, seção 4) -----------------------------------

/** Quadradinho da rodada, na cor da barra: 🟩 "Isso!", 🟨 "Quase", 🟥 custou vida */
export const tileOf = (r: RoundResult) => ({ hit: "🟩", near: "🟨", miss: "🟥" })[verdictOf(r)];
export const SHARE_TILES = 15;

/** Texto sem spoiler (A7; 07, Produto item 5): nem o nome do alvo nem o tamanho real */
export function shareText(rounds: RoundResult[], best: number, url: string, mode: Mode = "cravar"): string {
  const total = rounds.reduce((s, r) => s + r.points, 0);
  const tiles = rounds.slice(-SHARE_TILES).map(tileOf).join("");
  const streak = longestStreak(rounds);
  const played = `${rounds.length} ${rounds.length === 1 ? "rodada" : "rodadas"} · ${total} pts`;
  const line = {
    cravar: `Tamanho · Cravar · ${played}`,
    maior: `Qual é maior? · ${streak} ${streak === 1 ? "acerto seguido" : "acertos seguidos"}`,
    empilhar: `Empilhar · ${played}`,
  }[mode];
  return `${line} · recorde ${best}\n${tiles}\n${url}`;
}

/** Maior sequência de rodadas seguidas sem perder vida */
export function longestStreak(rounds: RoundResult[]): number {
  let cur = 0;
  let best = 0;
  for (const r of rounds) {
    cur = r.lostLife ? 0 : cur + 1;
    best = Math.max(best, cur);
  }
  return best;
}

/** Rodadas seguidas sem perder vida até agora */
export const streakOf = (rounds: RoundResult[]) => rounds.length - 1 - rounds.findLastIndex((r) => r.lostLife);
/** Recorde de sequência durante a partida (08, G10): `saved` = o guardado antes dela; `left` = quantas faltam para bater */
export function recordOf(saved: number, rounds: RoundResult[]) {
  const streak = streakOf(rounds);
  const best = Math.max(saved, longestStreak(rounds));
  return { best, left: best - streak + 1, beaten: streak > saved && streak === best };
}

// --- Recorde e estatísticas, em localStorage (como o Mais ou Menos) -------------

/** Um recorde por modo; o do Cravar fica na chave antiga */
const keyOf = (mode: Mode) => (mode === "cravar" ? "aknewme.scale" : `aknewme.scale.${mode}`);
export type ScaleSave = { best: number; games: number; totalPoints: number; bestGame: number };
const nat = (v: unknown) => (Number.isInteger(v) && (v as number) > 0 ? (v as number) : 0);

export function loadScale(mode: Mode = "cravar"): ScaleSave {
  try {
    const s = JSON.parse(localStorage.getItem(keyOf(mode)) ?? "{}");
    return { best: nat(s?.best), games: nat(s?.games), totalPoints: nat(s?.totalPoints), bestGame: nat(s?.bestGame) };
  } catch {
    return { best: 0, games: 0, totalPoints: 0, bestGame: 0 };
  }
}

/** Partida abandonada (troca de modo): só o recorde de sequência fica, se melhorou */
export function keepBest(rounds: RoundResult[], mode: Mode): void {
  const old = loadScale(mode);
  const best = longestStreak(rounds);
  if (best <= old.best) return;
  try {
    localStorage.setItem(keyOf(mode), JSON.stringify({ ...old, best }));
  } catch {}
}

/** Fim da partida: soma às estatísticas e guarda o recorde de sequência. Devolve o salvo e se bateu o recorde. */
export function finishGame(rounds: RoundResult[], mode: Mode = "cravar"): { save: ScaleSave; newBest: boolean } {
  const old = loadScale(mode);
  const streak = longestStreak(rounds);
  const total = rounds.reduce((s, r) => s + r.points, 0);
  const save = {
    best: Math.max(old.best, streak),
    games: old.games + 1,
    totalPoints: old.totalPoints + total,
    bestGame: Math.max(old.bestGame, total),
  };
  try {
    localStorage.setItem(keyOf(mode), JSON.stringify(save));
  } catch {}
  return { save, newBest: streak > old.best };
}

/** Quadradinhos de baixo (08, AA4): os últimos 10 resultados do modo, de qualquer partida, guardados no aparelho */
export const RECENT_TILES = 10;
/** A linha de baixo (AA4 e AB15): os últimos resultados e quantos já entraram (a chave de cada quadradinho) */
export type Recent = { list: readonly Verdict[]; total: number };
const VERDICTS: readonly Verdict[] = ["hit", "near", "miss"];
const recentKey = (mode: Mode) => `${keyOf(mode)}.recent`;
/** Os últimos resultados do modo, do mais antigo ao mais novo (até 10); sem histórico, lista vazia */
export function loadRecent(mode: Mode = "cravar"): Verdict[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(recentKey(mode)) ?? "[]");
    return Array.isArray(list) ? list.filter((v): v is Verdict => VERDICTS.includes(v)).slice(-RECENT_TILES) : [];
  } catch {
    return [];
  }
}
/** Guarda o resultado da rodada e devolve os últimos 10 */
export function addRecent(mode: Mode, r: RoundResult): Verdict[] {
  const list = [...loadRecent(mode), verdictOf(r)].slice(-RECENT_TILES);
  try {
    localStorage.setItem(recentKey(mode), JSON.stringify(list));
  } catch {}
  return list;
}
