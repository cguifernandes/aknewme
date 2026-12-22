import ScaleGame from "@/components/scale/ScaleGame";
import { modeOf } from "@/lib/scaleModes";

type Query = Record<string, string | string[] | undefined>;

/**
 * O modo e o ?video=1 são lidos no servidor: o seletor e o esqueleto já saem certos (specs/tamanho/07, QA). O modo vem de
 * `?mode=` (AD1); link antigo com `?modo=` ainda abre o modo certo (AD3), e o ScaleGame reescreve a URL ao montar.
 */
export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const { mode, modo, video } = await searchParams;
  const q = typeof mode === "string" ? mode : typeof modo === "string" ? modo : null;
  return <ScaleGame initialMode={modeOf(q)} video={video === "1"} />;
}
