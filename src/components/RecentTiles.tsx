import { faCheck, faXmark } from "@fortawesome/free-solid-svg-icons";
import { Icon } from "@/components/icons";
import { TILE_BG } from "@/components/scale/ScaleEnd";

export const RECENT_LABEL = "Últimas jogadas";

/**
 * "Últimas jogadas" (Mais ou Menos e, desde specs/tamanho/08 AB15, a linha de baixo do Tamanho): o rótulo e um quadradinho por
 * jogada, ✓ no acerto e ✕ no erro, nas cores de `TILE_BG` (lime e blush, as das barras do resultado: AB7 e AB10). Sem jogadas, não
 * mostra nada (quem monta decide se a linha some). `first`: o número da 1ª jogada da lista, para o quadradinho novo entrar com o
 * "pop" mesmo quando a lista já está cheia. `phoneMax`: no celular, só as últimas N (as mais antigas somem, a linha não quebra).
 */
export default function RecentTiles({ results, first = 0, phoneMax }: { results: readonly boolean[]; first?: number; phoneMax?: number }) {
  if (!results.length) return null;
  return (
    <>
      {/* no celular deitado (o Tamanho, com phoneMax), a linha fica na coluna de 280 px ao lado de "Fontes": o rótulo vira só para leitor de tela */}
      <span className={`mr-1 text-sm font-bold whitespace-nowrap text-ink max-md:text-xs ${phoneMax !== undefined ? "land:sr-only" : ""}`}>{RECENT_LABEL}</span>
      {results.map((ok, i) => (
        <span
          key={first + i}
          role="img"
          aria-label={ok ? "Acertou" : "Errou"}
          className={`flex size-6 shrink-0 animate-pop items-center justify-center rounded-md text-xs land:size-5 land:text-[10px] text-ink max-md:size-5 max-md:text-[10px] ${TILE_BG[ok ? "🟩" : "🟥"]} ${
            phoneMax !== undefined && i < results.length - phoneMax ? "max-sm:hidden land:hidden" : ""
          }`}
        >
          <Icon icon={ok ? faCheck : faXmark} />
        </span>
      ))}
    </>
  );
}
