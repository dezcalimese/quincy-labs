import raw from '../../../../data/solana-sec-bench/results.json';

export const DATA = raw;
export type ModelName = keyof typeof raw.models;
export type Model = (typeof raw.models)[ModelName];
export const MODELS = Object.keys(raw.models) as ModelName[];
export const short = (m: string) => m.split('/').pop() as string;
export const best = (pick: (m: Model) => number) => Math.max(...MODELS.map(n => pick(DATA.models[n])));

// Headline numbers: the best result by any one model on each task, in cases.
export const BEST = {
  find: { n: best(m => m.detect.bugs_found), of: DATA.of.bugs },
  fix: { n: best(m => m.patch.cases), of: DATA.of.patch },
  prove: { n: best(m => m.exploit.agentic_cases), of: DATA.of.exploit },
};
