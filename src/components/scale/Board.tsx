import { useEffect, useState, type ReactNode, type Ref } from "react";
import { createPortal } from "react-dom";
import type { Recent, RoundResult, ScaleItem } from "@/lib/scale";
import { SCALE_TEXT } from "@/lib/scaleTexts";
import { SIDE_PANEL_ID, useLand } from "./boardKit";
import RecordLine from "./RecordLine";
import ResultMessage from "./ResultMessage";
import Sources from "./Sources";

/** O tamanho do quadro: ocupa o que sobra da tela, até 574 px. O carregando (Z1) reserva o mesmo espaço */
const FRAME_SIZE = "max-h-[574px] min-h-[21rem] flex-1 land:min-h-0";
export const LOADING_BOX = `flex items-center justify-center ${FRAME_SIZE}`;
/** A caixa do quadro. Com a faixa da régua, o desenho começa depois dela */
export const frameOf = (strip: boolean) =>
  `relative isolate flex ${FRAME_SIZE} flex-col overflow-clip rounded-3xl border-2 border-track bg-graph text-ink ${strip ? "pl-9 lg:pl-[83px]" : ""}`;
/** A faixa grape da régua (G6), nos 3 modos (o Cravar voltou a ter: S3) */
export const STRIP = "absolute inset-y-0 left-0 -z-10 w-9 bg-grape lg:w-[83px]";
/** Altura da barra, igual no palpite e no resultado: o chão não se mexe. No celular ela passa por cima da faixa */
export const barBoxOf = (strip: boolean) =>
  `relative z-20 mr-2 mb-2 flex h-31 shrink-0 items-center lg:mr-6 lg:mb-[13px] lg:h-[78px] ${strip ? "-ml-7 lg:ml-6" : "ml-2 lg:ml-6"}`;
export const PILLS_BOX = "relative h-11 shrink-0 lg:h-14";
/** A linha embaixo do quadro (P5, W4 e AB15): "Últimas jogadas" à esquerda, "Fontes" à direita; 44 px com 8 px de folga, a mesma no esqueleto, antes e depois da resposta */
export const SOURCES_BOX = "mt-2 flex h-11 shrink-0 items-center justify-between gap-3 land:mt-1";
/**
 * Distância dos botões do Qual é maior? à borda de baixo do quadro (W1: 44 px no celular, 48 no computador, no meio da barra): a
 * ficha de cima fica a esta mesma distância do topo (W2). Celular: 8 + (124 − 44) / 2; computador: 13 + (78 − 48) / 2
 */
export const BAR_GAP = { phone: 48, desktop: 28 } as const;

/**
 * O quadro dos 3 modos (specs/tamanho/08, N4): faixa da régua, grade, chão, pílulas e a barra embaixo. `children`: a régua e
 * as silhuetas, absolutas na área acima do chão. Depois da resposta, `sources` traz "Fontes" para a linha de baixo do quadro e
 * `result` (no passo 3), o selo do meio (P2, P3 e P5).
 */
