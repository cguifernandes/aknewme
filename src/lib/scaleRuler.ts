// A régua vertical do quadro (specs/tamanho/08, seção 4, e F3). Puro, para scripts/check-scale.mjs.

const STEPS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
/** Distância mínima entre as marcas, em px */
export const MARK_GAP = { desktop: 44, phone: 32 } as const;
/** Nunca menos que isto entre duas marcas, nem com a câmera andando: a linha do rótulo (11 px) com respiro (specs/tamanho/13, M1.2) */
export const MARK_MIN = 24;

/** O menor passo em que as marcas ficam a `gap` px ou mais */
export const stepFor = (px: number, gap: number) => STEPS.find((s) => s * px >= gap - 1e-9) ?? STEPS[STEPS.length - 1];
/** Com a câmera andando, o passo só troca quando ela para ou quando as marcas ficam juntas ou afastadas demais */
export const nextStep = (prev: number, px: number, gap: number, settled: boolean) =>
  !prev || settled || prev * px < Math.max(gap * 0.6, MARK_MIN) || prev * px > gap * 3 ? stepFor(px, gap) : prev;
/** As marcas, em metros: do 1º passo até a primeira acima de `tallest`, se ela couber em `height` px (F3) */
export function marksOf(step: number, tallest: number, px: number, height: number): number[] {
  const out: number[] = [];
  for (let n = 1; n <= 40; n++) {
    const m = Number((n * step).toFixed(2));
    if (m * px > height) break;
    out.push(m);
    if (m >= tallest - 1e-9) break;
  }
  return out;
}
