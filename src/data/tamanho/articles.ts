// Como o nome de cada item entra numa frase ("para a Torre Eiffel", "do ônibus urbano"). Fica fora do itens.json
// porque o `npm run silhouettes` copia aquele arquivo por cima. Item novo feminino: acrescente o id aqui.

/** Nomes femininos sem o campo `artigo` no itens.json; com o campo, vale ele. O resto leva "o" */
export const FEMININE: ReadonlySet<string> = new Set([
  "tam-006", // Titã Fêmea
  "tam-028", // Evangelion Unidade 01
  "tam-029", // VF-1 Valkyrie
  "tam-046", // Torre Eiffel
  "tam-047", // Tokyo Tower
  "tam-048", // Tokyo Skytree
  "tam-051", // Shanghai Tower
  "tam-059", // Pessoa
  "tam-060", // Estátua do Gundam
  "tam-157", // Mt. Lady
]);

/** Nomes comuns: no meio da frase, com a inicial minúscula */
export const COMMON: ReadonlySet<string> = new Set([
  ...["tam-058", "tam-059", "tam-060"],
  ...["tam-102", "tam-104", "tam-106", "tam-107", "tam-109", "tam-110", "tam-111", "tam-112"],
  // 14, A1 (QA 22/12): o Cessna 172 é nome próprio e saiu daqui; o tiranossauro (era "T. rex Sue") entrou, como os outros bichos
  ...["tam-117", "tam-118", "tam-119", "tam-120", "tam-121", "tam-128", "tam-152"],
  ...["tam-135", "tam-136", "tam-137", "tam-139"],
  // vida real, 07/12 (noite): gato, avestruz e ônibus de dois andares
  ...["tam-150", "tam-151", "tam-153"],
  // 09/12: "Carro popular" (era Fiat Mobi; o modelo fica na fonte, 03-dados.md)
  "tam-115",
]);

/**
 * Quem pode ser empilhado no modo Empilhar, com o plural: itens reconhecíveis, sem medida no ombro. Os titãs, mechas e
 * personagens já estão aqui e passam a valer quando ganham silhueta. Item com id novo: acrescente o plural; como alvo, ele
 * entra sozinho.
 */
export const PLURAL: Readonly<Record<string, string>> = {
  "tam-001": "Titãs Colossais",
  "tam-002": "Titãs Bestiais",
  "tam-003": "Titãs Blindados",
  "tam-004": "Titãs de Ataque",
  "tam-005": "Titãs Martelo de Guerra",
  "tam-006": "Titãs Fêmeas",
  "tam-007": "Titãs Mandíbula",
  "tam-008": "Titãs Carroça",
  "tam-009": "Levis",
  "tam-010": "Saitamas",
  "tam-011": "Luffys",
  "tam-012": "Kaidos",
  "tam-013": "Barbas Brancas",
  "tam-014": "Gojos",
  "tam-015": "Gamabuntas",
  "tam-016": "Kuramas",
  "tam-017": "Vegetas",
  "tam-018": "Gundams RX-78-2",
  "tam-019": "Zakus II",
  "tam-020": "Unicorn Gundams",
  "tam-021": "Gundams Barbatos",
  "tam-022": "Gundams Exia",
  "tam-023": "Wing Gundams Zero",
  "tam-024": "Deathscythes",
  "tam-025": "Gundams Epyon",
  "tam-026": "Mazingers Z",
  "tam-027": "Lancelots",
  "tam-028": "Evangelions Unidade 01",
  "tam-029": "Valkyries",
  "tam-031": "Wailords",
  "tam-032": "Onix",
  "tam-033": "Rayquazas",
  "tam-034": "Gyarados",
  "tam-035": "Kyogres",
  "tam-036": "Groudons",
  "tam-037": "Lapras",
  "tam-038": "Dragonites",
  "tam-039": "Snorlax",
  "tam-040": "Mewtwos",
  "tam-041": "Charizards",
  "tam-042": "Machamps",
  "tam-043": "Gengars",
  "tam-044": "Lucarios",
  "tam-045": "Pikachus",
  "tam-053": "Cristos Redentores",
  "tam-058": "ônibus urbanos",
  "tam-059": "pessoas",
  "tam-102": "bolas de futebol",
  "tam-104": "garrafas de vinho",
  "tam-106": "geladeiras",
  "tam-107": "violões",
  "tam-109": "pinguins",
  "tam-111": "pianos",
  "tam-112": "caixas d'água",
  "tam-115": "carros",
  "tam-116": "Kombis",
  "tam-117": "caminhões",
  "tam-121": "girafas",
  // Z9 (07/12): o Fusca e o tubarão são comprimento, e o pastor-alemão é no ombro: não empilham
  "tam-130": "Squirtles",
  "tam-131": "Totoros",
  "tam-132": "Dragonairs",
  "tam-133": "Steelix",
  "tam-134": "Milotics",
  "tam-136": "rodas de bicicleta",
  "tam-137": "traves de futebol",
  "tam-140": "Torres de Pisa",
  "tam-141": "Obeliscos do Ibirapuera",
  "tam-143": "Ryuks",
  "tam-145": "Kaijus No. 9",
  "tam-146": "Kaijus No. 10",
  "tam-150": "gatos",
  "tam-151": "avestruzes",
  "tam-153": "ônibus de dois andares",
  // personagens de 09/12 (specs/tamanho/11, D2)
  "tam-155": "Gons",
  "tam-156": "All Mights",
  "tam-157": "Mt. Ladies",
  "tam-158": "Gyomeis",
};

