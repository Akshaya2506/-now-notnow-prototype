import { useEffect, useRef, useState } from 'react';
import { ENERGY, TASK_PROMPT, VOICE_TRANSCRIPT, PHOTO_LINES, PHOTO_TEXT } from '../data.js';
import { Spark, Arrow, Tick, Chevron, Mic, Camera, Pencil, Trash } from '../components/Icons.jsx';
import { ConfidenceChip } from '../components/Chips.jsx';

const TIMES = [5, 10, 15, 20, 30, 45, 60];
const nextTime = (m) => TIMES[(TIMES.indexOf(m) + 1) % TIMES.length] ?? 10;

// Inline form to add a step by hand.
function AddStepForm({ onAdd, onCancel }) {
  const [title, setTitle] = useState('');
  const [mins, setMins] = useState(10);
  const [energy, setEnergy] = useState('Low');
  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({ title: title.trim(), mins, energy });
  };
  return (
    <form className="addf" onSubmit={submit}>
      <input autoFocus className="addf-in" placeholder="e.g. Water the plants" aria-label="New step" value={title} onChange={(e) => setTitle(e.target.value)} />
      <div className="addf-row">
        <button type="button" className="c" onClick={() => setMins(nextTime(mins))} aria-label={`Time ${mins} minutes, tap to change`}>{mins} min</button>
        <button type="button" className={'c ' + (energy === 'Low' ? 'low' : 'med')} onClick={() => setEnergy(energy === 'Low' ? 'Medium' : 'Low')} aria-label={`${energy} energy, tap to change`}>{energy}</button>
        <span className="addf-sp" />
        <button type="button" className="addf-x" onClick={onCancel}>Cancel</button>
        <button type="submit" className="addf-ok" disabled={!title.trim()}>Add</button>
      </div>
    </form>
  );
}

// Voice comes first: it is the default and the lowest-effort way in.
const MODES = [
  ['voice', 'Speak', Mic],
  ['type', 'Type', Pencil],
  ['photo', 'Photo', Camera],
];

