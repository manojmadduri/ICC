// Card specifications dataset and utilities
// Parses a TSV list of Card_Model, RM_Prccsd, card_class into a normalized structure

export type CardSpec = {
  model: string;
  rm: string;
  clazz: string;
};

// Raw data pasted from the provided list (tab-separated: Card_Model\tRM_Prccsd\tcard_class)
const raw = `Card_Model\tRM_Prccsd\tcard_class
LC 300 A V4\tSynthetic Medium\tC3
LC 361\tSynthetic Medium\tC3
RIETER C4\tSynthetic Medium\tC2
RIETER C 50\tSynthetic Medium\tC2
Z Not IWS\tZ Not IWS\tZ Not IWS
LC 300 A V3\tCotton Medium\tC2
LC 300 A V3\tSynthetic Medium\tC2
LC 361\tCotton Medium\tC3
LC 636\tCotton Medium\tC3
LR C1/3\tSynthetic Medium\tC1
TRUETZSCHLER TC 15 Magno\tCotton Medium\tC4
TRUTZSCHLER DK 800\tSynthetic Medium\tC2
LC 333\tCotton Medium\tC3
LC 363\tCotton Medium\tC3
TRUTZSCHLER TC 07\tCotton Coarse\tC3
RIETER C 60\tCotton Medium\tC4
RIETER C51\tCotton Medium\tC2
TRUTZSCHLER TC 05\tCotton Medium\tC3
LC 333\tSynthetic Medium\tC3
LC 333\tSynthetic Fine\tC3
TRUTZSCHLER TC 05\tSynthetic Medium\tC3
LC 300 A V3\tSynthetic Fine\tC2
LC 361\tSynthetic Fine\tC3
TRUTZSCHLER DK 780\tSynthetic Fine\tC2
TRUTZSCHLER TC 11\tCotton Medium\tC3
TRUTZSCHLER TC-10\tCotton Medium\tC3
RIETER C 70\tCotton Medium\tC4
TRUTZSCHLER DK 780\tCotton Medium\tC2
TRUTZSCHLER DK 800\tCotton Medium\tC2
TRUTZSCHLER DK 803\tCotton Medium\tC2
TRUTZSCHLER TC 03\tCotton Medium\tC3
LC 300 A V4\tSynthetic Coarse\tC3
LC 361\tSynthetic Coarse\tC3
TRUTZSCHLER DK 780\tSynthetic Medium\tC2
TRUTZSCHLER DK 903\tCotton Medium\tC2
RIETER C 1/3\tSynthetic Medium\tC1
TRUTZSCHLER DK 780\tCotton Coarse\tC2
TRUTZSCHLER TC 05\tCotton Coarse\tC3
TRUTZSCHLER TC 05\tCotton Fine\tC3
LC 333\tCotton Coarse\tC3
LC 300 A\tCotton Medium\tC2
TRUETZSCHLER TC 15 Magno\tCotton Medium\tC3
TRUTZSCHLER TC-10\tCotton Fine\tC3
TRUETZSCHLER TC 15 Magno\tCotton Coarse\tC4
TRUTZSCHLER TC-10\tCotton Coarse\tC3
TRUTZSCHLER DK 800\tCotton Coarse\tC2
LMW LC 636\tCotton Coarse\tC2
TRUETZSCHLER TC 15 Magno\tBlend Medium\tC4
TRUTZSCHLER TC-10\tBlend Coarse\tC3
LC 300 A V4\tCotton Medium\tC3
RIETER C 1/3\tCotton Medium\tC1
TRUTZSCHLER DK 740\tCotton Coarse\tC2
TRUTZSCHLER TC 11\tCotton Coarse\tC3
TRUTZSCHLER DK 740\tSynthetic Medium\tC2
TRUTZSCHLER TC 05\tSynthetic Fine\tC3
TRUTZSCHLER TC 03\tCotton Coarse\tC3
LR C1/3\tCotton Medium\tC1
CROSROL MK 5\tCotton Coarse\tC2
RIETER C 1/3\tCotton Coarse\tC1
TRUTZSCHLER DK 760\tBlend Coarse\tC1
TRUTZSCHLER DK 760\tBlend Medium\tC2
TRUTZSCHLER DK 803\tBlend Medium\tC2
TRUTZSCHLER TC 07\tCotton Medium\tC3
LC 300\tCotton Medium\tC2
TRUTZSCHLER DK 740\tCotton Medium\tC2
TRUTZSCHLER DK 760\tCotton Medium\tC2
TRUTZSCHLER TC 11\tSynthetic Medium\tC3
LC 300 A V3\tBlend Medium\tC2
LR C1/3\tBlend Medium\tC1
TRUTZSCHLER DK 740\tBlend Medium\tC2
TRUTZSCHLER DK 780\tBlend Medium\tC2
LC 300 A V3\tCotton Fine\tC2
LC100\tCotton Medium\tC1
Z Not IWS\tSynthetic Coarse\tZ Not IWS
LR C1/2\tCotton Fine\tC1
LR C1/3\tCotton Fine\tC1
LC 361\tCotton Fine\tC3
CROSROL MK 5\tSynthetic Medium\tC2
LC 300 A\tSynthetic Medium\tC2
LC 300 A V4\tSynthetic Medium\tC2
LC 300 A\tCotton Fine\tC2
LC 361\tBlend Medium\tC3
TRUTZSCHLER DK 740\tBlend Fine\tC2
TRUTZSCHLER DK 780\tBlend Fine\tC2
LC 300 A V3\tBlend Fine\tC2
LR C1/3\tBlend Fine\tC1
TRUTZSCHLER DK 740\tCotton Fine\tC2
TRUTZSCHLER DK 780\tCotton Fine\tC2
TRUTZSCHLER TC 03\tBlend Medium\tC3
TRUTZSCHLER TC 05\tBlend Medium\tC3
TRUTZSCHLER TC 07\tBlend Medium\tC3
TRUTZSCHLER TC 03\tCotton Fine\tC3
LC 300 A V4\tBlend Medium\tC3
TRUTZSCHLER TC 11\tBlend Medium\tC3
TRUTZSCHLER DK 760\tCotton Fine\tC2
TRUTZSCHLER TC 11\tCotton Fine\tC3
PLATTS\tBlend Medium\tC0
MEWADA\tCotton Coarse\tC1
CHINESE\tCotton Medium\tC1
TRUTZSCHLER DK 740\tSynthetic Fine\tC2
TRUTZSCHLER DK 760\tSynthetic Fine\tC2
RIETER C51\tBlend Medium\tC2
TRUETZSCHLER TC 15 Magno\tSynthetic Medium\tC4
TRUTZSCHLER TC 08\tCotton Coarse\tC3
LC100\tBlend Medium\tC1
TRUTZSCHLER DK 715\tBlend Medium\tC1
LC 300\tSynthetic Medium\tC2
LC 300 A V4\tCotton Fine\tC2
TRUTZSCHLER DK 903\tCotton Fine\tC2
PERFECT 1275B\tZ Not IWS\tC3
TRUETZSCHLER TC 11 Normal\tCotton Medium\tC4
LC 300 A V4\tBlend Medium\tC2
CROSROL MK 5\tCotton Medium\tC2
CROSROL MK 6\tCotton Coarse\tC2
LC 300 A V4\tCotton Fine\tC3
RIETER C 60\tCotton Medium\tC3
LR C1/3\tCotton Coarse\tC1
LC 300 A V4\tCotton Medium\tC2
LC 361\tBlend Fine\tC3
TRUTZSCHLER TC 08\tSynthetic Coarse\tC3
TRUTZSCHLER TC 08\tSynthetic Medium\tC3
CROSROL MK 5\tBlend Medium\tC2
TRUTZSCHLER DK 800\tBlend Medium\tC2
TRUTZSCHLER TC 09\tCotton Medium\tC3
LR C1/3\tZ Not IWS\tC1
MMC\tZ Not IWS\tC0
TRUTZSCHLER TC 09\tCotton Fine\tC3
LC 300 A\tBlend Medium\tC2
LC 300 A\tBlend Fine\tC2
LC 300 A V4\tBlend Fine\tC3
TRUTZSCHLER TC 08\tCotton Medium\tC3
TRUTZSCHLER TC 09\tCotton Coarse\tC3
TRUTZSCHLER DK 780\tBlend Coarse\tC2
TRUTZSCHLER DK 740\tBlend Coarse\tC2
TRUTZSCHLER DK 760\tBlend Coarse\tC2
LC 333\tBlend Medium\tC3
TRUTZSCHLER TC 09\tBlend Medium\tC3
MARZOLI CX 300\tCotton Medium\tC2
TRUTZSCHLER DK 803\tCotton Coarse\tC2
LC 300 A\tSynthetic Fine\tC2
MEWADA\tBlend Coarse\tC1
TRUETZSCHLER TC 11 Normal\tCotton Medium\tC2
TRUTZSCHLER TC-15\tSynthetic Medium\tC3
RIETER C 60\tBlend Coarse\tC3
RIETER C 70\tBlend Coarse\tC3
LR C1/3\tBlend Coarse\tC1
RIETER C 1/3\tBlend Fine\tC1
TRUTZSCHLER TC 11\tBlend Coarse\tC3
TRUTZSCHLER TC-10\tSynthetic Medium\tC3
LC 300\tCotton Coarse\tC2
LC 363\tCotton Coarse\tC3
TRUTZSCHLER DK 760\tCotton Coarse\tC2
TRUTZSCHLER DK 803\tBlend Coarse\tC2
TRUTZSCHLER DK 760\tVery Coarse\tC2
CHINESE\tCotton Fine\tC2
TRUTZSCHLER DK 800\tCotton Fine\tC2
LR C1/3\tSynthetic Fine\tC1
RIETER C 1/3\tBlend Medium\tC1
TRUTZSCHLER TC 08\tBlend Medium\tC3
SAURER JINGWEI JSC 326\tCotton Medium\tC3
LR C1/2\tCotton Medium\tC1
RIETER C51\tCotton Coarse\tC2
TRUTZSCHLER DK 903\tCotton Coarse\tC2
RIETER C 1/1\tSynthetic Medium\tC1
TRUTZSCHLER TC 03\tSynthetic Medium\tC3
TRUTZSCHLER DK 760\tSynthetic Medium\tC2
TRUTZSCHLER TC 11\tSynthetic Fine\tC3
LC 300 A V3\tSynthetic Coarse\tC2
LC 333\tCotton Fine\tC3
CROSROL MK 5\tSynthetic Coarse\tC2
RIETER C 60\tCotton Fine\tC3
Z Not IWS\tCotton Coarse\tZ Not IWS
TRUTZSCHLER TC 05\tVery Coarse\tC3
LC 300\tBlend Coarse\tC2
LC 300\tBlend Fine\tC2
RIETER C 50\tCotton Medium\tC2
RIETER C 1/3\tSynthetic Coarse\tC1
TRUTZSCHLER DK 715\tSynthetic Coarse\tC1
PERFECT 1275B\tBlend Coarse\tC3
PERFECT 1275B\tSynthetic Medium\tC3
TRUTZSCHLER TC 15\tCotton Medium\tC3
LC 300 A V3\tCotton Coarse\tC2
TRUTZSCHLER DK 803\tSynthetic Coarse\tC2
TRUTZSCHLER TC 03\tSynthetic Coarse\tC3
LC 300 A\tSynthetic Coarse\tC2
RIETER C 70\tCotton Medium\tC3
MMC\tCotton Medium\tC0
TRUTZSCHLER DK 800\tBlend Coarse\tC2
LC 363\tVery Coarse\tC3
LC 363\tBlend Coarse\tC3
TRUTZSCHLER TC 03\tBlend Fine\tC3
TRUTZSCHLER TC 05\tBlend Fine\tC3
CROSROL MK 4\tSynthetic Medium\tC1
LC 333\tSynthetic Medium\tC2
TRUTZSCHLER TC 05\tCotton Fine\tC2
TRUTZSCHLER TC 09\tCotton Fine\tC2
LC 361\tCotton Medium\tC2
TRUTZSCHLER DK 803\tSynthetic Medium\tC2
TRUTZSCHLER DK 715\tCotton Coarse\tC1
TRUTZSCHLER TC 08\tBlend Coarse\tC3
TRUTZSCHLER TC 15\tCotton Coarse\tC3
TEXTOOL TC 360\tCotton Fine\tC1
LC 333\tSynthetic Coarse\tC3
LC 363\tSynthetic Medium\tC3
TRUTZSCHLER TC 09\tSynthetic Coarse\tC3
JAPANESE\tSynthetic Fine\tC0
MMC\tSynthetic Medium\tC0
TRUTZSCHLER DK 903\tSynthetic Medium\tC2
LR C1/3\tSynthetic Coarse\tC1
CROSROL MK 6\tCotton Medium\tC2
LC 636\tSynthetic Medium\tC3
LC 363\tSynthetic Coarse\tC3
LC 363\tBlend Medium\tC3
CHINESE\tSynthetic Medium\tC1
PERFECT 1275B\tSynthetic Coarse\tC3
RIETER C 60\tSynthetic Medium\tC3
LC 363\tCotton Fine\tC3
TRUTZSCHLER DK 803\tVery Coarse\tC2
TRUTZSCHLER DK 903\tVery Coarse\tC2
RIETER C 50\tCotton Coarse\tC2
MMC\tBlend Coarse\tC0
LC 300 A V3\tBlend Coarse\tC2
TRUTZSCHLER DK 715\tCotton Fine\tC1
PLATTS\tCotton Fine\tC0
LC100\tCotton Fine\tC1
TRUTZSCHLER TC 15\tCotton Fine\tC3
LC 300\tBlend Medium\tC2
TRUTZSCHLER TC 07\tBlend Fine\tC3
MMC\tCotton Fine\tC0
TRUTZSCHLER DK 803\tCotton Fine\tC2
LC 333\tCotton Fine\tC3-A
LR C1/1\tBlend Medium\tC1
LR C1/2\tBlend Medium\tC1
RIETER C 50\tCotton Fine\tC2
LC 333\tCotton Coarse\tC3-A
TRUTZSCHLER TC 07\tSynthetic Coarse\tC3
LC 361\tBlend Coarse\tC3
TRUTZSCHLER TC 05\tBlend Coarse\tC3
TRUTZSCHLER TC 05\tSynthetic Coarse\tC3
LC 333\tSynthetic Coarse\tC3-A
LC 363\tSynthetic Fine\tC3
Z Not IWS\tBlend Coarse\tZ Not IWS
TRUTZSCHLER TC 09\tSynthetic Medium\tC2
CHINESE\tBlend Fine\tC1
TRUTZSCHLER TC 09\tBlend Coarse\tC3
TRUTZSCHLER DK 760\tSynthetic Coarse\tC2
TRUTZSCHLER DK 740\tSynthetic Coarse\tC2
TRUTZSCHLER DK 715\tBlend Coarse\tC1
LR C1/2\tCotton Coarse\tC1
MEWADA\tBlend Medium\tC1
LC 300 A\tBlend Coarse\tC2
LC100\tBlend Coarse\tC2
TRUTZSCHLER TC 03\tBlend Coarse\tC3
TRUTZSCHLER DK 780\tSynthetic Coarse\tC2
Z Not IWS\tBlend Fine\tZ Not IWS
RIETER C 1/3\tCotton Fine\tC1
SHANTHI\tCotton Fine\tC1
TRUTZSCHLER DK 760\tCotton Coarse\tC1
CROSROL MK 7\tCotton Medium\tC2
LC100\tBlend Coarse\tC1
CROSROL MK 4\tCotton Coarse\tC1
TRUTZSCHLER DK 715\tCotton Medium\tC1
TRUTZSCHLER TC 11\tBlend Fine\tC3
LC 333\tCotton Medium\tC2
TRUTZSCHLER DK 760\tBlend Fine\tC2
LC 300 A V3\tCotton Medium\tC3
TRUTZSCHLER DK 800\tBlend Fine\tC2
LC 300 A\tCotton Coarse\tC2
CROSROL MK 5\tCotton Fine\tC2
LC100\tBlend Fine\tC1
SHANTHI\tCotton Medium\tC1
TEXTOOL TC 360\tBlend Fine\tC1
CROSROL MK 7\tCotton Fine\tC2
RIETER C51\tCotton Fine\tC2
LR C1/2\tBlend Fine\tC1
CROSROL MK 5\tBlend Fine\tC2
CHINESE\tCotton Fine\tC1
LR C1/2\tSynthetic Fine\tC1
LC100\tCotton Coarse\tC1
RIETER C 50\tSynthetic Coarse\tC2
CROSROL MK 4\tBlend Fine\tC1
TEXTIMA\tCotton Medium\tC0
Z Not IWS\tCotton Medium\tZ Not IWS
LC 361\tBlend Fine\tC2
RIETER C4\tCotton Medium\tC2
TRUTZSCHLER TC 09\tCotton Medium\tC2
LC 636\tBlend Medium\tC3
TRUTZSCHLER TC 09\tSynthetic Medium\tC3
CROSROL MK 5\tBlend Coarse\tC2
RIETER C10\tBlend Coarse\tC2
TRUTZSCHLER DK 903\tBlend Coarse\tC2
TRUTZSCHLER TC 03\tCotton Medium\tC2
TRUTZSCHLER DK 800\tSynthetic Fine\tC2
MMC\tCotton Coarse\tC0
PLATTS\tCotton Coarse\tC0
LR C1/3\tSynthetic Medium\tC2
TRUTZSCHLER TC 05\tCotton Medium\tC2
LC 300 A V4\tCotton Coarse\tC3
RIETER C10\tCotton Medium\tC2
TEXTOOL TC 360\tCotton Coarse\tC1
TRUTZSCHLER TC 07\tVery Coarse\tC3
TRUTZSCHLER TC 03\tVery Coarse\tC3
LR C1/3\tVery Coarse\tC1
LC 333\tZ Not IWS\tC3-A
SAURER JINGWEI JSC 326\tCotton Coarse\tC3
PERFECT 1000B\tSynthetic Medium\tC3
PLATTS\tCotton Medium\tC0
LC 300 A V4\tSynthetic Fine\tC3
LC 300\tSynthetic Fine\tC2
RIETER C 50\tBlend Medium\tC2
MMC\tBlend Medium\tC0
LC 361\tVery Coarse\tC3
RIETER C 60\tCotton Coarse\tC3
LC 300\tCotton Fine\tC2
CROSROL MK 7\tCotton Coarse\tC2
TRUTZSCHLER DK 803\tCotton Medium\tC3
CDT-Trader\tVery Coarse\tCDT-Trader
TRUTZSCHLER TC 09\tVery Coarse\tC3
CDT-Trader\tZ Not IWS\tCDT-Trader
TRUTZSCHLER TC 08\tVery Coarse\tC3
LC 333\tZ Not IWS\tC3
CHINESE\tCotton Coarse\tC1
CROSROL MK 7\tSynthetic Coarse\tC2
RIETER C10\tBlend Medium\tC2
RIETER C 60\tSynthetic Coarse\tC3
LR C1/2\tZ Not IWS\tC1
TRUTZSCHLER TC 09\tZ Not IWS\tC3
TRUTZSCHLER TC 07\tZ Not IWS\tC3
LC 363\tZ Not IWS\tC3
NMM\tZ Not IWS\tC0
CHINESE\tSynthetic Coarse\tC1
CROSROL MK 4\tCotton Medium\tC1
LC 333\tCotton Medium\tC3-A
LC 361\tCotton Coarse\tC3
LC 333\tBlend Coarse\tC3
MARZOLI C40\tSynthetic Medium\tC1
RIETER C 70\tCotton Coarse\tC3
RIETER C 1/2\tCotton Medium\tC1
LR C1/2\tSynthetic Coarse\tC1
HOWA\tCotton Coarse\tC0
RIETER C 50\tVery Coarse\tC2
TRUTZSCHLER DK 803\tBlend Fine\tC2
CROSROL MK 6\tSynthetic Coarse\tC2
TRUTZSCHLER DK 800\tSynthetic Coarse\tC2
MARZOLI C40\tBlend Medium\tC1
MMC\tVery Coarse\tC0
LR C1/1\tCotton Medium\tC1
CROSROL MK 4\tCotton Fine\tC1
TRUTZSCHLER TC 08\tCotton Fine\tC3
LC100\tSynthetic Medium\tC1
RIETER C4\tCotton Coarse\tC2
TEXTOOL TC 360\tCotton Medium\tC1
RIETER C 1/3\tSynthetic Fine\tC1
MEWADA\tVery Coarse\tC1
MARZOLI CX 501\tCotton Medium\tC2
RIETER C4\tSynthetic Coarse\tC2
LR C1/2\tSynthetic Medium\tC1
TRUTZSCHLER DK 903\tBlend Medium\tC2
LC 361\tCotton Fine\tC2
MARZOLI CX 300\tBlend Medium\tC2
LC 363\tCotton Medium\tC2
CHINESE\tZ Not IWS\tC1
PLATTS\tSynthetic Coarse\tC0
CHINESE\tBlend Medium\tC1
TEXTOOL TC 360\tSynthetic Medium\tC1
TEXTOOL TC 450\tSynthetic Medium\tC1
LR C1/1\tSynthetic Coarse\tC1
RIETER C4\tSynthetic Fine\tC2
TRUTZSCHLER TC 07\tBlend Coarse\tC3
LC 300 A V4\tSynthetic Fine\tC2
Z Not IWS\tCotton Fine\tZ Not IWS
RIETER C4\tCotton Fine\tC2
LC 300 A V4\tBlend Fine\tC2
TRUTZSCHLER DK 715\tBlend Fine\tC1
SHANTHI\tBlend Medium\tC1
SHANTHI\tCotton Coarse\tC1
TRUTZSCHLER TC 09\tSynthetic Fine\tC3
TEXTOOL\tCotton Fine\tC1
TEXTOOL TC 360\tSynthetic Fine\tC1
LC 300 A V3\tZ Not IWS\tC2
LR C1/2\tBlend Coarse\tC1
RIETER C 1/2\tBlend Fine\tC1
CROSROL MK 6\tBlend Medium\tC2
CROSROL MK 6\tBlend Fine\tC2
MARZOLI C40\tCotton Medium\tC1
MARZOLI C41\tCotton Medium\tC1
LC 300 A V4\tSynthetic Coarse\tC2
TRUTZSCHLER TC 09\tBlend Fine\tC3
LC100\tZ Not IWS\tC1
MEWADA\tCotton Medium\tC1
FALUBAZ\tBlend Fine\tC0
LC 300 A V3\tVery Coarse\tC2
RIETER C 1/2\tCotton Fine\tC1
TEXTOOL\tBlend Fine\tC1
TRUTZSCHLER TC 11\tSynthetic Coarse\tC3
LC 300\tSynthetic Coarse\tC2
SHANTHI\tBlend Fine\tC1
TRUTZSCHLER DK 715\tVery Coarse\tC1
LC 300 A\tVery Coarse\tC2
TEXTOOL TC 450\tCotton Medium\tC1
TEXTOOL\tCotton Medium\tC1
RIETER C 1/2\tSynthetic Medium\tC1
CROSROL MK 7\tBlend Medium\tC2
TEXMACO\tSynthetic Coarse\tC0
RIETER C 1/2\tSynthetic Coarse\tC1
RIETER C 1/3\tZ Not IWS\tC1
TRUTZSCHLER DK 780\tZ Not IWS\tC2
RIETER C 1/2\tBlend Coarse\tC1
RIETER C 1/2\tBlend Medium\tC1
CDT-Trader\tCotton Coarse\tCDT-Trader
TOYODA\tSynthetic Coarse\tC0
FALUBAZ\tCotton Medium\tC0
TEXTOOL TC 360\tSynthetic Coarse\tC1
LC100\tSynthetic Coarse\tC1
LR C1/1\tSynthetic Medium\tC1
TOYODA\tCotton Coarse\tC0
BONINO\tSynthetic Coarse\tC1
LC 300 A V4\tBlend Coarse\tC2
CROSROL MK 4\tBlend Coarse\tC1
RIETER C 1/2\tSynthetic Fine\tC1
Z Not IWS\tSynthetic Medium\tZ Not IWS
HOWA\tCotton Fine\tC2
TRUTZSCHLER DK 715\tSynthetic Medium\tC1
RIETER C 1/2\tCotton Coarse\tC1
MARZOLI C41\tSynthetic Medium\tC1
MMC\tBlend Fine\tC0
CHINESE\tBlend Coarse\tC1
RIETER C 1/3\tBlend Coarse\tC1
TEXTOOL TC 360\tBlend Coarse\tC1
LR C1/2\tCotton Fine\tC2`;

const parsed: CardSpec[] = raw
  .split(/\r?\n/)
  .slice(1) // skip header
  .map((line) => line.split("\t").map((s) => s?.trim() ?? ""))
  .filter((cols) => cols.length >= 3 && cols[0])
  .map(([model, rm, clazz]) => ({ model, rm, clazz }));

// Deduplicate exact triples
const key = (s: CardSpec) => `${s.model}__${s.rm}__${s.clazz}`;
const cardSpecs: CardSpec[] = Array.from(new Map(parsed.map((s) => [key(s), s])).values());

export const getUniqueCardModels = (): string[] => {
  const set = new Set<string>();
  cardSpecs.forEach((s) => set.add(s.model));
  return Array.from(set).sort((a, b) => a.localeCompare(b));
};

export const getRMOptionsForModel = (model: string): string[] => {
  const set = new Set<string>();
  cardSpecs.forEach((s) => {
    if (s.model === model) set.add(s.rm);
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
};

export const getCardClassOptions = (model: string, rm: string): string[] => {
  const set = new Set<string>();
  cardSpecs.forEach((s) => {
    if (s.model === model && s.rm === rm) set.add(s.clazz);
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
};

export { cardSpecs };
