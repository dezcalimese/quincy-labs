import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { BEST, DATA } from './data';

const rate = (r: { pct: number; n: number; of: number }) => `${r.pct}% (${r.n} of ${r.of})`;
export const alt = `Solana Sec Bench, ${DATA.edition}: Finding, fixing and proving are different skills. Best success rate per try: Find ${rate(BEST.find)}, Fix ${rate(BEST.fix)}, Prove ${rate(BEST.prove)} with test feedback, SOL-0002 left out. Small samples. Not a ranking.`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Site tokens from editorial.css and globals.css.
const bg = 'hsl(40, 20%, 98%)', ink = 'hsl(20, 20%, 8%)', muted = 'hsl(20, 10%, 45%)', line = 'hsl(40, 15%, 88%)';
const accent = 'hsl(185, 80%, 32%)';

const STATS = [
  { ...BEST.find, star: '', t: 'Find' },
  { ...BEST.fix, star: '', t: 'Fix' },
  { ...BEST.prove, star: '*', t: 'Prove (with feedback)' },
];

export default async function Image() {
  const font = (f: string) => readFile(join(process.cwd(), 'public/fonts/editorial', f));
  const [serif, serifItalic, sans, sansBold] = await Promise.all([font('font-5.ttf'), font('font-4.ttf'), font('font-0.ttf'), font('font-2.ttf')]);
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: bg, color: ink, padding: '56px 72px', fontFamily: 'DM Sans' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: muted }}>
          <span style={{ display: 'flex' }}><span style={{ color: accent, marginRight: 16 }}>01</span>{`SOLANA SEC BENCH · ${DATA.edition.toUpperCase()}`}</span>
          <span>QUINCY LABS</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', fontFamily: 'DM Serif Display', fontSize: 76, lineHeight: 1.06, letterSpacing: -3, marginTop: 40 }}>
          <span>Finding, fixing and proving</span>
          <span style={{ display: 'flex' }}>are&nbsp;<span style={{ fontStyle: 'italic', color: accent }}>different skills.</span></span>
        </div>
        <div style={{ display: 'flex', marginTop: 'auto', borderTop: `2px solid ${ink}` }}>
          {STATS.map((s, i) => (
            <div key={s.t} style={{ display: 'flex', flexDirection: 'column', flex: 1, paddingTop: 22, paddingLeft: i ? 28 : 0, borderLeft: i ? `1px solid ${line}` : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', fontFamily: 'DM Serif Display', fontSize: 80, lineHeight: 1, color: ink }}>
                {`${s.pct}%`}<span style={{ fontSize: 36, color: muted, marginLeft: 10 }}>{`${s.n} of ${s.of}${s.star}`}</span>
              </div>
              <div style={{ fontSize: 24, fontWeight: 600, marginTop: 10 }}>{s.t}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, color: muted, marginTop: 30 }}>
          <span>Best success rate per try, by any one model. Small samples. Not a ranking.</span>
          <span>* SOL-0002 left out</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'DM Serif Display', data: serif, style: 'normal', weight: 400 },
        { name: 'DM Serif Display', data: serifItalic, style: 'italic', weight: 400 },
        { name: 'DM Sans', data: sans, style: 'normal', weight: 400 },
        { name: 'DM Sans', data: sansBold, style: 'normal', weight: 600 },
      ],
    },
  );
}
