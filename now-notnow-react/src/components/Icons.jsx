// Line icons used across the app (inline SVG, no icon library needed).
const base = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const Search = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth="1.8" {...base}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const Bell = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth="1.8" {...base}><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.5 20a1.8 1.8 0 0 0 3 0" /></svg>
);
export const Home = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth="1.8" {...base}><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></svg>
);
export const Calendar = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth="1.8" {...base}><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
);
export const Stats = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth="1.8" {...base}><path d="M4 20h16M7 16v-5M11 16V7M15 16v-3M19 16V9" /></svg>
);
export const User = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth="1.8" {...base}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
);
export const Spark = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth="1.8" {...base}><path d="M10 3.5l1.7 4.6 4.6 1.7-4.6 1.7L10 16.1l-1.7-4.6L3.7 9.8l4.6-1.7z" /><path d="M17.5 14l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" /></svg>
);
export const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="2" {...base}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const Bolt = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg>
);
export const Tick = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" strokeWidth="3" {...base}><path d="m5 12 5 5 9-10" /></svg>
);
export const Chevron = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" strokeWidth="2" {...base}><path d="m6 9 6 6 6-6" /></svg>
);

// Mood face: 0 = big smile ... 3 = low
const MOUTHS = ['M12.5 23.5c2 4 13 4 15 0', 'M14 24c2 2.5 10 2.5 12 0', 'M14 25h12', 'M14 27c2-3 10-3 12 0'];
export const Face = ({ mood = 0, size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" strokeWidth="2" {...base}>
    <circle cx="20" cy="20" r="16" />
    <circle cx="14.5" cy="16" r="1.4" fill="currentColor" />
    <circle cx="25.5" cy="16" r="1.4" fill="currentColor" />
    <path d={MOUTHS[mood]} />
  </svg>
);

export const Mic = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="1.9" {...base}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
);
export const Camera = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="1.9" {...base}><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13.5" r="3.5" /></svg>
);
export const Pencil = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="1.9" {...base}><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></svg>
);
export const Undo = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...base}><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></svg>
);
export const Moon = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...base}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>
);
export const BoltLg = ({ size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg>
);
export const Clock = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...base}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);

// Now/NotNow logo mark: teal open ring with a centre dot on a white rounded square.
// variant 'tile' = white square with teal mark (app icon); 'mark' = mark only in currentColor.
export const Logo = ({ size = 28, variant = 'tile' }) => {
  const mark = (
    <g fill="none" stroke={variant === 'tile' ? '#1BA8A6' : 'currentColor'} strokeWidth="5.2" strokeLinecap="round">
      <path d="M30.7 15.8A12 12 0 1 0 25.1 36.8" />
      <circle cx="25" cy="24.5" r="2.8" fill={variant === 'tile' ? '#1BA8A6' : 'currentColor'} stroke="none" />
    </g>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      {variant === 'tile' && <rect x="1" y="1" width="46" height="46" rx="12" fill="#fff" />}
      {mark}
    </svg>
  );
};
export const Trash = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="1.9" {...base}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
);
