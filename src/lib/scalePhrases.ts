import { SHORT, SHORT_PLURAL } from "@/data/tamanho/articles";
import { cravarResult, formatGuess, formatSize, verdictOf, type Rng, type ScaleItem, type Verdict } from "./scale";
import { biggerOf, copiesOf, stackResult, type StackRound } from "./scaleModes";
import { pluralOf, RESULT_TEXT as T, withArticle } from "./scaleTexts";

// Textos do resultado dos 3 modos (specs/tamanho/08, "Textos do resultado" e T1 a T8): um apoio e uma frase por rodada, sem
// repetir os da rodada anterior. Aqui ficam as contas e a escolha; as palavras estão em RESULT_TEXT (scaleTexts.ts).
// - As diferenças saem dos números como aparecem na tela, para a conta de quem lê bater.
// - A proporção só aparece em palavra, e só na faixa certa (valor exato).
// - Os nomes entram sem o parêntese (I6); quem é medido no ombro leva "no ombro" ao lado do número.

/** `key`: o modelo, que não se repete na rodada seguinte */
export type Line = { key: string; text: string };
export type ResultText = { support: Line; phrase: Line };
export type ResultLines = { supports: Line[]; phrases: Line[] };
export const MAX_SUPPORT = 28;
export const MAX_PHRASE = 70;

const EPS = 1e-9;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** O número como está na tela: "1.000 m" → 1000 */
const shown = (text: string) => Number(text.replace(" m", "").replaceAll(".", "").replace(",", "."));
/** Diferença: em cm abaixo de 1 m ("8 cm"), com a precisão do palpite daí em diante ("4,5 m") */
export const diffText = (m: number) => (Math.round(m * 100) < 100 ? `${Math.round(m * 100)} cm` : formatGuess(m));
const fixed = (texts: readonly string[]): Line[] => texts.map((text) => ({ key: text, text }));

type Prep = Parameters<typeof withArticle>[0];
/** "a geladeira duplex de 415 L" ou, com `brief`, "a geladeira" */
function named(prep: Prep, i: ScaleItem, brief: boolean): string {
  const { article, name } = withArticle(prep, brief ? { ...i, name: SHORT[i.id] ?? i.name } : i);
  return `${article} ${name}`;
}
/** "3,2 m no ombro" */
const sized = (i: ScaleItem) => `${formatSize(i.meters)}${i.shoulder ? T.shoulder : ""}`;
/** Cada modelo com os nomes inteiros; se passar do limite, com os curtos; se ainda passar, a versão menor ou nada */
function fitting(make: (brief: boolean) => Record<string, string | null>): Line[] {
  const [long, short] = [make(false), make(true)];
  return Object.keys(long).flatMap((key) => {
    const text = [long[key], short[key]].find((t) => t && t.length <= MAX_PHRASE);
    return text ? [{ key, text }] : [];
  });
}

/** Palpite errado contra o real, em palavra; null = fora das faixas */
export function guessWord(guess: number, real: number): string | null {
  const r = Math.max(guess / real, real / guess) + EPS;
  const band = r < 1.8 ? -1 : r < 2 ? 0 : r < 2.2 ? 1 : r < 2.8 ? -1 : r < 3.2 ? 2 : -1;
  return band < 0 ? null : (guess > real ? T.guessAbove : T.guessBelow)[band];
}
/** Quantas vezes o maior é o menor, em palavra, pronto para "tem … {do menor}"; null = menos de 1,8× */
export function timesWord(ratio: number): string | null {
  const r = ratio + EPS;
  if (r < 1.8) return null;
  if (r < 2) return T.times.almost2;
  if (r < 2.2) return T.times.from2;
  if (r < 2.8) return T.times.over2;
  if (r < 3.2) return T.times.about3;
  const n = Math.floor(r);
  return r - n < 1e-6 ? T.times.exactly(n) : T.times.over(n);
}

export function cravarLines(target: ScaleItem, guess: number): ResultLines {
  const verdict = verdictOf(cravarResult(guess, target.meters));
  const [real, said] = [formatSize(target.meters), formatGuess(guess)];
  const d = Math.abs(shown(said) - shown(real));
  const exact = d < 0.005;
  const D = diffText(d);
  const word = verdict === "miss" ? guessWord(guess, target.meters) : null;
  return {
    supports: fixed(exact ? T.cravar.exact : T.cravar[verdict]),
    phrases: fitting((brief) => ({
      off: exact ? T.exactSize : T.off(D),
      said: T.said(cap(named("o", target, brief)), sized(target), said),
      side: verdict === "hit" ? null : guess > target.meters ? T.passed(D) : T.missing(D, shown(D.replace(" cm", "")) < 2),
      word: word && T.guessTimes(word),
    })),
  };
}

export function compareLines(pair: [ScaleItem, ScaleItem], hit: boolean): ResultLines {
  const big = biggerOf(pair);
  const small = big === pair[0] ? pair[1] : pair[0];
  const [R, r] = [formatSize(big.meters), formatSize(small.meters)];
  const word = timesWord(big.meters / small.meters);
  return {
    supports: fixed(T.compare[hit ? "hit" : "miss"]),
    phrases: fitting((brief) => {
      const B = cap(named("o", big, brief));
      return {
        bigger: T.bigger(B, diffText(shown(R) - shown(r)), named("o", small, brief)),
        sizes: T.sizes(B, sized(big), named("o", small, brief), sized(small)),
        times: word && T.hasTimes(B, word, named("de", small, brief)),
      };
    }),
  };
}

export function stackLines(round: StackRound, p: number): ResultLines {
  const { target, small } = round;
  const n = copiesOf(round);
  const verdict: Verdict = verdictOf(stackResult(p, n));
  const d = Math.abs(p - n);
  const side = { key: "side", text: p < n ? T.stackShort(d) : T.stackOver(d) };
  const supports: Line[] = {
    hit: fixed(T.stackHit),
    near: [side, { key: "diff", text: T.stackDiff(d) }],
    miss: [...fixed(T.stackMiss), side, { key: "far", text: T.stackFar(n) }],
  }[verdict];
  return {
    supports,
    phrases: fitting((brief) => {
      const A = (brief && SHORT_PLURAL[small.id]) || pluralOf(small);
      const one = named("um", target, brief);
      const whole = T.stackMakes(n, A, one, p);
      return {
        takes: T.stackTakes(n, A, one),
        // não coube: sai a oração do palpite, a resposta fica
        makes: brief && whole.length > MAX_PHRASE ? T.stackMakes(n, A, one, null) : whole,
        were: verdict === "hit" ? null : verdict === "near" ? T.stackNear(n, A) : T.stackPile(p > n, n, A),
      };
    }),
  };
}

/** Um apoio e uma frase, diferentes dos da rodada anterior */
export function pickText({ supports, phrases }: ResultLines, last: ResultText | null, rng: Rng = Math.random): ResultText {
  const one = (list: Line[], old?: Line) => {
    const pool = list.filter((l) => l.key !== old?.key);
    return pool[Math.floor(rng() * pool.length)] ?? list[0];
  };
  return { support: one(supports, last?.support), phrase: one(phrases, last?.phrase) };
}
