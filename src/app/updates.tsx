import { RELAY_URL } from '@/lib/relay';
import { BEST } from './research/solana-sec-bench/data';
import { Arrow } from './shared';

const RATES = [
  { label: 'Find', ...BEST.find },
  { label: 'Fix', ...BEST.fix },
  { label: 'Prove*', ...BEST.prove },
];

/** Home page announcements, newest first. Remove an article when it is no longer news. */
export function Updates() {
  return (
    <section className="updates section-pad" id="updates" aria-label="Recent updates">
      <article className="update">
        <div>
          <span className="eyebrow">ANNOUNCEMENT / DECEMBER 2026</span>
          <h2>
            Meet <em>Relay.</em>
          </h2>
        </div>
        <div>
          <p>Relay builds replayable worlds to test AI agents. Change one decision, run it again, and see how the outcome moves.</p>
          <a className="text-link" href={RELAY_URL}>
            Visit Relay <Arrow />
          </a>
        </div>
      </article>
      <article className="update">
        <div>
          <span className="eyebrow">NEW RESULTS / DECEMBER 2026</span>
          <h2>
            Solana <em>Sec Bench.</em>
          </h2>
        </div>
        <div>
          <p>Five local models, 20 Solana program security cases. Finding, fixing and proving a bug are different skills.</p>
          <dl className="update-rates">
            {RATES.map(rate => (
              <div key={rate.label}>
                <dt>{rate.label}</dt>
                <dd>{rate.pct}%</dd>
              </div>
            ))}
          </dl>
          <p className="update-note">
            Best success rate per try on each task, by any one model. Small samples, not a ranking. *Leaves out one case whose prompt gave away the
            solution.
          </p>
          <a className="text-link" href="/research/solana-sec-bench">
            See the results <Arrow />
          </a>
        </div>
      </article>
    </section>
  );
}
