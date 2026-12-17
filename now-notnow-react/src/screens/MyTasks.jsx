import { useState } from 'react';
import { Spark, Tick, Bolt, Mic } from '../components/Icons.jsx';
import Chips from '../components/Chips.jsx';
import { ENERGY, fitsEnergy } from '../data.js';

const MAX_NOW = 5; // bounded output: never more than 5 Now tasks

// Screen 6 / Tasks tab: everything you have, old and new, as Now and Not now.
// Each Now task says whether it fits your energy right now.
export default function MyTasks({ decisions, energy, done, onToggleDone, onMove, onAdd, onDelete }) {
  const [tab, setTab] = useState('now');
  const [menu, setMenu] = useState(null);
  const now = decisions.filter((d) => d.pick === 'now');
  const notNow = decisions.filter((d) => d.pick !== 'now');
  const nowFull = now.length >= MAX_NOW;
  const en = energy === null ? null : ENERGY[energy];

  // Tasks that fit today's energy come first.
  const nowSorted = [...now].sort((a, b) => fitsEnergy(b.step, energy) - fitsEnergy(a.step, energy));

  return (
    <>
      <div className="seg" role="tablist" aria-label="Task lists" data-n="1">
        <button role="tab" aria-selected={tab === 'now'} onClick={() => setTab('now')}>
          <Bolt />Now <span className="badge">{now.length}</span>
        </button>
        <button role="tab" aria-selected={tab === 'notnow'} onClick={() => setTab('notnow')}>
          Not now <span className="badge muted">{notNow.length}</span>
        </button>
      </div>

      {tab === 'now' ? (
        <>
          <p className="ready">{en ? <>Sorted for your <b>{en.label.toLowerCase()}</b> energy</> : 'Ready when you are'}</p>
          <div data-n="4">
            {nowSorted.slice(0, MAX_NOW).map((d, k) => {
              const isDone = Boolean(done[d.step.title]);
              const fits = fitsEnergy(d.step, energy);
              return (
                <div key={d.step.title} className={'task' + (isDone ? ' done' : '')}>
                  <button className="ck" aria-pressed={isDone} aria-label="Mark as done" onClick={() => onToggleDone(d.step.title)}>
                    {isDone && <Tick />}
                  </button>
                  <div>
                    <div className="tt">{d.step.title}</div>
                    <Chips step={d.step} />
                    {!isDone && en && (
                      <p className={'fit ' + (fits ? 'ok' : 'heavy')} {...(k === 0 ? { 'data-n': '2' } : {})}>
                        {fits ? 'Good match for your energy' : 'Heavier than your energy now. Fine to park it.'}
                      </p>
                    )}
                    <div className="row">
                      <p className="note" {...(k === 0 ? { 'data-n': '3' } : {})}>{isDone ? 'Well done!' : 'Waiting for you'}</p>
                      {!isDone && (
                        <div className="more">
                          <button className="more-b" aria-label={`More for ${d.step.title}`} aria-expanded={menu === d.step.title} onClick={() => setMenu(menu === d.step.title ? null : d.step.title)}>⋯</button>
                          {menu === d.step.title && (
                            <div className="more-m" role="menu">
                              <button role="menuitem" onClick={() => { onMove(d.step.title, 'notnow'); setMenu(null); }}>Move to Not now</button>
                              <button role="menuitem" className="danger" onClick={() => { onDelete(d.step.title); setMenu(null); }}>Delete task</button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            {now.length === 0 && <div className="hint"><Spark />Nothing for now. That's allowed.</div>}
            {now.length > MAX_NOW && <p className="note more">+{now.length - MAX_NOW} more in Now. Showing 5 keeps it light.</p>}
          </div>
        </>
      ) : (
        <>
          <p className="ready">Parked, not lost. No reminders unless you ask.</p>
          <div>
            {notNow.map((d) => (
              <div key={d.step.title} className="task parked">
                <span className="dot" aria-hidden="true" />
                <div>
                  <div className="tt">{d.step.title}</div>
                  <Chips step={d.step} />
                  <div className="row">
                    <p className="note">Whenever you're ready</p>
                    <button className="move to-now" disabled={nowFull} onClick={() => onMove(d.step.title, 'now')}>
                      <Bolt />Move to Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {notNow.length === 0 && <div className="hint"><Spark />Nothing parked. Everything is in Now.</div>}
            {nowFull && notNow.length > 0 && <p className="note">Now has 5 tasks. Finish or park one first.</p>}
          </div>
        </>
      )}

      <button className="add-step" onClick={onAdd}><Mic size={18} />Add a task</button>
    </>
  );
}
