// As silhuetas em vetor do modo Tamanho (specs/tamanho/08, "Estado do SVG"). O arquivo é tratado como dado: daqui só saem o
// viewBox e o atributo d dos caminhos "o" (contorno) e "i" (linhas internas), conferidos. Nada dele vira HTML.

export type Vector = { box: string; o: string; i: string; stack: Stack };
/**
 * Como uma peça apoia na de baixo (08, I2), nas unidades do desenho: `top` e `bottom` = a caixa real do contorno. Quando o ponto mais
 * baixo não fica sobre o ponto mais alto da peça de baixo, as peças ímpares vão espelhadas (`flip`) e `dx` para o lado.
 */
export type Stack = { top: number; bottom: number; flip: boolean; dx: number };

const BOX = /\sviewBox="(-?[\d.]+(?: -?[\d.]+){3})"/;
const PATH_O = /<path id="o"[^>]*\sd="([MLCZ\d\s.,-]*)"/;
const PATH_I = /<path id="i"[^>]*\sd="([MLCZ\d\s.,-]*)"/;

/** Pontos do contorno (M, L e C absolutos); a curva em 8 pedaços */
function pointsOf(d: string): [number, number][] {
  const out: [number, number][] = [];
  let [x, y] = [0, 0];
  for (const [, cmd, nums] of d.matchAll(/([MLC])([^MLCZ]*)/g)) {
    const n = (nums.match(/-?[\d.]+/g) ?? []).map(Number);
    const size = cmd === "C" ? 6 : 2;
    for (let k = 0; k + size <= n.length; k += size) {
      const q = n.slice(k, k + size);
      if (size === 6)
        for (let s = 1; s < 8; s++) {
          const [u, v] = [s / 8, 1 - s / 8];
          const at = (a: number, b: number) => v ** 3 * a + 3 * v * v * u * q[b] + 3 * v * u * u * q[b + 2] + u ** 3 * q[b + 4];
          out.push([at(x, 0), at(y, 1)]);
        }
      [x, y] = q.slice(-2);
      out.push([x, y]);
    }
  }
  return out;
}

/** Quanto do alto e do pé da peça conta como apoio */
const TOUCH = 0.01;
export function stackOf(box: string, d: string): Stack {
  const [left, , w] = box.split(" ").map(Number);
  const points = pointsOf(d);
  const ys = points.map((p) => p[1]);
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const edge = (bottom - top) * TOUCH;
  // a partir do meio da peça
  const xs = (keep: (y: number) => boolean) => points.filter((p) => keep(p[1])).map((p) => p[0] - left - w / 2);
  const heads = xs((y) => y <= top + edge);
  const feet = xs((y) => y >= bottom - edge);
  const span = (a: number[]) => [Math.min(...a), Math.max(...a)];
  const [[h0, h1], [f0, f1]] = [span(heads), span(feet)];
  // o alto da de baixo fica entre os apoios da de cima: em pé, sem mexer em nada
  if (h0 <= f1 && f0 <= h1) return { top, bottom, flip: false, dx: 0 };
  // espelhada, a peça apoia em dx − pé; com dx = alto + pé, encosta na de baixo, e a seguinte volta ao lugar
  let dx = Infinity;
  for (const h of heads) for (const f of feet) if (Math.abs(h + f) < Math.abs(dx)) dx = h + f;
  return { top, bottom, flip: true, dx };
}

export function parseSilhouette(svg: string): Vector | null {
  const box = BOX.exec(svg)?.[1];
  const o = PATH_O.exec(svg)?.[1];
  return box && o ? { box, o, i: PATH_I.exec(svg)?.[1] ?? "", stack: stackOf(box, o) } : null;
}

const done = new Map<string, Vector>();
const pending = new Map<string, Promise<Vector | null>>();

/** A silhueta já baixada, na hora; undefined = ainda não */
export const readyVector = (src: string) => done.get(src);
/** Baixa uma vez por visita; null = não deu (a próxima chamada tenta de novo) */
export function loadVector(src: string): Promise<Vector | null> {
  const ready = done.get(src);
  if (ready) return Promise.resolve(ready);
  let p = pending.get(src);
  if (!p) {
    p = fetch(src)
      .then((r) => (r.ok ? r.text() : ""))
      .then(parseSilhouette)
      .catch(() => null)
      .then((v) => {
        pending.delete(src);
        if (v) done.set(src, v);
        return v;
      });
    pending.set(src, p);
  }
  return p;
}
