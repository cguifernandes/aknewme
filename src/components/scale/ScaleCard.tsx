"use client";

import { faArrowsLeftRight } from "@fortawesome/free-solid-svg-icons";
import { useId, type Ref } from "react";
import { Icon } from "@/components/icons";
import { formatSize, isWide, sizeAt, type ScaleItem } from "@/lib/scale";
import { lengthLabel, plainName, SCALE_TEXT, shortName, workOf } from "@/lib/scaleTexts";
import { GROW_MS, LOSER_FLOOR_PX, MIN_PX, useLogAnim, useNarrow, type RevealStep } from "./boardKit";
import { BAR_SHADOW } from "./ControlBar";
import Silhouette from "./Silhouette";

/** Listras lavanda da área da silhueta (o espaço da imagem no print do dono; specs/tamanho/09) */
export const STRIPES = "bg-[repeating-linear-gradient(135deg,color-mix(in_srgb,var(--color-lavender)_55%,transparent)_0_2px,transparent_2px_14px)]";
/** AA6 (prova do dono): o fundo da área da silhueta, branco; a borda lavanda de 2 px é a do card. Para voltar às listras: `= STRIPES` */
export const AREA_BG = "bg-paper";
/** AB17 (prova do dono): a sombra da barra do resultado nos dois cards, antes e depois da resposta. Para voltar: `= ""` */
export const CARD_SHADOW = BAR_SHADOW;

/**
 * Um card do Qual é maior? (specs/tamanho/09 e 08, AA2): o card inteiro é o botão que escolhe ("Escolher Snorlax"); a obra e, a partir
 * do passo 2, o tamanho são lidos como descrição. Antes da resposta, as duas silhuetas com a mesma altura (`before`, I9 e AA5);
 * depois, na escala comum (`to`). No passo 3: o certo com borda ink e faixa lime, o escolhido errado com borda danger, contorno danger e
 * o selo "Você escolheu". A silhueta no centro da área de cima (AA13); um filete lavanda separa o nome (AA12). No acerto, o card
 * escolhido fica todo lime (AA9). Na resposta só mudam as cores: borda de 2 px, tamanho e padding iguais (AA9 e AA19).
 */
export default function ScaleCard({ item, before, to, step, bigger, chosen, onChoose, buttonRef, areaRef }: {
  item: ScaleItem;
  /** px por metro antes da resposta */
  before: number;
  /** px por metro da escala comum, na resposta */
  to: number;
  step: RevealStep;
  bigger: boolean;
  chosen: boolean;
  onChoose: () => void;
  buttonRef: Ref<HTMLButtonElement>;
  /** a área da silhueta, medida por quem monta (as duas são iguais) */
  areaRef?: Ref<HTMLDivElement>;
}) {
  const id = useId();
  const size = sizeAt(item, item.meters);
  const narrow = useNarrow();
  // M3.2 (specs/tamanho/13): no celular, a perdedora escolhida (o erro) não fica menor que 72 px de altura
  const floor = narrow && chosen && !bigger ? LOSER_FLOOR_PX / size.h : 0;
  const px = useLogAnim(step >= 2 ? Math.max(to, MIN_PX / item.meters, floor) : before, step >= 2 ? GROW_MS : 0);
  const box = { width: size.w * px, height: size.h * px };
  const done = step >= 3;
  const right = done && bigger;
  const wrong = done && chosen && !bigger;
  const hit = right && chosen;
  // AA19: na resposta só a cor muda; a borda continua com 2 px (sem `ring`), e o tamanho e o padding ficam iguais.
  // AB12: a borda do escolhido fica clara, no tom do estado (lime-deep no acerto, blush-deep no erro); o outro card fica lavanda
  const edge = hit ? "border-lime-deep" : wrong ? "border-blush-deep" : step === 0 ? "border-lavender hover:border-grape" : "border-lavender";
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={`${SCALE_TEXT.choose} ${plainName(item.name)}`}
      aria-describedby={id}
      aria-disabled={step > 0}
      onClick={onChoose}
      className={`flex h-full min-h-0 w-full min-w-0 flex-1 transform-none touch-manipulation flex-col active:transform-none overflow-hidden rounded-2xl border-2 text-left ${CARD_SHADOW} transition-colors focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-grape aria-disabled:cursor-default ${hit ? "bg-lime" : "bg-paper"} ${edge}`}
    >
      <div ref={areaRef} aria-hidden="true" className={`relative min-h-0 w-full flex-1 rounded-t-[14px] transition-colors ${hit ? "" : AREA_BG}`}>
        <div className="absolute inset-0 flex items-center justify-center">
          {/* M3.1 (specs/tamanho/13): a perdedora escolhida fica cheia em danger, sem tracejado nem halo, em qualquer tamanho */}
          <Silhouette item={item} {...box} look={step < 2 ? "dashed" : "solid"} className={wrong ? "text-danger" : "text-grape"} />
        </div>
        {wrong && (
          <span className="absolute top-2 left-1/2 -translate-x-1/2 rounded-full bg-danger px-2.5 py-1 text-[11px] leading-none font-bold whitespace-nowrap text-white lg:text-sm lg:leading-none">
            {SCALE_TEXT.chosen}
          </span>
        )}
      </div>
      {/* AA12 e AA17: o filete lavanda em cima do nome e da origem; fundo lavanda claro (track) e o mesmo respiro em cima e embaixo.
          Na resposta: lime no card certo, blush (texto ink) no escolhido errado (AB11) */}
      <div className={`w-full rounded-b-[14px] border-t border-lavender px-2 py-2.5 transition-colors lg:px-4 lg:py-3.5 ${right ? "bg-lime" : wrong ? "bg-blush" : "bg-track"}`}>
        {/* M6 (specs/tamanho/13): no celular o nome e a obra quebram em até 2 linhas, sem "…" */}
        <span aria-hidden="true" className="line-clamp-2 font-display text-base leading-tight font-extrabold break-words text-ink lg:line-clamp-none lg:truncate lg:text-[29px] lg:leading-tight">
          <span className="lg:hidden">{plainName(shortName(item))}</span>
          <span className="max-lg:hidden">{item.name}</span>
        </span>
        {/* a descrição do botão: a obra (voltou no AB2) e, do passo 2 em diante, o tamanho */}
        <span id={id} className="block">
          <span className="line-clamp-2 text-[11px] leading-tight font-bold tracking-wide break-words text-muted uppercase lg:line-clamp-none lg:truncate lg:text-xs">{workOf(item)}</span>
          {/* a linha do tamanho fica reservada desde o começo: nada pula quando ele entra (passo 2) */}
          <span className="flex h-5 items-center gap-1 text-sm leading-none font-bold text-ink tabular-nums lg:h-6 lg:text-base">
            {/* CL1 (specs/tamanho/12): "↔ comprimento" desde a pergunta; "compr." no celular, onde o card é estreito */}
            {isWide(item) && (
              <span className="flex items-center gap-1 text-xs font-semibold lg:text-sm">
                <Icon icon={faArrowsLeftRight} className="text-[11px]" />
                <span className="lg:hidden">{SCALE_TEXT.lengthShort}</span>
                <span className="max-lg:hidden">{lengthLabel(item)}</span>
              </span>
            )}
            {step >= 2 && formatSize(item.meters)}
          </span>
        </span>
      </div>
    </button>
  );
}