// Screen 4: get the messy task out (speak by default, or type / photo), check what the AI
// heard or read, let it break the task down, then keep / drop / rename steps.
export default function AddTask({ initialMode = 'voice', initialText = '', autoListen = false, status, steps, keep, energy, onBreakDown, onToggleKeep, onRename, onEdit, onAdd, onDelete, onRestore }) {
  const [adding, setAdding] = useState(false);
  const [removed, setRemoved] = useState(null); // last deleted step, for Undo
  const [mode, setMode] = useState(initialMode);
  const [text, setText] = useState(initialMode === 'type' ? initialText || TASK_PROMPT : '');
  const [phase, setPhase] = useState('idle'); // voice: idle | listening | done; photo: idle | reading | done
  const [heard, setHeard] = useState('');
  const [showWhy, setShowWhy] = useState(false);
  const timers = useRef([]);

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => clearTimers, []);

  const switchMode = (m) => {
    clearTimers();
    setMode(m);
    setPhase('idle');
    setHeard('');
    setText(m === 'type' ? TASK_PROMPT : '');
  };

  // Simulated speech-to-text: the transcript appears word by word.
  const startListening = () => {
    setPhase('listening');
    const words = VOICE_TRANSCRIPT.split(' ');
    words.forEach((_, i) => {
      timers.current.push(setTimeout(() => setHeard(words.slice(0, i + 1).join(' ')), 250 + i * 160));
    });
    timers.current.push(setTimeout(() => { setPhase('done'); setText(VOICE_TRANSCRIPT); }, 450 + words.length * 160));
  };

  // Simulated text reading from a photo of a handwritten note.
  const readPhoto = () => {
    setPhase('reading');
    timers.current.push(setTimeout(() => { setPhase('done'); setText(PHOTO_TEXT); }, 1300));
  };

  // Tapped the mic on Home: start listening straight away, no second tap.
  useEffect(() => {
    if (autoListen && initialMode === 'voice' && status === 'idle') startListening();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ready = mode === 'type' || phase === 'done';

  return (
    <>
      {status === 'idle' && (
        <div className="modes" role="tablist" aria-label="How do you want to add it?" data-n="4">
          {MODES.map(([id, label, Icon]) => (
            <button key={id} role="tab" aria-selected={mode === id} onClick={() => switchMode(id)}>
              <Icon />{label}
            </button>
          ))}
        </div>
      )}

      <p className="lbl">What's on your mind?</p>

      {status === 'idle' && mode === 'voice' && phase !== 'done' && (
        <div className="voice">
          <button
            className={'mic' + (phase === 'listening' ? ' on' : '')}
            aria-label={phase === 'listening' ? 'Listening' : 'Tap to speak'}
            onClick={phase === 'idle' ? startListening : undefined}
          >
            <Mic size={30} />
          </button>
          {phase === 'idle' && <p className="note">Tap and say it however it comes out. Rambling is fine.</p>}
          {phase === 'listening' && (
            <>
              <div className="wave" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ animationDelay: i * 0.07 + 's' }} />)}</div>
              <p className="heard">"{heard}"</p>
            </>
          )}
        </div>
      )}

      {status === 'idle' && mode === 'photo' && phase === 'idle' && (
        <div className="photo-pick">
          <p className="note">Snap your to-do list, a sticky note or a whiteboard.</p>
          <div className="photos">
            <button className="ph-btn" onClick={readPhoto} aria-label="Use photo of handwritten sticky note">
              <span className="sticky" aria-hidden="true">
                <span>flat before mum Sat!!</span><span>laundry + sheets</span><span>groceries</span>
              </span>
              <small>Sticky note · today</small>
            </button>
            <button className="ph-btn cam" onClick={readPhoto} aria-label="Take a photo (uses the sample note in this prototype)">
              <Camera size={26} /><small>Take a photo</small>
            </button>
          </div>
        </div>
      )}

      {status === 'idle' && mode === 'photo' && phase === 'reading' && (
        <div className="think" role="status"><i /><i /><i /> Reading your note…</div>
      )}

      {status === 'idle' && mode === 'photo' && phase === 'done' && (
        <div className="read" data-n="4">
          <span className="sticky sm" aria-hidden="true"><span>flat before mum Sat!!</span><span>laundry + sheets</span><span>groceries</span></span>
          <div>
            <p className="read-h">Here's what I read</p>
            {PHOTO_LINES.map((line, i) => (
              <div key={i} className="read-l">
                {line.map((t, j) => <span key={j} className={t.unsure ? 'unsure' : ''} title={t.unsure ? 'Not sure I read this right' : undefined}>{t.w} </span>)}
              </div>
            ))}
            <p className="read-n"><span className="unsure">highlighted</span> = not sure I read it right</p>
          </div>
        </div>
      )}

      {(mode === 'type' || phase === 'done' || status !== 'idle') && (
        <>
          {mode !== 'type' && status === 'idle' && <p className="check">Check what I {mode === 'voice' ? 'heard' : 'read'}. Fix anything before I break it down.</p>}
          <textarea aria-label="Task" value={text} onChange={(e) => setText(e.target.value)} />
        </>
      )}

      {status === 'idle' && ready && (
        <>
          <button className="ai" onClick={onBreakDown}><Spark />Break it down with AI</button>
          {mode === 'type' && <p className="note">Type it however it comes out. No need to be tidy.</p>}
        </>
      )}

      {status === 'loading' && (
        <div className="think" role="status"><i /><i /><i /> Breaking it into small steps…</div>
      )}

      {status === 'ready' && (
        <>
          <p className="lbl"><Arrow /> Suggested steps</p>
          <div data-n="1">
            {steps.map((s, k) => (
              <div key={s.title + k} className={'task del-row' + (keep[k] ? '' : ' off')}>
                <button className="ck" aria-pressed={keep[k]} aria-label={(keep[k] ? 'Drop ' : 'Keep ') + 'step'} onClick={() => onToggleKeep(k)}>
                  {keep[k] && <Tick />}
                </button>
                <div>
                  <input
                    className="tt"
                    aria-label={'Rename step ' + (k + 1)}
                    value={s.title}
                    onChange={(e) => onRename(k, e.target.value)}
                  />
                  <p className="meta meta-edit">
                    <button className="m-edit" onClick={() => onEdit(k, { mins: nextTime(s.mins) })} aria-label={`${s.mins} minutes, tap to change`}>{s.mins} min</button>
                    <i className="sep" aria-hidden="true">·</i>
                    <button className={'m-edit en-dot ' + (s.energy === 'Low' ? 'low' : 'med')} onClick={() => onEdit(k, { energy: s.energy === 'Low' ? 'Medium' : 'Low' })} aria-label={`${s.energy} energy, tap to change`}>{s.energy} energy</button>
                    <span className={'conf conf-line ' + s.confidence}><ConfidenceChip confidence={s.confidence} /></span>
                  </p>
                </div>
                <button className="del" aria-label={`Delete step: ${s.title}`} onClick={() => { setRemoved({ k, step: s, kept: keep[k] }); onDelete(k); }}>
                  <Trash />
                </button>
              </div>
            ))}
          </div>
          {removed && (
            <div className="undo-toast" role="status">
              <span>Step deleted</span>
              <button onClick={() => { onRestore(removed.k, removed.step, removed.kept); setRemoved(null); }}>Undo</button>
            </div>
          )}
          {adding ? (
            <AddStepForm onAdd={(st) => { onAdd(st); setAdding(false); }} onCancel={() => setAdding(false)} />
          ) : (
            <button className="add-step" onClick={() => setAdding(true)} data-n="3"><span aria-hidden="true">+</span>Add a step</button>
          )}
          <button className="lnk" data-n="2" aria-expanded={showWhy} onClick={() => setShowWhy((v) => !v)}>
            <Chevron /> Why these steps?
          </button>
          {showWhy && (
            <div className="hint">
              <Spark />
              <span>
                I split "sort out the flat" into steps of 20 minutes or less, easiest first.{' '}
                {energy === null ? "You haven't set your energy, so I kept it gentle." : <>You said <b>{ENERGY[energy].label}</b>, so I matched the plan to that.</>}{' '}
                Times are estimates; change anything that looks wrong.
              </span>
            </div>
          )}
          <p className="note">You're in charge. Tap a name, time or energy (underlined) to change it, the bin to delete a step, or add your own.</p>
        </>
      )}
    </>
  );
}
