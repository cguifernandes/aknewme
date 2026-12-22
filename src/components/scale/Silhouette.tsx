"use client";

import { useEffect, useState } from "react";
import { SHAPE_BOX, shapeOf, type ScaleItem, type Shape } from "@/lib/scale";
import { loadVector, readyVector } from "@/lib/silhouette";
import { SMALL_PX } from "./boardKit";

// Silhuetas do modo Tamanho em vetor (specs/tamanho/08, "Estado do SVG"). Cada item usa o SVG dele (public/scale, copiado por
// `npm run silhouettes`); as formas abaixo, desenho próprio do projeto, são a reserva de quem não baixou e a prévia do card da
// home. Decorativas: nome e tamanho estão em texto.

function Paths({ shape }: { shape: Shape }) {
  switch (shape) {
    case "human":
      return (
        <>
          <circle cx="20" cy="9" r="8" />
          <path d="M9 21q11-4 22 0l4 32-5 1-3-20v62h-6V61h-2v35h-6V34l-3 20-5-1z" />
        </>
      );
    case "creature":
      return (
        <>
          <path d="M14 4l8 16h-6zM66 4l-8 16h6z" />
          <ellipse cx="40" cy="44" rx="30" ry="26" />
          <path d="M68 46q12-6 10-20l-4 2q0 10-8 13z" />
          <rect x="20" y="62" width="10" height="10" rx="3" />
          <rect x="50" y="62" width="10" height="10" rx="3" />
        </>
      );
    case "mecha":
      return (
        <>
          <path d="M28 0l-8 10h4l4-4 4 4h4z" />
          <rect x="21" y="8" width="14" height="12" rx="2" />
          <path d="M8 22h40l-2 12h-6v22H16V34h-6z" />
          <rect x="1" y="24" width="8" height="34" rx="3" />
          <rect x="47" y="24" width="8" height="34" rx="3" />
          <path d="M16 58h11v42H13l3-10zM29 58h11v32l3 10H29z" />
        </>
      );
    case "tower":
      return <path d="M22 0l2 14 4 2-1 22 5 4-2 26 8 6 4 26H2l4-26 8-6-2-26 5-4-1-22 4-2z" />;
    case "wide":
      return (
        <>
          <rect x="0" y="6" width="100" height="32" rx="10" />
          <circle cx="22" cy="40" r="6" />
          <circle cx="78" cy="40" r="6" />
        </>
      );
  }
}

/** Só a forma do projeto; sem `width`, a largura segue a proporção (a prévia do card da home) */
export function ShapeSvg({ shape, width, height, className = "" }: { shape: Shape; width?: number; height: number; className?: string }) {
  const [, , w, h] = SHAPE_BOX[shape];
  return (
    <svg
      aria-hidden="true"
      viewBox={SHAPE_BOX[shape].join(" ")}
      height={height}
      width={width ?? (height * w) / h}
      preserveAspectRatio="none"
      fill="currentColor"
      className={`block shrink-0 ${className}`}
    >
      <Paths shape={shape} />
    </svg>
  );
}

/** O vetor do item: null = baixando; "failed" = não deu, usa a forma de reserva */
function useVector(src: string | null) {
  const [, loaded] = useState(0);
  const [failed, setFailed] = useState(false);
  const ready = src ? readyVector(src) : undefined;
  useEffect(() => {
    if (!src || readyVector(src)) return;
    let on = true;
    loadVector(src).then((v) => {
      if (!on) return;
      if (v) loaded((n) => n + 1);
      else setFailed(true);
    });
    return () => {
      on = false;
    };
  }, [src]);
  return ready ?? (failed || !src ? "failed" : null);
}

/**
 * - solid: forma cheia na cor do texto, com as linhas internas vazadas
 * - plain: cheia, só o contorno externo (silhueta pequena, em que as linhas internas viram borrão)
 * - dashed: lavanda com contorno grape tracejado e as linhas internas fracas (o palpite e o "antes" do Qual é maior?)
 * - outline: só o contorno tracejado (contínuo abaixo de SMALL_PX), na cor do texto (por cima da silhueta real, na revelação)
 * - unit: cheia na cor do texto, `copies` vezes de baixo para cima (Empilhar), cada uma encostada na de baixo (I2; ver `Stack` em
 *   silhouette.ts); contorno grape por baixo da cor só a partir de 14 px de largura, e linhas internas a partir de 40 px de altura
 */
