import { useEffect, useRef, useState } from 'react';
import { OVERRULE_REASONS } from '../data.js';
import { Spark, Undo, Moon, BoltLg, Clock } from '../components/Icons.jsx';
import { ConfidenceChip } from '../components/Chips.jsx';

const THRESHOLD = 90; // px of drag needed to count as a decision
const FLING_MS = 280;

const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// One task card. Big icon, one line of meta, nothing else competing for attention.
function TaskCard({ step, aiFirst }) {
  return (
    <>
      <div className={'tc-band ' + (step.energy === 'Low' ? 'low' : 'med')} />
      <div className="tc-icon" aria-hidden="true">{step.icon}</div>
      <div className="tc-title">{step.title}</div>
      <div className="tc-meta">
        <span><Clock />{step.mins} min</span>
        <span className={'tc-en ' + (step.energy === 'Low' ? 'low' : 'med')}>{step.energy} energy</span>
      </div>
      {aiFirst && !step.mine && (
        <div className="ai-peek"><Spark />AI says {step.ai === 'now' ? 'Now' : 'Not now'} <ConfidenceChip confidence={step.confidence} /></div>
      )}
    </>
  );
}

// Screen 5: swipe to sort. Swipe only, no buttons: one gesture per decision.
// Keyboard users can use the arrow keys on the focused card. Right = Now, left = Not now (rest, not failure).
// Think first: the AI's view stays hidden until the person has swiped.
export default function SortTasks({ steps, index, decisions, aiFirst, onDecide, onReason, onUndo, onToggleAiFirst }) {
  const total = steps.length;
  const step = steps[index];
  const last = index > 0 ? decisions[index - 1] : null;

  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [leaving, setLeaving] = useState(null);
  const start = useRef(null);

  useEffect(() => { setDx(0); setLeaving(null); }, [index]);

  const decide = (pick) => {
    if (leaving || !step) return;
    setLeaving(pick);
    if (navigator.vibrate) navigator.vibrate(8);
    setTimeout(() => onDecide(pick), reduceMotion() ? 0 : FLING_MS);
  };

  const onPointerDown = (e) => {
    if (leaving) return;
    start.current = { x: e.clientX, t: performance.now() };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (dragging && start.current) setDx(e.clientX - start.current.x);
  };
  const onPointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    const velocity = Math.abs(dx) / Math.max(performance.now() - start.current.t, 1);
    if (dx > THRESHOLD || (dx > 30 && velocity > 0.6)) decide('now');
    else if (dx < -THRESHOLD || (dx < -30 && velocity > 0.6)) decide('notnow');
    else setDx(0);
    start.current = null;
  };
  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') decide('now');
    if (e.key === 'ArrowLeft') decide('notnow');
  };

  const x = leaving ? (leaving === 'now' ? 520 : -520) : dx;
  const pull = Math.min(Math.abs(x) / THRESHOLD, 1);
  const side = x > 8 ? 'now' : x < -8 ? 'notnow' : '';
  const style = {
    transform: `translateX(${x}px) rotate(${x / 20}deg)`,
    transition: dragging ? 'none' : `transform ${FLING_MS}ms cubic-bezier(.2,.8,.2,1)`,
  };
  const agreed = last && !last.step.mine && last.first === last.step.ai;

  return (
    <>
      <div className="deck-head">
        <div className="dots" aria-label={`Card ${Math.min(index + 1, total)} of ${total}`}>
          {steps.map((s, k) => (
            <i key={k} className={k < index ? (decisions[k]?.first === 'now' ? 'd-now' : 'd-not') : k === index ? 'd-here' : ''} />
          ))}
        </div>
        <button className="undo2" onClick={onUndo} disabled={index === 0} aria-label="Undo last swipe"><Undo size={15} />Undo</button>
      </div>

      {step ? (
        <div className={'deck2 ' + side} style={{ '--pull': pull }} data-n="1">
          <div className="deck-glow" aria-hidden="true" />
          {[2, 1].map((o) =>
            steps[index + o] ? (
              <div key={'u' + (index + o)} className={'card2 under u' + o} aria-hidden="true">
                <TaskCard step={steps[index + o]} />
              </div>
            ) : null
          )}
          <div
            key={'c' + index}
            className="card2 top"
            style={style}
            tabIndex={0}
            role="group"
            aria-label={`${step.title}, ${step.mins} minutes, ${step.energy} energy. Swipe right for Now, left for Not now, or use the arrow keys.`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={onKeyDown}
          >
            <span className="stamp2 now" style={{ opacity: x > 0 ? pull : 0 }}><BoltLg size={18} />NOW</span>
            <span className="stamp2 notnow" style={{ opacity: x < 0 ? pull : 0 }}><Moon size={18} />NOT NOW</span>
            <TaskCard step={step} aiFirst={aiFirst} />
          </div>
        </div>
      ) : (
        <div className="deck-done2">
          <div className="sparkles" aria-hidden="true"><i /><i /><i /><i /><i /></div>
          <span className="done-ic" aria-hidden="true">✓</span>
          <b>All sorted</b>
          <p>That's the hard part done.</p>
        </div>
      )}

      {step && (
        <div className="swipe-hint" aria-hidden="true">
          <span className="sh-not"><Moon size={16} />Not now</span>
          <span className="sh-mid">swipe</span>
          <span className="sh-now">Now<BoltLg size={15} /></span>
        </div>
      )}

      {last && step && (
        <div key={'cmp' + index} className={'compare2 ' + (agreed || last.step.mine ? 'ok' : 'diff')} data-n="2" aria-live="polite">
          <span className="cmp-ic" aria-hidden="true">{last.step.icon}</span>
          <div className="cmp-body">
            <div className="cmp-h">
              {last.step.mine
                ? 'Your own step. No AI view needed.'
                : agreed ? 'AI agreed' : `AI would say ${last.step.ai === 'now' ? 'Now' : 'Not now'}. Your call stands.`}
            </div>
            {!agreed && !last.step.mine && (
              <div className="rs" aria-label="Tell the AI why (optional)">
                {OVERRULE_REASONS.map((r) => (
                  <button key={r} aria-pressed={last.reason === r} onClick={() => onReason(index - 1, r)}>{r}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {step && (
        <div className="tg" data-n="3">
          <span id="aifirst-label">Show AI's take first</span>
          <button className="sw" role="switch" aria-checked={aiFirst} aria-labelledby="aifirst-label" onClick={onToggleAiFirst} />
        </div>
      )}
    </>
  );
}
