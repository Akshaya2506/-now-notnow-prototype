import { useEffect, useRef, useState } from 'react';
import { ENERGY, fitsEnergy } from '../data.js';
import { Face, Logo, Mic } from '../components/Icons.jsx';

const SPOKEN = "Hey Alex. What's one thing on your mind? Just say it however it comes out.";
const FOCUS_SECONDS = 120;

// Speak with the device's own voice (Web Speech API). Returns false if unavailable.
function speak(text, onEnd) {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return false;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.92;
  u.onend = onEnd;
  u.onerror = onEnd;
  synth.speak(u);
  return true;
}

// Greeting follows the real time of day, so it feels alive and stays honest.
function partOfDay(d = new Date()) {
  const h = d.getHours();
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
}
const DATE_FMT = { weekday: 'long', day: 'numeric', month: 'long' };

// ONE next step: open Now tasks that fit today's energy first, then the shortest.
function pickNext(tasks, energy, done) {
  const open = tasks.filter((d) => d.pick === 'now' && !done[d.step.title]);
  open.sort((a, b) => (fitsEnergy(b.step, energy) - fitsEnergy(a.step, energy)) || a.step.mins - b.step.mins);
  return open[0] || null;
}

// Words appear one by one as the AI "speaks", like live captions.
function Caption({ text, live }) {
  const words = text.split(' ');
  const [n, setN] = useState(live ? 0 : words.length);
  useEffect(() => {
    if (!live) { setN(words.length); return undefined; }
    setN(0);
    const t = setInterval(() => setN((k) => (k >= words.length ? k : k + 1)), 170);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, live]);
  return (
    <p className="cap-live" aria-live="polite">
      {words.map((w, i) => <span key={i} className={i < n ? 'in' : ''}>{w} </span>)}
    </p>
  );
}

