import { CATEGORY_LABEL, COMMON, FEMININE, KIND, PLURAL, SHORT, SHORT_PLURAL } from "@/data/tamanho/articles";
import { formatSize, isAnime, isWide, verdictOf, type recordOf, type RoundResult, type ScaleItem } from "./scale";
import type { Mode, Round } from "./scaleModes";

// Textos do modo Tamanho (/scale), num lugar só para o Produto trocar as palavras (specs/tamanho/04-ux.md e 06).
// Todos são [suposição] até o dono testar o protótipo (04, decisão 6).

export const SCALE_TEXT = {
  /** o que o número mede, ao lado dele */
  measure: { height: "altura", length: "comprimento", longest: "tamanho na Pokédex" },
  /** a palavra junto da setinha ↔ no celular, onde "comprimento" não cabe na pílula (specs/tamanho/12, CL5) */
  lengthShort: "compr.",
  /** embaixo da silhueta desenhada maior que a escala, para não sumir no celular (specs/tamanho/13, M1.3 e P3) */
  notToScale: "Não à escala",
  guessLabel: "Seu palpite",
  less: "Diminuir palpite 10%",
  more: "Aumentar palpite 10%",
  confirm: "Confirmar",
  hintSr: "Use as setas, ou mais e menos, para mudar o tamanho em 10%; com Shift, 10 vezes. Depois vá até o botão Confirmar.",
  guessTag: "Seu palpite",
  // barra do resultado (08, N6 e seção 3)
  verdict: { hit: "Isso!", near: "Quase", miss: "Errou" },
  sources: "Fontes",
  boardLabel: (ref: string, target: string, guess: string) => `Referência: ${ref}. Alvo: ${target}. Seu palpite: ${guess}.`,
  projectRef: "Referência do projeto",
  next: "Próxima",
  seeEnd: "Ver resultado",
  streak: "Sequência",
  pointsLabel: "Pontos",
  livesLabel: "Vidas",
  lives: (n: number) => `${n} ${n === 1 ? "vida" : "vidas"}`,
  // modos (07, T1 a T4)
  modeLabel: "Modo de jogo",
  modeSr: (name: string) => `Modo ${name}. `,
  origin: { anime: "anime", real: "vida real" },
  isBigger: "é maior",
  /** o card inteiro do Qual é maior? é o botão (08, AA2): "Escolher Snorlax" */
  choose: "Escolher",
  /** o círculo entre os cards (09) */
  or: "OU",
  chosen: "Você escolheu",
  yourPick: "Sua escolha",
  // ficha e faixa do Qual é maior? (08, G10 e H1 a H4)
  realLife: "Vida real",
  streakRecord: "Recorde",
  beaten: "Recorde!",
  /** a linha embaixo do quadro (W4): "Rodadas: acerto, quase, erro." */
  /** os quadradinhos de baixo (AA4): os últimos 10 do modo */
  srRounds: (words: string[]) => `Últimas rodadas: ${words.join(", ")}.`,
  noRounds: "Nenhuma rodada ainda.",
  roundWord: { hit: "acerto", near: "quase", miss: "erro" },
  /** sem recorde ainda, só o número: "Recorde de sequência: 0." (L5) */
  srRecord: (best: number, state: string) =>
    state ? `Recorde de sequência: ${best}, ${state.charAt(0).toLowerCase()}${state.slice(1)}.` : `Recorde de sequência: ${best}.`,
  missLife: "−1 vida",
  /** o selo da última vida (Z7) */
  gameLost: "Perdeu",
  copiesLabel: "Quantas unidades empilhadas",
  /** rótulo em cima do número, no controle do Empilhar: genérico, sem o nome do item (P6) */
  stackLabel: "Quantos empilhados?",
  copiesLess: "Uma a menos",
  copiesMore: "Uma a mais",
  copiesHint: "Use as setas para mudar de 1 em 1, ou Shift com as setas para mudar de 5 em 5. Depois vá até o botão Confirmar.",
  // leitor de tela (04, seção 6)
  srRound: (ref: string, target: string) => `Referência: ${ref}. Alvo: ${target}. Escolha o tamanho do alvo.`,
  srGuess: (m: string) => `Palpite: ${m}.`,
  // fim
  endTitle: "Fim de partida",
  pointsWord: "pontos",
  rounds: (n: number) => `${n} ${n === 1 ? "rodada" : "rodadas"}`,
  bestStreakGame: "Melhor sequência",
  record: "Recorde",
  newRecord: "Novo recorde!",
  playAgain: "Jogar de novo",
  share: "Compartilhar",
  copied: "Copiado!",
  // erro (04, seção 5)
  error: "Não deu para sortear uma rodada agora. Tente de novo.",
  retry: "Tentar de novo",
  home: "Voltar ao início",
  // card da home (04, seção 4; descrição: specs/visual/14-home-mais-jogos.md, H5)
  cardLabel: "Jogar Tamanho, modo infinito",
  cardDescription: "Qual é mais alto? Compare os tamanhos e bata seu recorde.",
} as const;

