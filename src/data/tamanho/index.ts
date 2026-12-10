// Dados do modo Tamanho (/scale). itens.json e silhuetas.json vêm de specs/tamanho/ pelo `npm run silhouettes`
// (scripts/copy-silhouettes.mjs): não edite aqui. A conversão e os filtros ficam em src/lib/scale.ts.
import { fromJson, playable, targetsOf, type RawItem, type SilhouetteFile } from "@/lib/scale";
import data from "./itens.json";
import files from "./silhuetas.json";

/** Tudo que pode aparecer: qualquer um serve de referência */
export const SCALE_ITEMS = playable(fromJson(data.itens as RawItem[], files as Record<string, SilhouetteFile>));
/** Alvos do jogo (anime e vida real, com ao menos uma referência do outro mundo até 10×) */
export const SCALE_TARGETS = targetsOf(SCALE_ITEMS);