export type Look = "solid" | "plain" | "dashed" | "outline" | "unit";
/** linhas internas da peça só a partir de SMALL_PX de altura, como nas outras (specs/tamanho/13, M-C9; era 40) */
const UNIT_LINES = SMALL_PX;
const UNIT_STROKE = 14;
/** contorno do resultado (look "outline") */
const DASH = { strokeWidth: 2.5, strokeDasharray: "6 4", strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" } as const;
/** silhueta do palpite (look "dashed"): 2/3 da espessura, traço e espaço na mesma proporção (L1) */
const GUESS_DASH = { ...DASH, strokeWidth: 1.7, strokeDasharray: "4 2.7" } as const;
/** o palpite pequeno (abaixo de SMALL_PX): contorno contínuo e fino (specs/tamanho/13, M2.1) */
const GUESS_SOLID = { strokeWidth: 1.5, strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" } as const;
/** o contorno do palpite pequeno na revelação (look "outline" abaixo de SMALL_PX): contínuo, na espessura do tracejado */
const OUTLINE_SOLID = { ...GUESS_SOLID, strokeWidth: 2 } as const;

/** `width` e `height` = de uma silhueta (a proporção já vem certa de sizeAt, em src/lib/scale.ts) */
export default function Silhouette({ item, width, height, look = "solid", copies = 1, className = "" }: {
  item: ScaleItem;
  width: number;
  height: number;
  look?: Look;
  copies?: number;
  className?: string;
}) {
  const v = useVector(item.silhouette?.src ?? null);
  const box = { width, height: height * copies };
  if (!v) return <span aria-hidden="true" className="block" style={box} />;
  if (v === "failed") {
    if (look === "outline") return null;
    return (
      <span aria-hidden="true" className={`flex flex-col ${look === "dashed" ? "text-lavender" : className}`} style={box}>
        {Array.from({ length: copies }, (_, k) => (
          <ShapeSvg key={k} shape={shapeOf(item)} width={width} height={height} />
        ))}
      </span>
    );
  }
  // M2 e M8 (specs/tamanho/13): abaixo de 120 px, o traço tracejado come as partes finas e as linhas internas viram malha:
  // o palpite fica lavanda sólido com contorno fino contínuo, e a cheia vira só o contorno de fora
  const small = height < SMALL_PX;
  if (small && look === "solid") look = "plain";
  const [x, y, w, h] = v.box.split(" ").map(Number);
  const { top, bottom, flip, dx } = v.stack;
  const sy = h / (bottom - top);
  // k = 0 é a de cima; a de baixo fica sempre sem espelhar
  const place = (k: number) => {
    const odd = flip && (copies - 1 - k) % 2 === 1;
    const middle = copies > 1 ? dx / 2 : 0;
    return `translate(${odd ? 2 * x + w + dx - middle : -middle} ${y + h * k - top * sy}) scale(${odd ? -1 : 1} ${sy})`;
  };
  return (
    <svg aria-hidden="true" viewBox={`${x} ${y} ${w} ${h * copies}`} preserveAspectRatio="none" {...box} className={`block overflow-visible ${className}`}>
      {look === "solid" && <path d={`${v.o} ${v.i}`} fillRule="evenodd" fill="currentColor" />}
      {look === "plain" && <path d={v.o} fillRule="evenodd" fill="currentColor" />}
      {look === "dashed" && small && <path d={v.o} fillRule="evenodd" className="fill-lavender stroke-grape" {...GUESS_SOLID} />}
      {look === "dashed" && !small && (
        <>
          <path d={v.o} fillRule="evenodd" className="fill-lavender/60 stroke-grape" {...GUESS_DASH} />
          {v.i && <path d={v.i} fillRule="evenodd" className="fill-grape/30" />}
        </>
      )}
      {/* M-C9 (reteste da spec 13): abaixo de 120 px, o contorno do palpite na revelação também é contínuo, como durante o palpite */}
      {look === "outline" && <path d={v.o} fill="none" stroke="currentColor" {...(small ? OUTLINE_SOLID : DASH)} />}
      {look === "unit" &&
        Array.from({ length: copies }, (_, k) => (
          <path
            key={k}
            d={height >= UNIT_LINES ? `${v.o} ${v.i}` : v.o}
            fillRule="evenodd"
            transform={place(k)}
            fill="currentColor"
            className={width < UNIT_STROKE ? undefined : "stroke-grape"}
            // por baixo da cor: só a metade de fora aparece
            paintOrder="stroke"
            strokeWidth={Math.min(2, Math.max(0.75, width / 40))}
            vectorEffect="non-scaling-stroke"
          />
        ))}
    </svg>
  );
}
