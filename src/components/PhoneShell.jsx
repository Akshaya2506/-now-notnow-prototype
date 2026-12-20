import { Search, Bell, Home, Calendar, Stats, User } from './Icons.jsx';
import { FLOW } from '../data.js';

export const clock = () => new Date().toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' });

const TABS = [
  ['Home', Home],
  ['Tasks', Calendar],
  ['Stats', Stats],
  ['Profile', User],
];

// Calm flow progress: where you are, what's next. No numbers to chase.
function FlowBar({ step }) {
  return (
    <div className="flow" aria-label={`Step ${step + 1} of ${FLOW.length}: ${FLOW[step]}`}>
      {FLOW.map((label, k) => (
        <span key={label} className={k < step ? 'past' : k === step ? 'here' : ''}>
          <i />
          {k === step && <small>{label}</small>}
        </span>
      ))}
    </div>
  );
}

const StatusIcons = () => (
  <span className="sbi" aria-hidden="true">
    <svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
    <svg width="26" height="12" viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="19" height="8" rx="2" /><rect x="24" y="4" width="2" height="4" rx="1" opacity=".4" /></svg>
  </span>
);

// Phone frame: status bar, app bar, flow progress, scrollable body, optional footer, tab bar.
export default function PhoneShell({ title, activeTab, footer, annotate, lock = false, calm = false, bigText = false, flowStep = null, onTab, immersive = false, tone = 1, children }) {
  if (lock) {
    // Lock screen: no app bar or tab bar.
    return (
      <div className={'phone' + (annotate ? ' ann' : '') + (calm ? ' calm' : '') + (bigText ? ' big' : '')}>
        <div className="scr" aria-live="polite"><div className="isl" aria-hidden="true" />{children}</div>
      </div>
    );
  }
  return (
    <div className={'phone' + (annotate ? ' ann' : '') + (calm ? ' calm' : '') + (bigText ? ' big' : '')}>
      <div className={'scr' + (immersive ? ' immersive en-' + tone : '')} aria-live="polite">
        {immersive && <div className="h2-bg" aria-hidden="true"><i /><i /><i /></div>}
        <div className="isl" aria-hidden="true" />
        <div className="sb"><span>{clock()}</span><StatusIcons /></div>
        {immersive ? (
          <h1 className="sr-only">{title}</h1>
        ) : (
          <div className="ab">
            <h1>{title}</h1>
            {/* No red notification dot: red badges create urgency and anxiety. */}
            <span className="ic"><Search /><Bell /></span>
          </div>
        )}
        {flowStep !== null && !immersive && <FlowBar step={flowStep} />}
        {/* key: every screen opens at the top, never mid-scroll */}
        <div className="body" key={title}>{children}</div>
        {footer && <div className="foot">{footer}</div>}
        <nav className="tabs" aria-label="App tabs">
          {TABS.map(([label, Icon], k) => (
            <button key={label} className={k === activeTab ? 'on' : ''} aria-current={k === activeTab ? 'page' : undefined} onClick={() => onTab?.(k)}>
              <Icon />{label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