export default function Board({
  plotRef,
  label,
  slide,
  strip = true,
  floor = true,
  recent,
  children,
  pills,
  bar,
  sources,
  result,
  over = false,
}: {
  plotRef: Ref<HTMLDivElement>;
  /** o que o leitor de tela ouve no lugar do desenho */
  label: string;
  /** a rodada entra deslizando (da 2ª em diante) */
  slide: boolean;
  /** a faixa da régua; o mesmo valor vai em usePlot */
  strip?: boolean;
  /** a linha do chão embaixo da área (o Qual é maior?, em cards, fica sem: specs/tamanho/09) */
  floor?: boolean;
  /** os últimos 10 resultados do modo (AA4 e AB15), na linha embaixo do quadro; o recorde foi para o placar (AB16) */
  recent: Recent;
  children: ReactNode;
  /** sem pílulas (o Qual é maior?, 09), a caixa delas não existe */
  pills?: ReactNode;
  bar: ReactNode;
  /** de quem são as fontes, depois da resposta; null = a linha fica vazia (a fonte entregaria o tamanho) */
  sources: ScaleItem[] | null;
  /** o resultado, a partir do passo 3: o selo do meio */
  result: RoundResult | null;
  /** foi a última vida: o selo diz "Perdeu" (Z7) */
  over?: boolean;
}) {
  // M4 (specs/tamanho/13): no celular deitado, a barra (palpite ou resultado) vai para a coluna da direita do ScaleGame
  const land = useLand();
  // K3 (QA 22/12): a rodada nova já nasce com a barra no painel. Se nascesse no quadro e mudasse depois, o foco dado ao controle
  // (grabFocus) ficava no nó antigo, que sai da tela, e caía no body. Na hidratação, `land` é false: igual ao servidor
  const [side, setSide] = useState<HTMLElement | null>(() => (land && typeof document !== "undefined" ? document.getElementById(SIDE_PANEL_ID) : null));
  useEffect(() => setSide(land ? document.getElementById(SIDE_PANEL_ID) : null), [land]);
  const line = (
    <div className={SOURCES_BOX}>
      <RecordLine recent={recent} />
      {sources && <Sources items={sources} />}
    </div>
  );
  return (
    <>
      <div className={frameOf(strip)}>
        {strip && <div aria-hidden="true" className={STRIP} />}
        <p className="sr-only">{label}</p>
        <div
          ref={plotRef}
          className={`relative min-h-0 flex-1 ${floor ? "border-b-2 border-ink" : ""}`}
        >
          {children}
          {result && <ResultMessage result={result} over={over} />}
        </div>
        {pills !== undefined && (
          <div aria-hidden="true" className={`${PILLS_BOX} ${slide ? "animate-slide-in" : ""}`}>
            {pills}
          </div>
        )}
        {!side && <div className={barBoxOf(strip)}>{bar}</div>}
      </div>
      {/* M-C13: no deitado, a linha de baixo vai junto com a barra para a coluna da direita e o quadro fica com a altura toda */}
      {side
        ? createPortal(
            <>
              <div className="flex h-31 items-center">{bar}</div>
              {line}
            </>,
            side,
          )
        : line}
    </>
  );
}

/** Um elemento da área, centrado em `x` e a `bottom` px do chão. `avoid`: o selo do resultado não encosta nele (Q2) */
export const At = ({
  x,
  bottom = 0,
  className = "",
  avoid = false,
  children,
}: {
  x: number;
  bottom?: number;
  className?: string;
  avoid?: boolean;
  children: ReactNode;
}) => (
  <div
    data-seal-avoid={avoid || undefined}
    className={`absolute -translate-x-1/2 ${className}`}
    style={{ left: x, bottom }}
  >
    {children}
  </div>
);

/** Etiqueta ink sobre a silhueta ("Seu palpite 0,85 m", "× 6", com maiúscula: L2), sempre dentro da área de altura `height` */
export const Tag = ({
  x,
  bottom,
  height,
  wrong = false,
  children,
}: {
  x: number;
  bottom: number;
  height: number;
  wrong?: boolean;
  children: ReactNode;
}) => (
  <At
    avoid
    x={x}
    bottom={Math.min(bottom, height - 32)}
    className={`z-10 rounded-full px-2.5 py-1.5 text-xs leading-none font-bold whitespace-nowrap tabular-nums lg:px-3 lg:text-sm lg:leading-none ${wrong ? "bg-blush text-ink" : "bg-ink text-white"}`}
  >
    {children}
  </At>
);

/** Cota do item medido na horizontal (F2): a linha com as duas pontas, logo acima dele */
export const WidthMark = ({
  x,
  bottom,
  width,
}: {
  x: number;
  bottom: number;
  width: number;
}) => (
  <At x={x} bottom={bottom + 4}>
    <div
      aria-hidden="true"
      style={{ width }}
      className="relative flex h-2 items-center border-x-2 border-ink"
    >
      <div className="h-0.5 w-full bg-ink" />
      {/* CL2 (specs/tamanho/12): a palavra no meio, logo acima da linha, sem cobrir o desenho */}
      <span className="absolute bottom-full left-1/2 mb-0.5 -translate-x-1/2 text-xs leading-none font-bold whitespace-nowrap text-ink lg:text-xs lg:leading-none">
        {SCALE_TEXT.measure.length}
      </span>
    </div>
  </At>
);
