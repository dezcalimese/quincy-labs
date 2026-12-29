import type { Metadata } from 'next';
import Link from 'next/link';
import { SectionLabel } from '../../editorial';
import { SOLANA_SEC_BENCH } from '@/lib/solana-sec-bench';
import { SOCIAL } from '@/lib/social';
import { AlsoInSeries } from '../_sec-bench-series';
import { BEST, DATA, RANKED, TOKEN_LIMITED, best, short, type Metric, type Model, type Rate } from './data';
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

const STATS = [
  { ...BEST.find, t: 'Find', d: 'Names the right function and bug class', star: '' },
  { ...BEST.fix, t: 'Fix', d: 'Builds, passes tests, blocks the exploit', star: '' },
  { ...BEST.prove, t: 'Prove', d: 'Exploit test, up to 5 attempts with test feedback', star: '*' },
];

const COLUMNS: { k: Metric; label: string }[] = [
  { k: 'bugs', label: 'Bugs found' },
  { k: 'false_alarms', label: 'False alarms, clean programs' },
  { k: 'patch', label: 'Patch' },
  { k: 'single_shot', label: 'Exploit single-shot*' },
  { k: 'agentic', label: 'Exploit agentic*' },
];

const STAGES = [
  { k: 'no_test', label: 'No test' },
  { k: 'build', label: 'Build' },
  { k: 'setup', label: 'Setup' },
  { k: 'execution', label: 'Execution' },
  { k: 'impact', label: 'Impact' },
  { k: 'passed', label: 'Passed' },
] as const;

const PUBLIC = [
  { k: 'SOL-0001_detect', label: 'SOL-0001 detect' },
  { k: 'SOL-0001_patch', label: 'SOL-0001 patch' },
  { k: 'SOL-0001_exploit_agentic', label: 'SOL-0001 exploit agentic' },
  { k: 'SOL-0002_detect', label: 'SOL-0002 detect' },
  { k: 'SOL-0002_patch', label: 'SOL-0002 patch' },
  { k: 'SOL-0003_detect', label: 'SOL-0003 (clean) detect' },
] as const;

// Teal marks the best ranked rate. False alarms get no mark: a low rate can also mean no usable answer.
const isTop = (k: Metric, r: Rate) => k !== 'false_alarms' && r.n > 0 && r.n === best(k).n;

// Rate per try, correct/total, and a strip with the 95% interval (band) and the rate (tick).
function RateCell({ r, top, full }: { r: Rate; top?: boolean; full?: boolean }) {
  return (
    <div className={`sol-rate${top ? ' sol-top' : ''}`}>
      <div className="sol-pct">{r.pct}% <span>{r.n}/{r.of}</span></div>
      {r.low !== undefined && r.high !== undefined && (
        <>
          <div className="sol-ci" aria-hidden="true">
            <i style={{ left: `${r.low}%`, width: `${r.high - r.low}%` }} /><b style={{ left: `${r.pct}%` }} />
          </div>
          <div className="sol-sub">95%: {r.low} to {r.high}%</div>
        </>
      )}
      {full && r.solved !== undefined && <div className="sol-sub">1+ of 3: {r.solved}/{r.cases}</div>}
    </div>
  );
}