/** Confiança da fonte com a primeira letra maiúscula, para o selo ("Wiki de fã") */
export const confidenceLabel = (c: string) => {
  const short = c.split(/[(,]/)[0].trim();
  return short.charAt(0).toUpperCase() + short.slice(1);
};

/** O texto do link em "Fontes": o site, com o rótulo antes quando o item tem ("Fiat Mobi · car.blog.br", 03-dados.md, 09/12) */
export function sourceText(i: Pick<ScaleItem, "source" | "sourceLabel">): string {
  const site = i.source ? new URL(i.source).hostname.replace(/^www\./, "") : "";
  return i.sourceLabel ? `${i.sourceLabel} · ${site}` : site;
}

/** Os apoios não repetem a palavra do veredito (I8). Apoios (até 28 letras) e frases (até 70) do resultado (08, G11 e T1 a T8); as contas e a escolha estão em scalePhrases.ts. Os nomes já vêm com artigo */
export const RESULT_TEXT = {
  shoulder: " no ombro",
  // Cravar
  cravar: {
    // o apoio embaixo do veredito começa com maiúscula, como todo texto visível do modo (L6)
    exact: ["Na mosca", "Acertou em cheio"],
    hit: ["Quase igual ao real", "Praticamente o mesmo", "Bem perto do real"],
    near: ["Perto, mas não cravou", "Foi por pouco", "Um pouco longe"],
    miss: ["Longe do tamanho real", "Bem longe do real", "Ficou bem distante"],
  },
  exactSize: "Você acertou o tamanho exato.",
  off: (diff: string) => `Você ficou a ${diff} do tamanho real.`,
  said: (target: string, real: string, guess: string) => `${target} tem ${real}. Você disse ${guess}.`,
  passed: (diff: string) => `Você passou ${diff} do tamanho real.`,
  missing: (diff: string, one: boolean) => `${one ? "Faltou" : "Faltaram"} ${diff} para o tamanho real.`,
  guessTimes: (word: string) => `Você chutou ${word} do real.`,
  /** de 1,8 a 2 vezes; de 2 a 2,2; de 2,8 a 3,2 */
  guessAbove: ["quase o dobro", "pelo menos o dobro", "cerca de 3 vezes o tamanho"],
  guessBelow: ["pouco mais da metade", "no máximo a metade", "cerca de um terço"],
  // Qual é maior?
  compare: { hit: ["Olho bom!", "Boa escolha", "Na mosca"], miss: ["Dessa vez não deu", "Essa engana", "Era o outro lado"] },
  bigger: (big: string, diff: string, small: string) => `${big} é ${diff} maior que ${small}.`,
  sizes: (big: string, bigSize: string, small: string, smallSize: string) => `${big} tem ${bigSize}; ${small}, ${smallSize}.`,
  hasTimes: (big: string, word: string, ofSmall: string) => `${big} tem ${word} ${ofSmall}.`,
  times: {
    almost2: "quase o dobro do tamanho",
    from2: "pelo menos o dobro do tamanho",
    over2: "mais que o dobro do tamanho",
    about3: "cerca de 3 vezes o tamanho",
    exactly: (n: number) => `${n} vezes o tamanho`,
    over: (n: number) => `mais de ${n} vezes o tamanho`,
  },
  // Empilhar
  stackHit: ["Número certo", "Acertou em cheio", "Conta certa"],
  stackMiss: ["Longe da conta"],
  stackShort: (d: number) => `${d === 1 ? "Faltou" : "Faltaram"} ${d}`,
  stackOver: (d: number) => `${d === 1 ? "Sobrou" : "Sobraram"} ${d}`,
  stackDiff: (d: number) => `${d} de diferença`,
  stackFar: (n: number) => `Longe de ${n}`,
  stackTakes: (n: number, smalls: string, target: string) => `São ${n} ${smalls} para dar ${target}.`,
  stackMakes: (n: number, smalls: string, target: string, p: number | null) => `${n} ${smalls} dão ${target}.${p === null ? "" : ` Você empilhou ${p}.`}`,
  stackNear: (n: number, smalls: string) => `Por pouco: eram ${n} ${smalls}.`,
  stackPile: (over: boolean, n: number, smalls: string) => `Sua pilha ${over ? "passou do topo" : "ficou baixa"}. Eram ${n} ${smalls}.`,
};

export const MODE_NAME: Record<Mode, string> = { cravar: "Cravar", maior: "Qual é maior?", empilhar: "Empilhar" };
/** O título grande da rodada, fixo por modo (14, E1); as abas continuam com MODE_NAME (E3) */
export const MODE_TITLE: Record<Mode, string> = { cravar: "Crave o tamanho", maior: "Qual dos dois é maior?", empilhar: "Empilhe até o topo" };

/** O que o número mede, na tela: "altura", "altura no ombro" (07, V2), "comprimento máximo" (V3), "altura sem pedestal" */
export const measureLabel = (i: ScaleItem) => `${SCALE_TEXT.measure[i.measure]}${i.shoulder ? " no ombro" : i.noBase ? " sem pedestal" : i.maximum ? (i.measure === "height" ? " máxima" : " máximo") : ""}`;
/**
 * A palavra junto da setinha ↔ (specs/tamanho/12, CL1 e CL3): "" para o item em pé; o `measureLabel` para o de comprimento
 * ("comprimento máximo"); "comprimento" também para o "maior lado" deitado, porque a medida corre na horizontal do desenho.
 */
export const lengthLabel = (i: ScaleItem) =>
  !isWide(i) ? "" : i.measure === "length" ? measureLabel(i) : `${SCALE_TEXT.measure.length}${i.maximum ? " máximo" : ""}`;
/**
 * O número da marca da régua no celular (specs/tamanho/13, M1.1 e P1): até 4 caracteres, sem o " m"; abaixo de 1000 m como no
 * computador, sem separador de milhar; daí para cima, em milhares com "k" ("10k", "1,5k")
 */
export const rulerShort = (m: number) =>
  m >= 1000 ? `${(m / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}k` : formatSize(m).replace(" m", "").replace(/\./g, "");
/** "Pessoa de 1,70 m" → "Pessoa": no Cravar, o tamanho da referência só aparece na revelação (08, G2) */
export const withoutSize = (name: string) => name.replace(/ de [\d.,]+\s*(m|polegadas)\b/, "");
/** "Girafa (máximo)" → "Girafa" (08, I6): o parêntese só fica na pílula */
export const plainName = (name: string) => name.replace(/ \([^)]*\)/g, "");
/** O número da pílula na revelação: como estava no nome antigo, se tiver (I7); desde a spec 14 (A), o tamanho formatado */
export const pillSize = (i: ScaleItem) => / de ([\d.,]+\s*m)\b/.exec(i.name)?.[1] ?? formatSize(i.meters);
/** O nome da pílula: com `value` ("?" ou o número), sem o tamanho (G2 e I7) */
export const pillName = (i: ScaleItem, value: string, short = false) => {
  const name = short ? shortName(i) : i.name;
  return value ? withoutSize(name) : name;
};
/** O recorde embaixo do quadro (08, I5 e W4): o número é sempre o recorde atual; sem "faltam N para bater" (W3) */
export const recordText = ({ best, beaten }: ReturnType<typeof recordOf>) => ({
  best: String(best),
  state: beaten ? SCALE_TEXT.beaten : "",
});
/** O tipo do item, numa palavra ("Bicho", "Criatura"): a ficha do Qual é maior? (W2) */
export const kindOf = (i: ScaleItem) => factsOf(i).split(" · ")[0];
/**
 * Selo do meio do quadro (08, P2 e P3): "+50 pontos", "+1 ponto" ou "−1 vida"; null = sem selo (acerto sem ponto). `over`: foi a
 * última vida, e o selo diz "Perdeu" (Z7); só `true` vale (o índice de um `.map` não liga)
 */
