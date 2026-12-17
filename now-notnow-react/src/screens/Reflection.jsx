import { WEEK } from '../data.js';
import { Spark, BoltLg, Moon } from '../components/Icons.jsx';

// Smooth curve through points (Catmull-Rom converted to cubic Bézier).
function smoothPath(pts) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}

// You and the AI as two overlapping circles: overlap = agreed, left = your own call.
function Venn({ agreed, own }) {
  return (
    <svg viewBox="0 0 300 150" className="venn" role="img" aria-label={`You and the AI agreed on ${agreed} tasks. You made your own call on ${own}.`}>
      <defs>
        <clipPath id="vclip"><circle cx="185" cy="75" r="62" /></clipPath>
      </defs>
      <circle cx="115" cy="75" r="62" fill="#D6F1EF" />
      <circle cx="185" cy="75" r="62" fill="#ECE8FD" />
      <circle cx="115" cy="75" r="62" fill="#9FDCD9" clipPath="url(#vclip)" />
      <text x="82" y="70" className="v-n" textAnchor="middle">{own}</text>
      <text x="82" y="92" className="v-l" textAnchor="middle">your call</text>
      <text x="150" y="70" className="v-n" textAnchor="middle">{agreed}</text>
      <text x="150" y="92" className="v-l" textAnchor="middle">agreed</text>
      <text x="76" y="20" className="v-t">You</text>
      <text x="212" y="20" className="v-t">AI</text>
      <g transform="translate(206 58)" className="v-ai"><path d="M10 3.5l1.7 4.6 4.6 1.7-4.6 1.7L10 16.1l-1.7-4.6L3.7 9.8l4.6-1.7z" fill="none" stroke="#7B6BE0" strokeWidth="1.8" strokeLinejoin="round" /></g>
    </svg>
  );
}

// Screen 7: Statistics. Illustrated, calm, no scores or red.
export default function Reflection({ decisions }) {
  const agreed = decisions.filter((d) => !d.step.mine && d.first === d.step.ai).length;
  const own = decisions.length - agreed;
  const now = decisions.filter((d) => d.pick === 'now').length;
  const notNow = decisions.length - now;

  // Week chart geometry
  const W = 300, H = 120, pad = 14;
  const max = Math.max(...WEEK.map((w) => w.done));
  const pts = WEEK.map((w, i) => [pad + (i * (W - pad * 2)) / (WEEK.length - 1), H - pad - (w.done / max) * (H - pad * 2.4)]);
  const best = WEEK.reduce((b, w, i) => (w.done > WEEK[b].done ? i : b), 0);
  const line = smoothPath(pts);

  // Now / Not now ring
  const C = 2 * Math.PI * 30;
  const nowFrac = decisions.length ? now / decisions.length : 0;

  return (
    <div className="stats">
      <div className="st-card" data-n="1">
        <p className="st-h">You and the AI today</p>
        {decisions.length ? (
          <>
            <Venn agreed={agreed} own={own} />
            <p className="st-cap">{own ? 'You made your own call when it mattered. The AI learns your rhythm from it.' : 'You matched every time. Keep making your own call first.'}</p>
          </>
        ) : (
          <p className="st-cap">Sort a few tasks and you'll see how you and the AI worked together.</p>
        )}
      </div>

      <div className="st-card" data-n="3">
        <div className="st-row"><p className="st-h">This week</p><span className="st-tag">sample data</span></div>
        <svg viewBox={`0 0 ${W} ${H + 18}`} className="wk" role="img" aria-label="Tasks done each day this week">
          <defs>
            <linearGradient id="wkfill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#1BA8A6" stopOpacity=".22" />
              <stop offset="1" stopColor="#1BA8A6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${line} L${pts[pts.length - 1][0]},${H} L${pts[0][0]},${H} Z`} fill="url(#wkfill)" />
          <path d={line} fill="none" stroke="#1BA8A6" strokeWidth="3" strokeLinecap="round" className="wk-line" />
          {pts.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={i === best ? 6 : 4} fill={i === best ? '#1BA8A6' : '#fff'} stroke="#1BA8A6" strokeWidth="2.5" />
              <text x={x} y={H + 14} textAnchor="middle" className="wk-d">{WEEK[i].d}</text>
            </g>
          ))}
        </svg>
        <div className="st-insight"><Spark /><span>Thursday felt good. Saturday was gentler, and that's okay.</span></div>
      </div>

      <div className="st-tiles">
        <div className="st-tile" data-n="2">
          <svg viewBox="0 0 80 80" className="st-ring" aria-hidden="true">
            <circle cx="40" cy="40" r="30" fill="none" stroke="#ECE8FD" strokeWidth="10" />
            {nowFrac > 0 && <circle cx="40" cy="40" r="30" fill="none" stroke="#1BA8A6" strokeWidth="10" strokeLinecap="round"
              strokeDasharray={`${nowFrac * C} ${C}`} transform="rotate(-90 40 40)" className="ring-arc" />}
          </svg>
          <div className="st-split">
            <span><BoltLg size={13} />{now} Now</span>
            <span className="nn"><Moon size={13} />{notNow} parked</span>
          </div>
        </div>
        <div className="st-tile">
          <div className="energy-wave" aria-hidden="true">
            {WEEK.map((w, i) => <i key={i} style={{ height: w.energy * 0.55 + 'px', animationDelay: i * 0.06 + 's' }} />)}
          </div>
          <div className="st-split"><span className="en">Energy this week</span><span className="sub2">ups and downs are normal</span></div>
        </div>
      </div>
    </div>
  );
}
