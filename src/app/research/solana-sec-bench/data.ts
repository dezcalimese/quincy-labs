import raw from '../../../../data/solana-sec-bench/results.json';

// A success rate per try, with its 95% interval. All values are copied from RESULTS.md.
export type Rate = { pct: number; n: number; of: number; low?: number; high?: number; solved?: number; cases?: number };
export type Metric = 'bugs' | 'false_alarms' | 'patch' | 'single_shot' | 'agentic';

export const DATA = raw;
export type Model = (typeof raw.models)['recursivesi/flint'];
// Ranked models only. Qwen4 hit the token limit on most calls, so it never counts for a best score.
export const RANKED: [string, Model][] = Object.entries(raw.models);
export const TOKEN_LIMITED: [string, Model][] = Object.entries(raw.token_limited);
export const short = (m: string) => m.split('/').pop() as string;

export function best(metric: Exclude<Metric, 'false_alarms'>) {
  const [name, model] = RANKED.reduce((a, b) => (b[1][metric].n > a[1][metric].n ? b : a));
  return { model: short(name), ...model[metric] };
}

// Headline numbers: the best success rate per try by any one ranked model.
export const BEST = { find: best('bugs'), fix: best('patch'), prove: best('agentic') };