export const sealOf = (r: Pick<RoundResult, "points" | "lostLife">, over = false) =>
  r.lostLife ? (over === true ? SCALE_TEXT.gameLost : SCALE_TEXT.missLife) : r.points > 0 ? `+${r.points} ${r.points === 1 ? "ponto" : "pontos"}` : null;
/**
 * O que o leitor de tela ouve com o resultado, uma frase só e o veredito uma vez (C9): "Isso! +50 pontos.", "Errou. −1 vida." Na
 * última vida, só "Perdeu." (Z7)
 */
export const resultSaid = (r: RoundResult, over = false) =>
  (over === true && r.lostLife ? [SCALE_TEXT.gameLost] : [SCALE_TEXT.verdict[verdictOf(r)], sealOf(r)])
    .filter((t): t is string => !!t)
    .map((t) => (/[.!?]$/.test(t) ? t : `${t}.`))
    .join(" ");
/** Nome curto com a inicial maiúscula, para as pílulas e os botões no celular: "Geladeira", "Eva 01" */
export const shortName = (i: Pick<ScaleItem, "id" | "name">) => {
  const name = SHORT[i.id] ?? i.name;
  return name.charAt(0) === "i" ? name : name.charAt(0).toUpperCase() + name.slice(1);
};
/** "Pikachus", "geladeiras" (só quem pode ser empilhado tem plural) */
export const pluralOf = (i: Pick<ScaleItem, "id" | "name">) => PLURAL[i.id] ?? i.name;
/** "23 Pikachus", "1 Pikachu" */
export const copiesText = (n: number, i: Pick<ScaleItem, "id" | "name">) => `${n} ${n === 1 ? withArticle("o", i).name : pluralOf(i)}`;
/** "Quantos Pikachus", "Quantas geladeiras" */
export const howMany = (i: Named) => (withArticle("o", i).article === "a" ? "Quantas" : "Quantos");

