"use client";

import { faLink } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import type { ScaleItem } from "@/lib/scale";
import { confidenceLabel, SCALE_TEXT, sourceText } from "@/lib/scaleTexts";

/** "Fontes" embaixo do quadro, depois da resposta (specs/tamanho/08, F7 e P5): a lista abre num balão para cima; Esc ou um clique fora fecha */
export default function Sources({ items }: { items: ScaleItem[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      btn.current?.focus({ preventScroll: true });
    };
    addEventListener("pointerdown", out);
    addEventListener("keydown", esc);
    return () => {
      removeEventListener("pointerdown", out);
      removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={box} className="relative shrink-0">
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 text-[13px] font-bold text-ink underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-grape"
      >
        <Icon icon={faLink} className="text-xs" /> {SCALE_TEXT.sources}
      </button>
      <ul
        id={id}
        className={`absolute right-0 bottom-full z-30 mb-2 w-max max-w-72 gap-2 rounded-2xl border-2 border-track bg-paper p-3 text-xs text-ink shadow-pop lg:max-w-96 ${open ? "grid animate-pop" : "hidden"}`}
      >
        {items.map((i) => (
          <li key={i.id} className="min-w-0">
            <p className="font-bold">
              {i.name} <span className="font-semibold text-muted">· {confidenceLabel(i.confidence)}</span>
            </p>
            {i.source ? (
              <a
                href={i.source}
                target="_blank"
                rel="noreferrer"
                className="inline-block max-w-full truncate rounded-sm py-1 text-grape underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-grape"
              >
                {sourceText(i)}
              </a>
            ) : (
              <p className="text-muted">{SCALE_TEXT.projectRef}</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
