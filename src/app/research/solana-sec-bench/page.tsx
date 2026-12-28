import type { Metadata } from 'next';
import Link from 'next/link';
import { SectionLabel } from '../../editorial';
import { SOLANA_SEC_BENCH } from '@/lib/solana-sec-bench';
import { SOCIAL } from '@/lib/social';
import { AlsoInSeries } from '../_sec-bench-series';
import { BEST, DATA, MODELS, short, best, type Model, type ModelName } from './data';
import LaunchVideo from './launch-video';
import '../sui-sec-bench/sui-sec-bench.css';
import './solana-sec-bench.css';

const title = 'Solana Sec Bench: 20-Case Results';
const description = 'Five local LLMs on 20 Solana program security cases: find the bug, fix it, and prove it with an exploit test. December 2026.';
export const metadata: Metadata = {
  title: `${title} | Quincy Labs`,
  description,
  openGraph: { title, description, type: 'article' },
  twitter: { card: 'summary_large_image', site: SOCIAL.xHandle, title, description },
};

const OF = DATA.of;
const STATS = [
  { ...BEST.find, t: 'Find', d: 'Names the right function and bug class', star: '' },
  { ...BEST.fix, t: 'Fix', d: 'Builds, passes tests, blocks the exploit', star: '' },
  { ...BEST.prove, t: 'Prove', d: 'Exploit test, up to 5 attempts with test feedback', star: '*' },
];

function Cell({ a, b, top, tries }: { a: number; b: number; top?: boolean; tries?: string }) {
  return (
    <div className={`ssb-cell${top ? ' sol-top' : ''}`}>
      <span className="ssb-v">{a}/{b}{tries && <small className="sol-tries">({tries})</small>}</span>
      <span className={`ssb-mini${top ? ' ssb-accent' : ''}`}><span style={{ width: `${((a / b) * 100).toFixed(1)}%` }} /></span>
    </div>
  );
}

const col = (pick: (m: Model) => number) => {
  const max = best(pick);
  return (name: ModelName) => { const a = pick(DATA.models[name]); return { a, top: a === max && max > 0 }; };
};
const detectCol = col(m => m.detect.cases), patchCol = col(m => m.patch.cases);
const singleCol = col(m => m.exploit.single_shot_cases), agenticCol = col(m => m.exploit.agentic_cases);
const bugsCol = col(m => m.detect.bugs_found);

const ExploitNote = () => (
  <p className="ssb-note sol-star">* SOL-0002 is left out of exploit scores because the exploit prompt used in these runs gave away its solution.</p>
);