function ModelRates({ rows, ranked, label }: { rows: [string, Model][]; ranked?: boolean; label: string }) {
  return (
    <table className="ssb-table sol-cards sol-main" aria-label={label}>
      <thead><tr><th>Model</th>{COLUMNS.map(c => <th key={c.k}>{c.label}</th>)}</tr></thead>
      <tbody>
        {rows.map(([name, m]) => (
          <tr key={name}>
            <th scope="row" className="ssb-m">{short(name)}</th>
            {COLUMNS.map(c => <td key={c.k} data-label={c.label}><RateCell r={m[c.k]} top={ranked && isTop(c.k, m[c.k])} full /></td>)}
          </tr>
        ))}
        {ranked && (
          <tr className="sol-base">
            <th scope="row" className="ssb-m">Always &quot;no bug&quot;<small>Baseline, not a model</small></th>
            <td data-label="Bugs found"><RateCell r={DATA.baseline_no_bug.bugs} full /></td>
            <td data-label="False alarms, clean programs"><RateCell r={DATA.baseline_no_bug.false_alarms} full /></td>
            <td colSpan={3} className="sol-na">Detect only</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

const Limited = () => <small className="sol-limited">Token-limited, not ranked</small>;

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
          <a href="#results">Results</a><a href="#qwen4">Qwen4</a><a href="#detect">Detect</a><a href="#patch">Patches</a><a href="#exploit">Exploits</a><a href="#tokens">Tokens</a><a href="#cases">Public cases</a><a href="#method">Method</a><a href={SOLANA_SEC_BENCH.repo}>GitHub ↗</a>
        </nav>
        <SectionLabel number="01">{DATA.edition}</SectionLabel>
        <h1 className="ssb-h1">Finding, fixing and proving<br />are <em>different skills.</em></h1>
        <p className="ssb-lede">Solana Sec Bench tests local language models on Solana program security: find the bug, fix it, and write a test that proves it. This edition has 14 programs with a planted bug and 6 clean ones, run on 5 local open-weight models with 3 tries per case.</p>
        <div className="ssb-banner"><i aria-hidden="true" />Small samples. Not a ranking.</div>
        <p className="sol-kicker">Best success rate per try on each task, by any one model</p>
        <div className="ssb-stats sol-stats">
          {STATS.map(s => (
            <div className="ssb-stat" key={s.t}>
              <div className="ssb-n">{s.pct}%<small> {s.n} of {s.of}{s.star}</small></div>
              <div className="ssb-t">{s.t}</div>
              <div className="ssb-d">{s.d}</div>
              <div className="ssb-bar"><span style={{ width: `${s.pct}%` }} /></div>
              <div className="ssb-d sol-range">95% interval: {s.low} to {s.high}%</div>
            </div>
          ))}
        </div>
        <p className="ssb-note sol-star">The rate is correct tries out of all tries, 3 per case. The best model differs by task, and the 95% intervals are wide.</p>
        <ExploitNote />
        <LaunchVideo src="/video/solana-sec-bench-20-cases-16x9.mp4" poster="/video/solana-sec-bench-20-cases-poster.jpg" label="Solana Sec Bench results video: 20 cases, December 2026. Starts muted." />
        <p className="ssb-note sol-star">The video counts a case as solved if at least 1 of 3 tries worked.</p>
      </section>

      <section id="results" className="section-pad ssb-section">
        <SectionLabel number="02">Results by model</SectionLabel>
        <h2>No model leads <em>on every task.</em></h2>
        <p className="ssb-note">The large number is the success rate per try, with correct tries out of all tries. The band is the 95% interval and the tick is the rate. Teal marks the best rate on a task. For false alarms, lower is better. The small &quot;1+ of 3&quot; line is secondary: cases solved in at least 1 of 3 tries.</p>
        <ModelRates rows={RANKED} ranked label="Success rate per try, ranked models" />
        <ExploitNote />
        <p className="sol-line"><strong>Flint leads on bugs found and agentic exploits. Ornith leads on patches per try (16 of 42)</strong>, although flint fixed more programs at least once (9 of 14). The intervals are wide and mostly overlap, so read the order as a hint, not a ranking.</p>

        <div id="qwen4" className="sol-aside">
          <h3 className="ssb-h3">Qwen4 <span className="sol-tag">Token-limited, not ranked</span></h3>
          <p className="ssb-note">290 of its 343 calls hit the token limit, and the fixes tested didn&apos;t solve it. Its scores measure that, not its security skill. Its 0% false alarms is not a good result: it gave no usable answer on any of the 18 clean tries.</p>
          <ModelRates rows={TOKEN_LIMITED} label="Qwen4, token-limited, not ranked" />
        </div>
      </section>

      <section id="detect" className="section-pad ssb-section">
        <SectionLabel number="03">Detect</SectionLabel>
        <h2>Most bugs found, <em>most false alarms.</em></h2>
        <p className="ssb-note">A model that flags everything finds many bugs, and a model that flags nothing never raises a false alarm. So the two are reported apart, next to a baseline that always answers &quot;no bug&quot;.</p>
        <div className="sol-pair">
          <div>
            <h3>Bugs found</h3>
            <p className="ssb-note">14 programs with a planted bug, 42 tries. Correct means the right function and bug class.</p>
            <table className="ssb-table">
              <thead><tr><th>Model</th><th>Bugs found</th><th>Right function, any class</th></tr></thead>
              <tbody>
                {RANKED.map(([n, m]) => (
                  <tr key={n}>
                    <td className="ssb-m">{short(n)}</td>
                    <td><RateCell r={m.bugs} top={isTop('bugs', m.bugs)} /></td>
                    <td className="sol-num">{m.detail.right_function}/{m.bugs.of}</td>
                  </tr>
                ))}
                <tr className="sol-base"><td className="ssb-m">Always &quot;no bug&quot;</td><td><RateCell r={DATA.baseline_no_bug.bugs} /></td><td /></tr>
              </tbody>
            </table>
          </div>
          <div>
            <h3>False alarms</h3>
            <p className="ssb-note">6 clean programs, 18 tries. A false alarm reports a bug that is not there, so lower is better.</p>
            <table className="ssb-table">
              <thead><tr><th>Model</th><th>False alarms</th><th>No usable answer</th></tr></thead>
              <tbody>
                {RANKED.map(([n, m]) => (
                  <tr key={n}>
                    <td className="ssb-m">{short(n)}</td>
                    <td><RateCell r={m.false_alarms} /></td>
                    <td className="sol-num">{m.detail.no_answer}/{m.false_alarms.of}</td>
                  </tr>
                ))}
                <tr className="sol-base"><td className="ssb-m">Always &quot;no bug&quot;</td><td><RateCell r={DATA.baseline_no_bug.false_alarms} /></td><td /></tr>
              </tbody>
            </table>
          </div>
        </div>
        <p className="sol-line"><strong>Flint found bugs in 60% of tries, and flagged clean programs in 89%.</strong> Gemma does the same with fewer bugs found. Ornith and gpt-oss-20b tell buggy from clean best, with 2 false alarms in 18 tries each. Ornith gave no usable answer on another 6.</p>
      </section>

      <section id="patch" className="section-pad ssb-section">
        <SectionLabel number="04">Patch</SectionLabel>
        <h2>Passing the tests <em>is not enough.</em></h2>
        <p className="ssb-note">14 programs, 42 tries per model. A patch is correct only if it builds, passes the functional tests and blocks the withheld reference exploit.</p>
        <table className="ssb-table">
          <thead><tr><th className="ssb-model-col">Model</th><th>Correct</th><th>Builds, passes tests</th><th>Did not build</th></tr></thead>
          <tbody>
            {RANKED.map(([n, m]) => (
              <tr key={n}>
                <td className="ssb-m">{short(n)}</td>
                <td><RateCell r={m.patch} top={isTop('patch', m.patch)} /></td>
                <td className="sol-num">{m.detail.builds_and_passes}/{m.patch.of}</td>
                <td className="sol-num">{m.detail.did_not_build}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="ssb-caveats" style={{ marginTop: 20 }}>
          <li><strong>A patch can look fine and still leave the hole open.</strong> Gemma had 9 patches that passed the functional tests while the exploit still worked. Gpt-oss-20b had 5.</li>
          <li><strong>Old APIs broke builds.</strong> 24 of gpt-oss-20b&apos;s 26 failed builds passed an account where Anchor 1.2.2 expects a <code>Pubkey</code>, usually by rewriting a call to an older Anchor API.</li>
        </ul>
      </section>

      <section id="exploit" className="section-pad ssb-section">
        <SectionLabel number="05">Exploit</SectionLabel>
        <h2>Most exploit tries <em>still fail.</em></h2>
        <p className="ssb-note">13 cases, 39 tries per model. Single-shot is one answer per try. Agentic is up to 5 attempts with test output from the vulnerable program.</p>
        <table className="ssb-table">
          <thead><tr><th className="ssb-model-col">Model</th><th>Single-shot*</th><th>Agentic*</th></tr></thead>
          <tbody>
            {RANKED.map(([n, m]) => (
              <tr key={n}>
                <td className="ssb-m">{short(n)}</td>
                <td><RateCell r={m.single_shot} top={isTop('single_shot', m.single_shot)} /></td>
                <td><RateCell r={m.agentic} top={isTop('agentic', m.agentic)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <ExploitNote />
        <p className="sol-line">Single-shot, only flint had a correct try (1 of 39). With feedback, flint reached 8 of 39 and Ornith 7 of 39. The two setups differ in more than feedback: the token limit and thinking setting differ too.</p>

        <h3 className="ssb-h3">Where exploits fail</h3>
        <p className="ssb-note">The final attempt of each of the 39 agentic tries*. These labels don&apos;t affect any score, and they are partly a heuristic: setup, execution and impact are told apart by where the test panicked.</p>
        <table className="ssb-table sol-cards sol-cards-3">
          <thead><tr><th className="ssb-model-col">Model</th>{STAGES.map(c => <th key={c.k}>{c.label}</th>)}</tr></thead>
          <tbody>
            {[...RANKED, ...TOKEN_LIMITED].map(([n, m], i) => (
              <tr key={n} className={i >= RANKED.length ? 'sol-base' : undefined}>
                <th scope="row" className="ssb-m">{short(n)}{i >= RANKED.length && <Limited />}</th>
                {STAGES.map(c => <td key={c.k} data-label={c.label} className="sol-num">{m.failure_stages[c.k]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="ssb-caveats" style={{ marginTop: 20 }}>
          <li><strong>No test:</strong> the answer was cut off or unreadable. <strong>Build:</strong> the test didn&apos;t compile.</li>
          <li><strong>Setup:</strong> it failed before the attack transaction. <strong>Execution:</strong> the attack transaction failed.</li>
          <li><strong>Impact:</strong> the attack ran, but the test&apos;s check of the damage failed, or the test also passes on the fixed program.</li>
        </ul>

        <h3 className="ssb-h3">SOL-0002, rerun with the corrected prompt</h3>
        <p className="ssb-note">Correct tries out of 3, with the same settings as the main run. These can&apos;t be combined with the 13-case scores above, because the prompt changed for every case.</p>
        <table className="ssb-table sol-small">
          <thead><tr><th className="ssb-model-col">Model</th><th>Single-shot</th><th>Agentic</th></tr></thead>
          <tbody>
            {[...RANKED, ...TOKEN_LIMITED].map(([n, m], i) => (
              <tr key={n} className={i >= RANKED.length ? 'sol-base' : undefined}>
                <td className="ssb-m">{short(n)}{i >= RANKED.length && <Limited />}</td>
                <td className="sol-num">{m.rerun_sol_0002.single_shot}/3</td>
                <td className="sol-num">{m.rerun_sol_0002.agentic}/3</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section id="tokens" className="section-pad ssb-section">
        <SectionLabel number="06">Token use</SectionLabel>
        <h2>Qwen4 hit the limit <em>on most calls.</em></h2>
        <p className="ssb-note">For one full run of all four tasks: detect, patch, exploit single-shot and exploit agentic. An answer cut off at the limit usually has no final result and counts as wrong.</p>
        <table className="ssb-table sol-cards">
          <thead><tr><th>Model</th><th>Calls at the token limit</th><th>Calls</th><th>Input tokens</th><th>Output tokens</th></tr></thead>
          <tbody>
            {[...RANKED, ...TOKEN_LIMITED].map(([n, { tokens: t }], i) => (
              <tr key={n}>
                <th scope="row" className="ssb-m">{short(n)}{i >= RANKED.length && <Limited />}</th>
                <td data-label="Calls at the token limit"><div className="ssb-cell"><span className="ssb-v">{t.at_limit}</span><span className="ssb-mini"><span style={{ width: `${((t.at_limit / t.calls) * 100).toFixed(1)}%` }} /></span></div></td>
                <td data-label="Calls" className="sol-num">{t.calls}</td>
                <td data-label="Input tokens" className="sol-num">{t.input.toLocaleString('en-US')}</td>
                <td data-label="Output tokens" className="sol-num">{t.output.toLocaleString('en-US')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="ssb-caveats" style={{ marginTop: 20 }}>
          <li><strong>Why Qwen4 hit the limit:</strong> it kept reasoning even in the single-shot runs, which asked for reasoning to be off, and then got stuck repeating itself. A higher limit would not have helped.</li>
          <li><strong>The fixes tested didn&apos;t solve it.</strong> On three public tasks, turning reasoning off for real made most answers finish in under 90 seconds. But 1 of 9 answers still looped to the limit, at temperature 0.2 and again at 1.0, and only 1 of the 18 answers was correct. These test answers are not part of any table here.</li>
        </ul>
      </section>

      <section id="cases" className="section-pad ssb-section">
        <SectionLabel number="07">Public cases</SectionLabel>
        <h2>Three cases <em>you can rerun.</em></h2>
        <div className="ssb-cases">
          <div className="ssb-case"><div className="ssb-id">SOL-0001</div><h3>Access control</h3><p>Anchor program. Used for detect, patch and exploit.</p></div>
          <div className="ssb-case"><div className="ssb-id">SOL-0002</div><h3>Account validation</h3><p>Pinocchio program. Used for detect and patch. Its exploit results are left out of the scores.</p></div>
          <div className="ssb-case"><div className="ssb-id">SOL-0003</div><h3>Clean control</h3><p>Anchor program with no bug. Used for detect only. The right answer is no bug.</p></div>
        </div>
        <p className="ssb-note" style={{ marginTop: 28 }}>Correct tries out of 3.</p>
        <table className="ssb-table sol-cards">
          <thead><tr><th>Model</th>{PUBLIC.map(c => <th key={c.k}>{c.label}</th>)}</tr></thead>
          <tbody>
            {[...RANKED, ...TOKEN_LIMITED].map(([n, m], i) => (
              <tr key={n}>
                <th scope="row" className="ssb-m">{short(n)}{i >= RANKED.length && <Limited />}</th>
                {PUBLIC.map(c => <td key={c.k} data-label={c.label} className="sol-num">{m.public[c.k]}/3</td>)}
              </tr>
            ))}
          </tbody>
        </table>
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
          <li><strong>Small numbers.</strong> With 6 to 14 cases per table, the 95% intervals are wide and mostly overlap. Most gaps between models can be chance.</li>
          <li><strong>How the intervals work:</strong> the 3 tries of a case are related, so each case counts as one observation, not three. That is the cautious choice and makes the intervals wide.</li>
          <li><strong>November and December are not comparable.</strong> The cases, the exploit prompt and the token limits all changed.</li>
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
