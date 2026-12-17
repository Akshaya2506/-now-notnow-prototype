import { useState } from 'react';
import { Logo } from '../components/Icons.jsx';
import { clock } from '../components/PhoneShell.jsx';

// Screen 1: a gentle lock-screen nudge for days when even opening the app feels hard.
// Saying no is as easy as saying yes: no streaks, no badges, no guilt.
const REPLIES = {
  later: "Okay. I'll check in again at 6pm. Nothing else changes.",
  no: "That's completely fine. Rest counts too. See you tomorrow.",
};

export default function Nudge({ onOpen }) {
  const [reply, setReply] = useState(null);

  return (
    <div className="lock">
      <div className="lock-top">
        <span className="lock-date">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
        <span className="lock-time">{clock()}</span>
      </div>

      <div className="notif" data-n="1" role="group" aria-label="Notification from Now/NotNow">
        <div className="notif-h">
          <span className="app-ic" aria-hidden="true"><Logo size={22} /></span>
          <span>NOW/NOTNOW</span>
          <span className="notif-t">now</span>
        </div>
        {!reply ? (
          <>
            <b>Hey, no pressure today 🌱</b>
            <p>Want to pick just one tiny thing? It takes about 2 minutes.</p>
            <div className="notif-a" data-n="2">
              <button className="na-main" onClick={onOpen}>Open, just for 2 min</button>
              <button onClick={() => setReply('later')}>Later today</button>
              <button onClick={() => setReply('no')}>Not today</button>
            </div>
          </>
        ) : (
          <>
            <b>{reply === 'later' ? 'Got it' : 'No problem'}</b>
            <p>{REPLIES[reply]}</p>
            <div className="notif-a">
              <button className="na-main" onClick={onOpen}>Actually, open it now</button>
              <button onClick={() => setReply(null)}>Back</button>
            </div>
          </>
        )}
      </div>

      <p className="lock-cap" data-n="3">Nudges come only at times you chose. Change them anytime in Profile.</p>
      <div className="lock-bar" aria-hidden="true" />
    </div>
  );
}