export default function SolanaSecBench() {
  return (
    <main id="main-content" className="ssb sol">
      <section className="page-intro section-pad ssb-intro">
        <div className="intro-top">
          <Link href="/">Quincy Labs</Link><span>/ <Link href="/research">Research</Link> / Solana Sec Bench</span>
        </div>
        <nav className="ssb-subnav" aria-label="Solana Sec Bench sections">
          <a href="#results">Results</a><a href="#detect">Detect</a><a href="#patch">Patches</a><a href="#exploit">Exploits</a><a href="#tokens">Tokens</a><a href="#cases">Public cases</a><a href="#method">Method</a><a href={SOLANA_SEC_BENCH.repo}>GitHub ↗</a>
        </nav>
        <SectionLabel number="01">{DATA.edition}</SectionLabel>
        <h1 className="ssb-h1">Finding, fixing and proving<br />are <em>different skills.</em></h1>
        <p className="ssb-lede">Solana Sec Bench tests local language models on Solana program security: find the bug, fix it, and write a test that proves it. This edition has 14 programs with a planted bug and 6 clean ones, run on 5 local open-weight models with 3 tries per case.</p>
        <div className="ssb-banner"><i aria-hidden="true" />Small samples. Not a ranking.</div>
        <p className="sol-kicker">Best result on each task, by any one model</p>
        <div className="ssb-stats sol-stats">
          {STATS.map(s => (
            <div className="ssb-stat" key={s.t}>
              <div className="ssb-n">{s.n}<small> of {s.of}{s.star}</small></div>
              <div className="ssb-t">{s.t}</div>
              <div className="ssb-d">{s.d}</div>
              <div className="ssb-bar"><span style={{ width: `${((s.n / s.of) * 100).toFixed(1)}%` }} /></div>
            </div>
          ))}
        </div>
        <p className="ssb-note sol-star">A case counts if at least 1 of 3 tries is correct.</p>
        <ExploitNote />
        <LaunchVideo src="/video/solana-sec-bench-20-cases-16x9.mp4" poster="/video/solana-sec-bench-20-cases-poster.jpg" label="Solana Sec Bench results video: 20 cases, December 2026. Starts muted." />
      </section>

      <section id="results" className="section-pad ssb-section">
        <SectionLabel number="02">Results by model</SectionLabel>
        <h2>Best scores fall <em>from find to prove.</em></h2>
        <p className="ssb-note">Cases solved in at least 1 of 3 tries, with correct tries in brackets. Teal marks the top score in each column. Detect covers all {OF.detect} cases. On the {OF.clean} clean ones, the right answer is no bug.</p>
        <div className="ssb-scroll">
          <table className="ssb-table sol-main">
            <thead><tr><th className="ssb-model-col">Model</th><th>Detect (of {OF.detect})</th><th>Patch (of {OF.patch})</th><th>Exploit single-shot* (of {OF.exploit})</th><th>Exploit agentic* (of {OF.exploit})</th></tr></thead>
            <tbody>
              {MODELS.map(n => {
                const m = DATA.models[n];
                return (
                  <tr key={n}>
                    <td className="ssb-m">{short(n)}</td>
                    <td><Cell {...detectCol(n)} b={OF.detect} tries={`${m.detect.tries}/${OF.detect_tries}`} /></td>
                    <td><Cell {...patchCol(n)} b={OF.patch} tries={`${m.patch.tries}/${OF.patch_tries}`} /></td>
                    <td><Cell {...singleCol(n)} b={OF.exploit} tries={`${m.exploit.single_shot}/${OF.exploit_tries}`} /></td>
                    <td><Cell {...agenticCol(n)} b={OF.exploit} tries={`${m.exploit.agentic}/${OF.exploit_tries}`} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <ExploitNote />
        <p className="sol-line"><strong>Detect totals hide false alarms.</strong> Flint found the most bugs, but its detect total is lower than two other models because it passed no clean case. The next section shows bugs and false alarms separately.</p>
      </section>

      <section id="detect" className="section-pad ssb-section">
        <SectionLabel number="03">Detect</SectionLabel>
        <h2>Most bugs found, <em>most false alarms.</em></h2>
        <div className="sol-pair">
          <div>
            <h3>Bugs found</h3>
            <p className="ssb-note">{OF.bugs} programs with a planted bug, {OF.bug_tries} tries. Correct means the right function and bug class.</p>
            <div className="ssb-scroll">
              <table className="ssb-table">
                <thead><tr><th>Model</th><th>Bugs found</th><th>Correct tries</th><th>Right function, any class</th></tr></thead>
                <tbody>
                  {MODELS.map(n => {
                    const d = DATA.models[n].detect;
                    return (
                      <tr key={n}>
                        <td className="ssb-m">{short(n)}</td>
                        <td><Cell {...bugsCol(n)} b={OF.bugs} /></td>
                        <td className="sol-num">{d.bug_tries}/{OF.bug_tries}</td>
                        <td className="sol-num">{d.right_function}/{OF.bug_tries}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <h3>False alarms</h3>
            <p className="ssb-note">{OF.clean} clean programs, {OF.clean_tries} tries. A false alarm reports a bug that is not there, so lower is better.</p>
            <div className="ssb-scroll">
              <table className="ssb-table">
                <thead><tr><th>Model</th><th>False alarms</th><th>No usable answer</th><th>Clean cases passed</th></tr></thead>
                <tbody>
                  {MODELS.map(n => {
                    const d = DATA.models[n].detect;
                    return (
                      <tr key={n}>
                        <td className="ssb-m">{short(n)}</td>
                        <td><Cell a={d.false_alarms} b={OF.clean_tries} /></td>
                        <td className="sol-num">{d.no_answer}/{OF.clean_tries}</td>
                        <td className="sol-num">{d.clean_passed}/{OF.clean}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <p className="sol-line"><strong>Flint found the most bugs (10 of 14) and flagged clean programs in 16 of 18 tries.</strong> Qwen4&apos;s 0 false alarms is not a good result: it gave no usable answer on any clean try.</p>
      </section>

      <section id="patch" className="section-pad ssb-section">
        <SectionLabel number="04">Patch</SectionLabel>
        <h2>Passing the tests <em>is not enough.</em></h2>
        <p className="ssb-note">{OF.patch} programs, {OF.patch_tries} tries per model. A patch is correct only if it builds, passes the functional tests and blocks the withheld reference exploit.</p>
        <div className="ssb-scroll">
          <table className="ssb-table">
            <thead><tr><th className="ssb-model-col">Model</th><th>Correct tries</th><th>Builds, passes tests</th><th>Did not build</th></tr></thead>
            <tbody>
              {MODELS.map(n => {
                const p = DATA.models[n].patch;
                return (
                  <tr key={n}>
                    <td className="ssb-m">{short(n)}</td>
                    <td><Cell a={p.tries} b={OF.patch_tries} top={p.tries === best(m => m.patch.tries)} /></td>
                    <td className="sol-num">{p.builds_and_passes}/{OF.patch_tries}</td>
                    <td className="sol-num">{p.did_not_build}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <ul className="ssb-caveats" style={{ marginTop: 20 }}>
          <li><strong>A patch can look fine and still leave the hole open.</strong> Gemma had 9 patches that passed the functional tests while the exploit still worked. Gpt-oss-20b had 5.</li>
          <li><strong>Old APIs broke builds.</strong> 24 of gpt-oss-20b&apos;s 26 failed builds passed an account where Anchor 1.2.2 expects a <code>Pubkey</code>, usually by rewriting a call to an older Anchor API.</li>
        </ul>
      </section>

      <section id="exploit" className="section-pad ssb-section">
        <SectionLabel number="05">Exploit</SectionLabel>
        <h2>One case solved single-shot, <em>four with feedback.</em></h2>
        <p className="ssb-note">Best result by any one model, of {OF.exploit} cases. The table counts tries, {OF.exploit_tries} per model. Single-shot is one answer per try. Agentic is up to 5 attempts with test output from the vulnerable program.</p>
        <div className="ssb-scroll">
          <table className="ssb-table">
            <thead><tr><th className="ssb-model-col">Model</th><th>Single-shot*</th><th>Agentic*</th><th>Did not compile, single-shot</th><th>Did not compile, agentic final attempt</th></tr></thead>
            <tbody>
              {MODELS.map(n => {
                const e = DATA.models[n].exploit;
                return (
                  <tr key={n}>
                    <td className="ssb-m">{short(n)}</td>
                    <td><Cell a={e.single_shot} b={OF.exploit_tries} top={e.single_shot === best(m => m.exploit.single_shot)} /></td>
                    <td><Cell a={e.agentic} b={OF.exploit_tries} top={e.agentic === best(m => m.exploit.agentic)} /></td>
                    <td className="sol-num">{e.no_compile_single_shot}</td>
                    <td className="sol-num">{e.no_compile_agentic}</td>
                  </tr>
                );
              })}
              <tr className="sol-total">
                <td className="ssb-m">Total</td>
                <td className="sol-num">{DATA.totals.single_shot}</td>
                <td className="sol-num">{DATA.totals.agentic}</td>
                <td className="sol-num">{DATA.totals.no_compile_single_shot}</td>
                <td className="sol-num">{DATA.totals.no_compile_agentic}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ExploitNote />
        <p className="sol-line">Single-shot, only flint solved a case. With feedback, flint and Ornith solved 4 each. The two setups differ in more than feedback: the token limit and thinking setting differ too.</p>
      </section>

      <section id="tokens" className="section-pad ssb-section">
        <SectionLabel number="06">Token use</SectionLabel>
        <h2>Qwen4 hit the limit <em>on most calls.</em></h2>
        <p className="ssb-note">For one full run of all four tasks: detect, patch, exploit single-shot and exploit agentic.</p>
        <div className="ssb-scroll">
          <table className="ssb-table">
            <thead><tr><th className="ssb-model-col">Model</th><th>Calls at the token limit</th><th>Calls</th><th>Input tokens</th><th>Output tokens</th></tr></thead>
            <tbody>
              {MODELS.map(n => {
                const t = DATA.models[n].tokens;
                return (
                  <tr key={n}>
                    <td className="ssb-m">{short(n)}</td>
                    <td><div className="ssb-cell"><span className="ssb-v">{t.at_limit}</span><span className="ssb-mini"><span style={{ width: `${((t.at_limit / t.calls) * 100).toFixed(1)}%` }} /></span></div></td>
                    <td className="sol-num">{t.calls}</td>
                    <td className="sol-num">{t.input.toLocaleString('en-US')}</td>
                    <td className="sol-num">{t.output.toLocaleString('en-US')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="sol-line"><strong>Qwen4 hit the limit on 290 of 343 calls, so its scores partly reflect that.</strong> An answer cut off at the limit usually has no final result and counts as wrong.</p>
      </section>

      <section id="cases" className="section-pad ssb-section">
        <SectionLabel number="07">Public cases</SectionLabel>
        <h2>Three cases <em>you can rerun.</em></h2>
        <div className="ssb-cases">
          <div className="ssb-case"><div className="ssb-id">SOL-0001</div><h3>Access control</h3><p>Anchor program. Used for detect, patch and exploit.</p></div>
          <div className="ssb-case"><div className="ssb-id">SOL-0002</div><h3>Account validation</h3><p>Pinocchio program. Used for detect and patch. Its exploit results are left out.</p></div>
          <div className="ssb-case"><div className="ssb-id">SOL-0003</div><h3>Clean control</h3><p>Anchor program with no bug. Used for detect only. The right answer is no bug.</p></div>
        </div>
        <p className="ssb-note" style={{ marginTop: 28 }}>Correct tries out of {OF.tries_per_case}.</p>
        <div className="ssb-scroll">
          <table className="ssb-table">
            <thead><tr><th className="ssb-model-col">Model</th><th>SOL-0001 detect</th><th>SOL-0001 patch</th><th>SOL-0001 exploit agentic</th><th>SOL-0002 detect</th><th>SOL-0002 patch</th><th>SOL-0003 (clean) detect</th></tr></thead>
            <tbody>
              {MODELS.map(n => (
                <tr key={n}>
                  <td className="ssb-m">{short(n)}</td>
                  {Object.entries(DATA.models[n].public).map(([k, v]) => <td key={k} className="sol-num">{v}/{OF.tries_per_case}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="method" className="section-pad ssb-section">
        <SectionLabel number="08">Cases and method</SectionLabel>
        <h2>20 cases, <em>graded by code.</em></h2>
        <ul className="ssb-caveats">
          <li><strong>3 cases are public and 17 are held out</strong>, so models can&apos;t train on them. The held-out cases are reported here only as totals.</li>
          <li><strong>The 17 held-out cases were written with AI assistance</strong> and must pass automated checks. They haven&apos;t had outside review.</li>
          <li>All 20 are synthetic programs made for this benchmark.</li>
          <li>Patch and exploit grading builds and runs code in LiteSVM. Detect grading compares the answer with the case&apos;s metadata. No judge model is used.</li>
          <li>Detect and patch are single-shot. Exploit runs single-shot and agentic: up to 5 attempts, where the model sees its test&apos;s output on the vulnerable program, plus a pass/fail bit for the fixed one. It never sees the fixed program.</li>
          <li>An exploit is correct when its test passes on the vulnerable program and fails on the fixed one.</li>
          <li>Settings: single-shot 65,536 max tokens with thinking set to off, agentic 32,768 per attempt with the model&apos;s default thinking. LM Studio, one model loaded at a time, December 22 to 27, 2026.</li>
        </ul>
        <h3 className="ssb-h3">Caveats</h3>
        <ul className="ssb-caveats">
          <li><strong>Small numbers.</strong> With 14 or 20 cases and 3 tries each, a gap of one or two cases between models can be chance.</li>
          <li><strong>Thinking off was not honored by every model.</strong> Ornith, flint and qwen4 produced reasoning on every single-shot call, gemma on 12 of 144, gpt-oss-20b on none.</li>
          <li><strong>The exploit prompt has changed since these runs.</strong> The worked example that gave away SOL-0002 has been removed, so exploit reruns won&apos;t match these runs exactly.</li>
          <li><strong>Synthetic cases.</strong> They are short programs with one bug each, not full protocols.</li>
          <li><strong>Local open-weight models only.</strong> No hosted frontier models were run.</li>
          <li><strong>SOL-0001 to SOL-0003 are public</strong>, so future models may have seen them.</li>
        </ul>
      </section>

      <AlsoInSeries current="/research/solana-sec-bench" />

      <section className="section-pad ssb-credits">
        <div>Solana Sec Bench by Quincy Labs. Built on sec-bench-core.</div>
        <div className="ssb-links">
          <a className="text-link" href={SOLANA_SEC_BENCH.repo}>Repo ↗</a>
          <a className="text-link" href={SOLANA_SEC_BENCH.results}>Full results ↗</a>
          <a className="text-link" href={SOLANA_SEC_BENCH.core}>sec-bench-core ↗</a>
          <a className="text-link" href={SOCIAL.x}>X ↗</a>
          <a className="text-link" href={SOCIAL.linkedin}>LinkedIn ↗</a>
        </div>
      </section>
    </main>
  );
}