/** A obra, ou "Vida real" (08, H1) */
export const workOf = (i: ScaleItem) => i.series ?? SCALE_TEXT.realLife;
/** "Criatura · altura" (08, H2) */
export const factsOf = (i: ScaleItem) => {
  const kind = KIND[i.id] ?? CATEGORY_LABEL[i.category] ?? i.category.charAt(0).toUpperCase() + i.category.slice(1);
  const facts = [kind, measureLabel(i)].filter(Boolean).join(" · ");
  // sem o tipo, a medida abre a linha: com maiúscula (L6)
  return facts.charAt(0).toUpperCase() + facts.slice(1);
};
/** "anime" ou "vida real" */
export const originOf = (i: ScaleItem) => (isAnime(i) ? SCALE_TEXT.origin.anime : SCALE_TEXT.origin.real);
/** A medida e o eixo dela no desenho, para o leitor de tela: "tamanho na Pokédex, na horizontal" */
export const measureSpoken = (i: ScaleItem) => (isWide(i) ? `${lengthLabel(i)}, na horizontal` : `${measureLabel(i)}, na vertical`);

type Named = Pick<ScaleItem, "id" | "name" | "article">;
const ARTICLES = { o: ["o", "a"], para: ["para o", "para a"], a: ["ao", "à"], de: ["do", "da"], em: ["no", "na"], um: ["um", "uma"] } as const;
/** O nome do item numa frase, com a preposição e o artigo certos (P5), sem o parêntese (I6): "para a" + "Torre Eiffel", "ao" + "Lucario" */
export function withArticle(prep: keyof typeof ARTICLES, i: Named) {
  const name = plainName(i.name);
  return {
    article: ARTICLES[prep][(i.article ? i.article === "a" : FEMININE.has(i.id)) ? 1 : 0],
    name: COMMON.has(i.id) ? name.charAt(0).toLowerCase() + name.slice(1) : name,
  };
}
/** "empilhados", "empilhadas"; com 1, "empilhado", "empilhada" */
export const stackedWord = (i: Named, n = 2) => `empilhad${withArticle("o", i).article}${n === 1 ? "" : "s"}`;

/**
 * A pergunta da rodada com os nomes (08, N2), para o leitor de tela (roundSaid, 14, E4); o título na tela é o MODE_TITLE (14, E1).
 * `short`: com os nomes curtos. O Qual é maior? fica curto (S2 cancelado no W5)
 */
export function questionOf(r: Round, short = false): [string, string, string] {
  if (r.mode === "maior") return ["Qual dos dois é ", "maior", "?"];
  const nameOf = (i: Named) => (short && SHORT[i.id] && plainName(SHORT[i.id])) || withArticle("o", i).name;
  if (r.mode === "empilhar") {
    const { small, target } = r;
    return [`${howMany(small)} `, (short && SHORT_PLURAL[small.id]) || pluralOf(small), ` ${stackedWord(small)} dão ${withArticle("um", target).article} ${nameOf(target)}?`];
  }
  return [`Qual é o tamanho ${withArticle("de", r.target).article} `, nameOf(r.target), "?"];
}
