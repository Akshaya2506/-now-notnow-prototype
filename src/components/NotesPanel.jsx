import { NOTES } from '../data.js';

// Side panel: intro, controls and the HCI notes for the current screen.
export default function NotesPanel({ screen, annotate, onToggleAnnotate, onRestart }) {
  const { name, items } = NOTES[screen];
  return (
    <section className="side">
      <p className="tag">React prototype · AI layer for Now/NotNow · Lalitha Akshaya Sankar</p>
      <h1>AI suggests. <b>You decide.</b></h1>
      <p className="lead">
        Built in the Now/NotNow design system. The AI breaks a vague task into small steps and gives its view on
        what to do now. It's designed for <b>calibrated trust</b>: it shows how sure it is, asks you to think
        first, and never makes the call for you.
      </p>
      <div className="ctl">
        <button className="annB" aria-pressed={annotate} onClick={onToggleAnnotate}>
          {annotate ? 'Hide HCI notes' : 'Show HCI notes'}
        </button>
        <button onClick={onRestart}>Restart</button>
      </div>
      <p className="scrn">Screen {screen + 1} of {NOTES.length} · {name}</p>
      <div className="notes">
        {items.map(([title, text], k) => (
          <div className="nt" key={title}>
            <i>{k + 1}</i>
            <div><b>{title}</b><p>{text}</p></div>
          </div>
        ))}
      </div>
      <p className="disc">
        Concept prototype. The AI replies are scripted for demo purposes and this AI layer has not been tested with
        users yet. Earlier Now/NotNow research and beta results are in the case study.
      </p>
    </section>
  );
}
