import { User, Bell, Moon, Mic, Logo } from '../components/Icons.jsx';

const Chevron = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
);
const Target = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></svg>
);
const ClockI = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
const Leaf = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" /><path d="M5 19 13 11" /></svg>
);

function Toggle({ id, label, sub, checked, onChange, icon, n }) {
  return (
    <div className="pf-row" {...(n ? { 'data-n': n } : {})}>
      <span className="pf-ic">{icon}</span>
      <div className="pf-txt"><span id={id}>{label}</span>{sub && <small>{sub}</small>}</div>
      <button className="sw" role="switch" aria-checked={checked} aria-labelledby={id} onClick={onChange} />
    </div>
  );
}

// Screen 8: Profile, in the Now/NotNow design. The person sets when and how the app speaks to them.
export default function Profile({ voiceNudge, calm, bigText, onToggleVoice, onToggleCalm, onToggleBigText }) {
  return (
    <div className="profile">
      <div className="pf-card" data-n="2">
        <div className="pf-av" aria-hidden="true">AK</div>
        <p className="pf-hi">Nice to see you again</p>
        <p className="pf-name">Alex Kumar</p>
        <p className="pf-mail">alex.kumar@email.com</p>
        <span className="pf-pill"><Leaf />Showed up 5 days this month</span>
      </div>

      <div className="pf-stats">
        <div><Target /><b>24</b><small>Tasks</small></div>
        <div><ClockI /><b>9h</b><small>Focus</small></div>
        <div><Mic size={22} /><b>31</b><small>Voice notes</small></div>
      </div>

      <div className="pf-list" data-n="1">
        <Toggle id="pf-voice" icon={<Mic size={20} />} label="Voice nudge" sub="Speaks on Home: “What’s one thing on your mind?”" checked={voiceNudge} onChange={onToggleVoice} />
        <div className="pf-row">
          <span className="pf-ic"><Bell /></span>
          <div className="pf-txt"><span>Nudge times</span><small>9:30 am · 6:00 pm · quiet on Sundays</small></div>
          <Chevron />
        </div>
        <Toggle id="pf-big" icon={<span className="pf-aa" aria-hidden="true">Aa</span>} label="Larger text" sub="Bigger, easier-to-read text everywhere" checked={bigText} onChange={onToggleBigText} />
        <Toggle id="pf-calm" icon={<Moon size={20} />} label="Calm mode" sub="Turns off animation and motion" checked={calm} onChange={onToggleCalm} n="3" />
        <div className="pf-row">
          <span className="pf-ic"><User /></span>
          <div className="pf-txt"><span>Edit profile</span></div>
          <Chevron />
        </div>
      </div>

      <p className="pf-foot"><Logo size={20} variant="mark" /> Now/NotNow · Your ADHD-friendly cognitive assistant</p>
    </div>
  );
}
