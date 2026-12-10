// Um estilo só para os botões do cabeçalho (specs/cabecalho/02-sequencia.md, seções 4 e 5): mesma altura (40 px), forma
// de pílula, tipografia e animação de hover do projeto (sweep-*), no roxo base dos botões (grape, o mesmo do selo da sequência;
// specs/visual/01-roxos-e-mais-ou-menos.md). O "Entrar" deixou de
// ser botão do cabeçalho: é o primeiro item do Menu, com destaque (seção 5).

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grape";
const BASE = `flex h-10 shrink-0 items-center justify-center gap-2 rounded-full text-sm font-bold whitespace-nowrap active:translate-y-0.5 ${FOCUS}`;

/** Duelos: pílula escura com texto. */
export const HEADER_BTN = `${BASE} px-4 bg-grape text-white sweep-lime not-disabled:hover:text-ink not-disabled:focus-visible:text-ink`;
/**
 * Menu com conta (login-duelo/09-menu-perfil.md, 01/12): pílula branca de 44 px com borda lavanda, a foto à esquerda e o
 * ícone em ink à direita. Hover: a borda escurece para grape e o fundo vira track (sem sweep: a foto fica por cima).
 * Sem transition: ao carregar, o botão nasce sem conta e vira esta pílula; com transição, o roxo "desbotava" para o
 * branco em 200 ms (o QA viu piscar, 01/12).
 */
export const HEADER_ACCOUNT_BTN = `flex h-11 shrink-0 items-center gap-2.5 rounded-full border-2 border-lavender bg-paper pr-3 pl-1 text-ink hover:border-grape hover:bg-track active:translate-y-0.5 aria-expanded:border-grape ${FOCUS}`;
/** Menu: o mesmo botão escuro, só com o ícone (círculo de 40 px). */
export const HEADER_ICON_BTN = `${BASE} size-10 bg-grape text-white sweep-lime not-disabled:hover:text-ink not-disabled:focus-visible:text-ink`;
