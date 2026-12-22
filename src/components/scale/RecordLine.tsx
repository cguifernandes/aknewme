import RecentTiles from "@/components/RecentTiles";
import type { Recent } from "@/lib/scale";

/**
 * Linha embaixo do quadro, à esquerda (specs/tamanho/08, AB15): as "Últimas jogadas" do Mais ou Menos, o mesmo componente, com os
 * últimos 10 resultados do modo guardados no aparelho (AA4) e o da rodada entrando com o resultado (AA11). O "quase" conta como ✓
 * (o Mais ou Menos não tem "quase"). Sem jogadas, a linha fica vazia. O recorde saiu daqui e foi para o placar de cima (AB16).
 * No celular, as últimas 6, para a linha caber ao lado de "Fontes".
 */
export default function RecordLine({ recent }: { recent: Recent }) {
  return (
    <div className="flex h-full min-w-0 items-center gap-2 overflow-hidden max-md:gap-1.5 land:gap-1.5">
      <RecentTiles results={recent.list.map((v) => v !== "miss")} first={recent.total - recent.list.length} phoneMax={6} />
    </div>
  );
}
