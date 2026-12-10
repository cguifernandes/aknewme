import ScaleGame from "@/components/scale/ScaleGame";
import { modeOf } from "@/lib/scaleModes";

type Query = Record<string, string | string[] | undefined>;

/** O modo e o ?video=1 são lidos no servidor: o seletor e o esqueleto já saem certos (specs/tamanho/07, QA) */
export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const { modo, video } = await searchParams;
  return <ScaleGame initialMode={modeOf(typeof modo === "string" ? modo : null)} video={video === "1"} />;
}