/** Nomes curtos, como no meio da frase: no celular, nas pílulas e nos botões, e na pergunta que não coube em 2 linhas (specs/tamanho/08). Só os mais curtos que o nome (14, A1: depois dos nomes novos, quem ficou igual saiu daqui) */
export const SHORT: Readonly<Record<string, string>> = {
  "tam-009": "Levi",
  "tam-011": "Luffy",
  "tam-014": "Gojo",
  "tam-018": "RX-78-2",
  "tam-020": "Unicorn",
  "tam-021": "Barbatos",
  "tam-022": "Exia",
  "tam-028": "Eva 01",
  "tam-052": "Empire State",
  "tam-058": "ônibus",
  "tam-109": "pinguim",
  "tam-118": "elefante",
  "tam-120": "jubarte",
  "tam-136": "roda",
  "tam-141": "Obelisco",
  "tam-153": "ônibus de 2 andares",
  "tam-155": "Gon",
  "tam-158": "Gyomei",
};
export const SHORT_PLURAL: Readonly<Record<string, string>> = {
  "tam-018": "RX-78-2",
  "tam-020": "Unicorns",
  "tam-021": "Barbatos",
  "tam-022": "Exias",
  "tam-028": "Evas 01",
  "tam-136": "rodas",
  "tam-141": "Obeliscos",
  "tam-145": "Kaijus No. 9",
  "tam-146": "Kaijus No. 10",
  "tam-153": "ônibus",
};

/** Tipo do item na ficha do Qual é maior? (08, H2). Os que não estão aqui usam a `categoria` com a inicial maiúscula; "" = não aparece */
export const CATEGORY_LABEL: Readonly<Record<string, string>> = { bichos: "Bicho", veículos: "Veículo", casa: "Objeto de casa", referência: "", lugar: "" };
/** No itens.json estes são "objeto", que ficaria estranho ao lado de um monumento */
export const KIND: Readonly<Record<string, string>> = {
  "tam-046": "Torre",
  "tam-047": "Torre",
  "tam-048": "Torre",
  "tam-055": "Torre",
  "tam-053": "Monumento",
  "tam-140": "Torre",
  "tam-154": "Farol",
};

/*
 * O que o nome dizia antes da spec 14 (seção A, nomes sem detalhes) e o jogo ainda usa. Fica por id porque o nome agora é só o
 * nome: "Cavalo" (era "(no ombro)"), "Girafa" (era "(máximo)"), "Pessoa" (era "de 1,70 m").
 */
/** Medidos no ombro: a linha da medida diz "no ombro" */
export const SHOULDER: ReadonlySet<string> = new Set(["tam-110", "tam-114", "tam-118", "tam-135"]);
/** Tamanho máximo da espécie: "comprimento máximo" */
export const MAXIMUM: ReadonlySet<string> = new Set(["tam-120", "tam-121", "tam-128", "tam-139"]);
/** Referências de tamanho conhecido (pessoa, ônibus urbano, roda de bicicleta): só referência, nunca alvo */
/** Medida sem o pedestal (14, C1 revisto: tam-123 ficou só "Estátua da Liberdade"; a de 93 m, tam-054, saiu) */
export const NO_BASE: ReadonlySet<string> = new Set(["tam-123"]);
export const SIZED_REFERENCE: ReadonlySet<string> = new Set(["tam-058", "tam-059", "tam-136"]);
