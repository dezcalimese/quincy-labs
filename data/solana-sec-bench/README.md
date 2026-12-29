# Solana Sec Bench results data

`results.json` is copied from `docs/RESULTS.md` in
[Quincy-Labs/solana-sec-bench](https://github.com/Quincy-Labs/solana-sec-bench),
20-case edition (December 2026), commit `e58ffca`.

- `pct` is the success rate per try, `n` of `of`. `low` and `high` are the 95% interval.
  These are copied from `RESULTS.md`, not recalculated.
- `solved` of `cases` counts cases with at least 1 correct try of 3. It is a secondary number.
- `models` holds the ranked models. `token_limited` holds Qwen4, which is not ranked.
- Exploit rates leave out SOL-0002. The exploit prompt used in these runs gave away its solution.
  `rerun_sol_0002` is a later run with the corrected prompt and can't be added to those rates.

The page at `/research/solana-sec-bench` and its social image read this file.