// "Just 2 minutes": starting is the hardest part, so the ask is tiny.
function Focus({ task, onDone, onClose }) {
  const [left, setLeft] = useState(FOCUS_SECONDS);
  useEffect(() => {
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  const C = 2 * Math.PI * 54;
  return (
    <div className="focus" role="dialog" aria-label="Two-minute start">
      <p className="fo-h">Just 2 minutes</p>
      <p className="fo-t">{task.step.icon} {task.step.title}</p>
      <svg viewBox="0 0 128 128" className="fo-ring" aria-hidden="true">
        <circle cx="64" cy="64" r="54" fill="none" stroke="rgba(27,168,166,.15)" strokeWidth="10" />
        <circle cx="64" cy="64" r="54" fill="none" stroke="#1BA8A6" strokeWidth="10" strokeLinecap="round"
          strokeDasharray={`${(left / FOCUS_SECONDS) * C} ${C}`} transform="rotate(-90 64 64)" style={{ transition: 'stroke-dasharray 1s linear' }} />
        <text x="64" y="72" textAnchor="middle" className="fo-n">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</text>
      </svg>
      <p className="fo-s">{left ? 'Start, and stop whenever you like. Starting is the win.' : 'Two minutes done. Keep going or stop here, both are fine.'}</p>
      <div className="fo-a">
        <button className="ghost" onClick={onClose}>Stop for now</button>
        <button className="pri" onClick={onDone}>I did it</button>
      </div>
    </div>
  );
}

// Screen 2: Home, designed for neurodivergent people: one main action, left-aligned text,
// nothing hidden off-screen, a still background. The Now/NotNow icon is the voice nudge.
// The background colour follows your energy.
export default function Home({ energy, onEnergy, voiceNudge, onCapture, tasks = [], done = {}, onDone }) {
  const [speaking, setSpeaking] = useState(false);
  const [picking, setPicking] = useState(false);
  const [reply, setReply] = useState(null);
  const [skipped, setSkipped] = useState([]);
  const [showWhy, setShowWhy] = useState(false);
  const [focus, setFocus] = useState(null);
  const fallback = useRef(null);
  const e = energy === null ? null : ENERGY[energy];

  const pool = tasks.filter((t) => !skipped.includes(t.step.title));
  const next = pickNext(pool, energy, done);
  const second = next ? pickNext(pool.filter((t) => t !== next), energy, done) : null;

  const stop = () => { window.speechSynthesis?.cancel(); clearTimeout(fallback.current); setSpeaking(false); };
  const play = (text) => {
    setSpeaking(true);
    const end = () => setSpeaking(false);
    clearTimeout(fallback.current);
    if (!speak(text, end)) fallback.current = setTimeout(end, Math.max(2400, text.split(' ').length * 260));
    else fallback.current = setTimeout(end, 12000);
  };

  useEffect(() => {
    if (voiceNudge) { const t = setTimeout(() => play(SPOKEN), 500); return () => { clearTimeout(t); stop(); }; }
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Quick prompts, answered in short, kind language (scripted in this prototype).
  const ask = (kind) => {
    stop();
    let r;
    if (kind === 'overwhelmed') {
      r = {
        q: "I'm overwhelmed",
        a: next
          ? `That's okay. Let's shrink today to one thing: ${next.step.title.toLowerCase()}. About ${next.step.mins} minutes. Everything else can wait.`
          : "That's okay. Nothing needs doing right now. Rest counts too.",
      };
    } else {
      r = {
        q: `Plan my ${partOfDay()}`,
        a: next
          ? `With ${e ? e.label.toLowerCase() : 'your'} energy, start with ${next.step.title.toLowerCase()}${second ? `, then ${second.step.title.toLowerCase()}` : ''}. About ${next.step.mins + (second ? second.step.mins : 0)} minutes, with a break in between.`
          : "Your Now list is clear. Tell me what's on your mind and I'll break it down.",
      };
    }
    setReply(r);
    if (voiceNudge) play(r.a);
    else { setSpeaking(true); fallback.current = setTimeout(() => setSpeaking(false), r.a.split(' ').length * 170 + 300); }
  };

  if (focus) {
    return <Focus task={focus} onClose={() => setFocus(null)} onDone={() => { onDone?.(focus.step.title); setFocus(null); }} />;
  }

  const said = reply ? reply.a : "Hey Alex. What's one thing on your mind?";

  return (
    <div className="hc">
      <div className="hc-top">
        <div>
          <p className="hc-date">{new Date().toLocaleDateString('en-GB', DATE_FMT)}</p>
          <p className="hc-hi">{partOfDay().replace(/^./, (c) => c.toUpperCase())}, Alex</p>
        </div>
        <button className={'hc-en' + (e ? '' : ' unset')} onClick={() => setPicking((v) => !v)} aria-expanded={picking} aria-label={e ? `${e.label} energy. Tap to update` : 'Set your energy (optional)'} data-n="5">
          {e ? <><Face mood={energy} size={16} />{e.label}</> : <>+ Energy</>}
        </button>
      </div>

      {picking && (
        <div className="en-pick" role="group" aria-label="How's your energy now?">
          <p>How's your energy now?</p>
          <div className="en-opts">
            {ENERGY.map((x, k) => (
              <button key={x.label} aria-pressed={energy === k} onClick={() => { onEnergy(k); setPicking(false); }}>
                <Face mood={k} size={26} />{x.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* The Now/NotNow icon is the voice nudge: it speaks, with the words shown beside it. */}
      <div className={'hc-nudge' + (speaking ? ' talk' : '')} data-n="2">
        <button className="hc-logo" onClick={speaking ? stop : () => play(reply ? reply.a : SPOKEN)} aria-label={speaking ? 'Stop speaking' : 'Hear it again'}>
          <Logo size={52} />
          <span className="hc-wave" aria-hidden="true"><i /><i /><i /></span>
        </button>
        <div className="hc-msg">
          <p className="hc-who">{speaking ? 'Now/NotNow is speaking…' : 'Now/NotNow'}</p>
          {reply && <p className="hc-you">You: {reply.q}</p>}
          <Caption text={said} live={speaking} />
          {reply && <button className="hc-done" onClick={() => { stop(); setReply(null); }}>Done</button>}
        </div>
      </div>

      <button className="hc-talk" onClick={() => { stop(); onCapture('voice'); }} data-n="1">
        <Mic size={22} />Tap to talk
      </button>
      <p className="hc-alt">
        or <button onClick={() => { stop(); onCapture('type'); }}>type</button> · <button onClick={() => { stop(); onCapture('photo'); }}>add a photo</button>
      </p>

      <div className="hc-quick">
        {/* The lifeline: softer and distinct, so it's easy to find on a hard day. */}
        <button className="q-soft" onClick={() => ask('overwhelmed')}>I'm overwhelmed</button>
        <button onClick={() => ask('plan')}>Plan my {partOfDay()}</button>
      </div>

      <p className="hc-label">A small win</p>
      {next ? (
        <div className="hc-next" data-n="4">
          <span className="nu-ic" aria-hidden="true">{next.step.icon}</span>
          <div className="nu-t">
            <b>{next.step.title}</b>
            <small>{next.step.mins} min · {next.step.energy} energy</small>
            {showWhy && <em>Short, {fitsEnergy(next.step, energy) ? 'fits your energy' : 'the lightest on your list'}, already in Now. Just a suggestion.</em>}
          </div>
          <div className="hc-next-a">
            <button className="nu-go" onClick={() => { stop(); setFocus(next); }}>Start</button>
            <div className="hc-next-s">
              <button onClick={() => setShowWhy((v) => !v)} aria-expanded={showWhy}>Why?</button>
              <button onClick={() => setSkipped((s) => [...s, next.step.title])}>Skip</button>
            </div>
          </div>
        </div>
      ) : (
        <div className="hc-next clear">Your Now list is clear. Nice.</div>
      )}
    </div>
  );
}
