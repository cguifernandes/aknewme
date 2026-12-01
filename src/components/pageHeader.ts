// Cabeçalho de página fora da home (specs/visual/09-padrao-de-titulos.md): selo, título e texto de apoio com o mesmo
// tamanho em todas as páginas. A home e o BADGE (badge.ts) não usam isto.

/** Selo da página (14 px, pílula); a cor fica por quem usa (bg-lime text-ink, bg-track text-ink…) */
export const PAGE_BADGE = "inline-flex w-fit items-center rounded-full px-3 py-1 text-sm font-bold";
/** Tamanho e fonte do título, sem cor nem margem */
const TITLE_BASE = "font-display text-[28px] leading-[1.1] font-extrabold tracking-tight text-balance sm:text-4xl md:text-5xl";
/** Só o texto do título (sem margem), para quem já controla o próprio espaçamento: 28 px no celular, 36 em sm, 48 em md */
export const PAGE_TITLE_TEXT = `${TITLE_BASE} text-ink`;
/** O mesmo título sobre fundo roxo (ex.: o cartão do convite em /duel): branco */
export const PAGE_TITLE_LIGHT = `${TITLE_BASE} text-white`;
/** Título com a margem padrão (depois do selo) */
export const PAGE_TITLE = `${PAGE_TITLE_TEXT} mt-3 sm:mt-4`;
/** Só o texto de apoio (sem margem) */
export const PAGE_LEAD_TEXT = "text-base leading-snug text-muted sm:text-lg sm:leading-relaxed";
/** Texto de apoio com a margem padrão (depois do título) */
export const PAGE_LEAD = `${PAGE_LEAD_TEXT} mt-2 sm:mt-3`;
/** Título de seção dentro da página */
export const PAGE_SECTION = "font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl";
