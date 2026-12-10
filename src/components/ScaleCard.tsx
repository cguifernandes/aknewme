"use client";

import { SCALE_ITEMS } from "@/data/tamanho";
import { SCALE_PATH, sizeAt, type ScaleItem } from "@/lib/scale";
import { SCALE_TEXT } from "@/lib/scaleTexts";
import GameCard from "./GameCard";
import Silhouette from "./scale/Silhouette";

/** AC1: Luffy × Kaido, com os SVGs reais (personagens com dono: só no protótipo local, AC5) */
const PREVIEW = ["tam-011", "tam-012"] as const;
/** altura do maior na caixa branca de 144×128; o outro vem na escala real */
const TALL_PX = 88;

/** AC2: régua vertical em ink, do chão ao topo da figura, traço nas pontas e `marks` tracinhos no meio, virados para a figura */
function Ruler({ height, marks, side }: { height: number; marks: number; side: "left" | "right" }) {
  const w = 8;
  const x = side === "left" ? 4 : w - 4;
  const tick = side === "left" ? 4 : -4;
  return (
    <svg
      aria-hidden="true"
      width={w}
      height={height}
      viewBox={`0 0 ${w} ${height}`}
      className="block shrink-0 origin-bottom overflow-visible text-ink motion-safe:group-hover:animate-measure motion-safe:group-focus-visible:animate-measure"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
    >
      <path d={`M${x} 0.75V${height - 0.75}M0.75 0.75H${w - 0.75}M0.75 ${height - 0.75}H${w - 0.75}`} />
      {Array.from({ length: marks }, (_, k) => {
        const y = (height * (k + 1)) / (marks + 1);
        return <path key={k} d={`M${x} ${y}h${tick}`} />;
      })}
    </svg>
  );
}

/**
 * AC6: no hover/foco, junto com as réguas. Luffy: um pulinho (só a silhueta). Kaido: cresce a partir do chão, com a régua junto, que
 * termina no topo dele. `motion-safe`: com movimento reduzido nada se mexe; ao tirar o mouse, volta ao normal.
 */
const HOP = "motion-safe:group-hover:animate-hop-once motion-safe:group-focus-visible:animate-hop-once";
const GROW = "origin-bottom transition-transform duration-500 ease-spring motion-safe:group-hover:scale-108 motion-safe:group-focus-visible:scale-108";

/** Uma figura na escala comum, com a régua do lado de fora */
function Figure({ item, px, marks, side, className, motion }: {
  item: ScaleItem;
  px: number;
  marks: number;
  side: "left" | "right";
  className: string;
  motion: "hop" | "grow";
}) {
  const size = sizeAt(item, item.meters);
  const box = { width: size.w * px, height: size.h * px };
  const ruler = <Ruler height={box.height} marks={marks} side={side} />;
  return (
    <div className={`flex items-end gap-1 ${motion === "grow" ? GROW : ""}`}>
      {side === "left" && ruler}
      <div className={motion === "hop" ? HOP : ""}>
        <Silhouette item={item} {...box} className={className} />
      </div>
      {side === "right" && ruler}
    </div>
  );
}

/**
 * Card do modo Tamanho em "Mais jogos" (specs/tamanho/04-ux.md, seção 4, e 08, AC): Luffy (ink) × Kaido (grape, linhas internas
 * brancas) no mesmo chão lavanda, na escala real, cada um com a régua dele. No hover/foco do card, as réguas "medem" (crescem de baixo
 * para cima).
 */
export default function ScaleCard() {
  const [small, tall] = PREVIEW.map((id) => SCALE_ITEMS.find((i) => i.id === id));
  const px = tall ? TALL_PX / sizeAt(tall, tall.meters).h : 0;

  return (
    <GameCard
      href={SCALE_PATH}
      label={SCALE_TEXT.cardLabel}
      // sempre "Modo infinito": o recorde fica dentro do jogo (specs/visual/14-home-mais-jogos.md, H4)
      badge="Modo infinito"
      title="Tamanho"
      description={SCALE_TEXT.cardDescription}
      cta="Jogar"
      kana="大きさ"
      thumb={
        <div aria-hidden="true" className="flex items-end gap-4 border-b-2 border-lavender px-1">
          {small && <Figure item={small} px={px} marks={1} side="left" className="text-ink" motion="hop" />}
          {tall && <Figure item={tall} px={px} marks={4} side="right" className="text-grape" motion="grow" />}
        </div>
      }
    />
  );
}
