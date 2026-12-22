import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";
import { Icon } from "./icons";
import { CardKana } from "./Watermark";

/**
 * Card da seção "Mais jogos" da Home, no mesmo modelo dos 3 cards diários (ModeCard; specs/tamanho/13, M13): prévia branca em cima
 * (`thumb`, centrada, mínimo de 176 px), linha de destaque em lime (`badge`), título, descrição e o "botão" branco na largura toda.
 * Atrás, em marca d'água, o nome do jogo em japonês (`kana`). O card inteiro é o link.
 */
export default function GameCard({
  href,
  label,
  badge,
  title,
  description,
  cta,
  kana,
  thumb,
}: {
  href: string;
  label: string;
  badge: React.ReactNode;
  title: string;
  description?: string;
  cta: string;
  kana: string;
  thumb: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="group flex flex-col overflow-hidden rounded-[28px] bg-grape p-4 pb-5 shadow-pop transition duration-300 ease-out hover:-translate-y-2 hover:shadow-pop-lg active:translate-y-0 active:duration-75 focus-visible:-translate-y-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-grape"
    >
      <div className="relative flex min-h-44 items-center justify-center overflow-hidden rounded-2xl bg-white p-4 shadow-pop">{thumb}</div>
      <div className="relative isolate flex flex-1 flex-col">
        <CardKana text={kana} />
        <p className="mt-[clamp(0.75rem,2vh,1.25rem)] flex min-h-4 items-center gap-1.5 px-2 text-[11px] font-bold tracking-wider text-lime uppercase">{badge}</p>
        <h3 className="mt-1 px-2 font-display text-3xl font-extrabold tracking-tight text-white">{title}</h3>
        {description && <p className="mt-2 flex-1 px-2 text-[15px] leading-relaxed text-lavender short:mt-1 short:leading-snug">{description}</p>}
      </div>
      {/* "botão" visual — o clique é do card inteiro; igual ao dos cards diários */}
      <span className="relative mt-[clamp(0.75rem,2.5vh,1.5rem)] flex items-center justify-center overflow-hidden rounded-full bg-white py-3.5 font-bold text-ink transition duration-300 ease-out short:py-3 group-active:translate-y-0.5 group-active:duration-75">
        <span
          aria-hidden="true"
          className="absolute inset-0 -translate-x-full rounded-full bg-lime transition-transform duration-500 ease-out group-hover:translate-x-0 group-focus-visible:translate-x-0"
        />
        <span className="relative">{cta}</span>
        <span
          aria-hidden="true"
          className="relative flex w-0 justify-center overflow-hidden opacity-0 transition-[width,margin,opacity] duration-300 ease-out group-hover:ml-2 group-hover:w-4 group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:w-4 group-focus-visible:opacity-100"
        >
          <Icon icon={faArrowRight} className="text-[13px]" />
        </span>
      </span>
    </Link>
  );
}
