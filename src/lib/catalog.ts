// Catálogo de cada dia: dias que já começaram nunca mudam de anime (specs/catalogo/01-novos-animes.md, "Problema técnico").
// O sorteio embaralha a lista inteira, então qualquer anime novo mudaria todos os dias. Por isso cada trecho de dias sorteia
// de um catálogo congelado: antes de CATALOG_V2_FROM, o v1 (src/data/animes/catalogo-v1.ts); de CATALOG_V2_FROM até
// CATALOG_V3_FROM − 1, o v2 (catalogo-v2.ts). Só do último corte em diante entra o banco todo, com as regras de
// specs/catalogo/02-menos-repeticao.md (sem repetir por uma janela de dias e 2/3 no dia normal, em src/lib/game.ts).
import { ANIMES, type Anime, type Opening } from "@/data/animes";
import { CATALOGO_V1 } from "@/data/animes/catalogo-v1";
import { CATALOGO_V2 } from "@/data/animes/catalogo-v2";

/**
 * Primeiro desafio do catálogo v2: 207 (02/12/2026), o dia seguinte ao deploy em produção de 01/12 (dono). O deploy
 * tem de sair antes da meia-noite de Brasília de 01/12; se passar, o #207 já terá começado com o catálogo antigo e o
 * corte vai para o próximo dia. scripts/check-live.mjs compara os dias 1 até
 * CATALOG_V3_FROM − 1 com o código no ar (HEAD) e falha se algum mudar.
 */
export const CATALOG_V2_FROM = 207;
/**
 * Primeiro desafio sem repetição e com o banco inteiro (specs/catalogo/02-menos-repeticao.md). Tem que ser um dia que ainda
 * não começou quando a mudança for ao ar.
 * #215 = quinta, 10/12/2026: o dia seguinte à publicação de 09/12 (dono).
 */
export const CATALOG_V3_FROM = 215;

/** Lista de onde o dia sorteia, com a popularidade e as aberturas com áudio que valem para ela. */
export type Catalog = {
  /** Todos os animes, na ordem do sorteio (Emoji e Pistas). */
  animes: Anime[];
  /** Os que têm abertura com áudio (Opening). */
  opening: Anime[];
  /** Membros no MAL usados pelo nível do dia. */
  members: (a: Anime) => number;
  /** Aberturas que podem tocar no Opening. */
  openings: (a: Anime) => Opening[];
};
export type Catalogs = { v1: Catalog; v2: Catalog; v3: Catalog };
type Frozen = readonly (readonly [title: string, members: number, openings: readonly string[]])[];

const playable = (a: Anime) => a.openings.filter((o) => o.audioSrc);

function fullCatalog(all: Anime[]): Catalog {
  return { animes: all, opening: all.filter((a) => playable(a).length > 0), members: (a) => a.mal?.members ?? 0, openings: playable };
}

/** Um catálogo congelado com os objetos do banco atual: mesma ordem, popularidade e aberturas de quando foi congelado. */
function frozenCatalog(all: Anime[], list: Frozen, name: string): Catalog {
  const byTitle = new Map(all.map((a) => [a.title, a]));
  const frozen = new Map<Anime, { members: number; openings: Opening[] }>();
  const animes = list.map(([title, members, names]) => {
    const a = byTitle.get(title);
    // falha no build e no npm test, em vez de mudar os desafios antigos sem avisar
    if (!a) throw new Error(`${name}: "${title}" sumiu do banco. Renomeie também em ${name}.ts.`);
    const openings = names.map((n) => {
      const o = a.openings.find((o) => o.name === n && o.audioSrc);
      if (!o) throw new Error(`${name}: a abertura "${n}" de ${title} sumiu ou ficou sem áudio.`);
      return o;
    });
    frozen.set(a, { members, openings });
    return a;
  });
  return {
    animes,
    opening: animes.filter((a) => frozen.get(a)!.openings.length > 0),
    members: (a) => frozen.get(a)?.members ?? 0,
    openings: (a) => frozen.get(a)?.openings ?? [],
  };
}

/** Os catálogos a partir de um banco (o de verdade, ou um de teste em scripts/check-catalog.mjs). */
export function buildCatalogs(all: Anime[]): Catalogs {
  return { v1: frozenCatalog(all, CATALOGO_V1, "catalogo-v1"), v2: frozenCatalog(all, CATALOGO_V2, "catalogo-v2"), v3: fullCatalog(all) };
}

export const CATALOGS = buildCatalogs(ANIMES);

/** Catálogo de onde o desafio de um dia sorteia. */
export const catalogFor = (day: number, cats: Catalogs = CATALOGS): Catalog =>
  day < CATALOG_V2_FROM ? cats.v1 : day < CATALOG_V3_FROM ? cats.v2 : cats.v3;
