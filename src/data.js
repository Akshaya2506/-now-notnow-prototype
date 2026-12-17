// Scripted content for the prototype. The AI responses are written by hand
// for demo purposes; there is no live model behind them.

export const ENERGY = [
  { label: 'Energized', pct: 88, hint: "High energy — we'll suggest bigger tasks first." },
  { label: 'Good', pct: 70, hint: "Good energy — we'll suggest balanced tasks." },
  { label: 'Okay', pct: 45, hint: "Okay energy — we'll start with small, quick wins." },
  { label: 'Low', pct: 20, hint: "Low energy — we'll keep it gentle and short." },
];

export const TASK_PROMPT = 'Sort out the flat before mum visits on Saturday';

// Scripted results for the two other input modes.
export const VOICE_TRANSCRIPT = "Um, I need to sort out the flat before mum visits on Saturday. And laundry. And food.";

// What the "photo" of a handwritten note reads as. unsure: true marks a word the
// text reader is not sure about, so the person is asked to check it.
export const PHOTO_LINES = [
  [{ w: 'flat' }, { w: 'before' }, { w: 'mum', unsure: true }, { w: 'Sat!!' }],
  [{ w: 'laundry' }, { w: '+' }, { w: 'sheets' }],
  [{ w: 'groceries' }],
];
export const PHOTO_TEXT = 'Sort out the flat before mum visits on Saturday: laundry, sheets, groceries';

// confidence: 'sure' = Confident, 'guess' = Rough guess
// ai: what the AI would pick ('now' | 'notnow')
export const AI_STEPS = [
  { title: 'Clear the kitchen counter', icon: '🍽️', mins: 10, energy: 'Low', confidence: 'sure', ai: 'now', why: "Quick and visible, so it's an easy first win." },
  { title: 'Put a load of laundry on', icon: '🧺', mins: 5, energy: 'Low', confidence: 'sure', ai: 'now', why: 'Very little effort; the machine does the rest.' },
  { title: 'Change the guest bed sheets', icon: '🛏️', mins: 15, energy: 'Medium', confidence: 'sure', ai: 'notnow', why: 'Not needed until Friday.' },
  { title: 'Hoover the living room', icon: '🧹', mins: 20, energy: 'Medium', confidence: 'guess', ai: 'notnow', why: "I'm guessing at the size of your flat, so the time could be off." },
  { title: 'Buy groceries for Saturday', icon: '🛒', mins: 40, energy: 'Medium', confidence: 'guess', ai: 'notnow', why: "I don't know when you're free to go out." },
];

// Tasks already in the app from earlier days, so the Tasks tab is never empty.
export const EXISTING_TASKS = [
  { title: "Reply to the landlord's email", icon: '✉️', mins: 10, energy: 'Low', pick: 'now' },
  { title: 'Renew bus pass', icon: '🎫', mins: 15, energy: 'Low', pick: 'notnow' },
  { title: "Plan next week's meals", icon: '🥗', mins: 30, energy: 'Medium', pick: 'notnow' },
];

// How energy changes the AI's suggestion. 0 Energized, 1 Good, 2 Okay, 3 Low.
// Lower energy = fewer, lighter Now suggestions.
export function aiPickFor(step, energy) {
  if (energy === null || energy === undefined) energy = 1; // not set yet: assume Good
  if (energy === 0) return step.mins <= 20 ? 'now' : 'notnow';
  if (energy === 1) return step.energy === 'Low' || step.mins <= 15 ? 'now' : 'notnow';
  if (energy === 2) return step.energy === 'Low' ? 'now' : 'notnow';
  return step.energy === 'Low' && step.mins <= 5 ? 'now' : 'notnow';
}

// Does a task fit the person's current energy?
export function fitsEnergy(step, energy) {
  if (energy === null || energy === undefined) return true;
  return step.energy === 'Low' || energy <= 1;
}

export const OVERRULE_REASONS = ['Not today', 'Someone else will', 'I know better here'];

export const SCREEN_TITLES = ['', 'Home', 'Add Task', 'Sort Tasks', 'My Tasks', 'Statistics', 'Profile'];
export const ACTIVE_TAB = [0, 0, 1, 1, 1, 2, 3];

// Flow progress shown under the app bar, so people always know where they are.
export const FLOW = ['Home', 'Add', 'Sort', 'Lists', 'Stats'];

// Sample week for the Statistics chart (prototype data, not real usage).
export const WEEK = [
  { d: 'M', done: 3, energy: 62 }, { d: 'T', done: 4, energy: 70 }, { d: 'W', done: 2, energy: 48 },
  { d: 'T', done: 5, energy: 76 }, { d: 'F', done: 3, energy: 58 }, { d: 'S', done: 1, energy: 40 }, { d: 'S', done: 2, energy: 52 },
];

// HCI notes shown in the side panel, one set per screen.
export const NOTES = [
  {
    name: 'A gentle nudge',
    items: [
      ['Lowering the start barrier', 'For people with ADHD, starting is often the hardest part, even opening the app. The nudge asks for one tiny thing, not a whole plan.'],
      ['A nudge, not a nag', "'Later today' and 'Not today' are as easy to tap as 'Open'. No streaks to lose, no red badges, no guilt. Saying no is a valid answer."],
      ['Person-set timing', 'Nudges arrive only at times the person chose, and stop after a \'Not today\'. The app adapts to them, not the other way round.'],
    ],
  },
  {
    name: 'Home · calm and clear',
    items: [
      ['One main action', "'Tap to talk' is the single big button. Typing and photo are quiet links under it. One obvious next move lowers decision load for ADHD and autistic users."],
      ['The Now/NotNow icon is the nudge', "The app's own icon speaks 'Hey Alex. What's one thing on your mind?' in a calm voice, with the words written beside it and a small sound badge while it talks. Tap the icon to hear it again; switch it off in Profile."],
      ['Left-aligned, nothing hidden', 'Text is left-aligned, which is easier to read than centred text. Quick prompts are two equal buttons instead of a sideways-scrolling row, so nothing is hidden off-screen.'],
      ['A still background', 'No moving shapes. A soft tint at the top follows your energy (peach, teal, green or lavender), and the rest stays plain.'],
      ['One small win, explained', "One task that fits your energy, with 'Start' (2-minute focus), 'Why?' and 'Skip'. Proactive, but never a feed."],
      ['Energy without a separate step', 'No check-in screen first. Energy is one optional tap on the pill, and the AI assumes a gentle default until then.'],
    ],
  },
  {
    name: 'AI task breakdown',
    items: [
      ['Energy shapes the plan', 'The check-in changes what the AI suggests. Energized: most steps under 20 minutes go to Now. Low: only the smallest, lightest step does, and the rest wait. The same task list gives a different plan on a different day.'],
      ['Trust calibration', "Each step carries an honest confidence label, 'Confident' or 'Rough guess'. Trust then matches how reliable each step really is: skim the solid ones, check the guesses. This follows Amershi et al.'s guideline: make clear how well the system can do what it can do."],
      ['Explainable AI with progressive disclosure', "'Why these steps?' gives a short reason only when asked. Long, fluent explanations can increase over-reliance and add cognitive load for people with ADHD."],
      ['One quiet line per step', 'Time, energy and AI confidence sit on one line (10 min · Low energy · Confident) instead of three coloured chips. Same information, far less to scan.'],
      ['Human-in-the-loop', 'Every step can be edited (name, time, energy) or deleted with the bin, and the person can add their own steps. Deleting shows an Undo, because quick taps and second thoughts are normal. The AI drafts; the person owns the plan. Level of automation: suggest only.'],
      ['Three ways in: speak, type or photo', "Voice is the default, because typing a plan can feel like a task itself. Speaking or snapping a handwritten note lowers the effort of getting thoughts out. Before the breakdown, the person checks what the AI heard or read, and unsure words are highlighted."],
    ],
  },
  {
    name: 'Swipe to sort',
    items: [
      ['Low-effort decisions', 'Swipe right for Now, left for Not now. One card at a time, one tiny decision each, no extra Next tap. Sorting should cost almost no energy, especially on a low day.'],
      ['Not now is rest, not failure', 'Not now is lavender with a moon, never grey or red. Dots above the card show how many are left, so the deck feels finite.'],
      ['Cognitive forcing function', "The AI's view stays hidden until you've swiped. Then a small strip shows whether it agreed. Think first, then compare, which guards against over-reliance (automation bias)."],
      ['Effectiveness vs acceptance', "Forcing functions work but feel slow. 'Show AI's take first' lets experienced users see the AI's view on the card, and they choose that trade themselves. Undo is always one tap away."],
    ],
  },
  {
    name: 'My Tasks · Now and Not now',
    items: [
      ['Two clear lists', "The Tasks tab shows everything you have, old and new: Now and Not now side by side, with counts. Nothing disappears: Not now tasks are parked, not lost."],
      ['Energy fit', "Each Now task says whether it suits your energy right now, like 'Good match for your energy' or 'Heavier than your energy now'. Update your energy on Home and the labels follow."],
      ['Guilt-free feedback', "'Waiting for you' instead of 'overdue', the wording that lifted completion by 23% in the beta."],
      ['Bounded output', 'At most 5 Now tasks show, however many steps the AI generates. The AI must not bring back the overload the app was built to remove.'],
      ['Changing your mind', "One tap moves a task between Now and Not now. Plans change with energy, so the lists should too."],
    ],
  },
  {
    name: 'Statistics · you and the AI',
    items: [
      ['Complementarity, shown not told', 'Two overlapping circles: you and the AI. The overlap is where you agreed; your side is where you made your own call. Success means person plus AI plans better than either alone.'],
      ['Appropriate reliance, against deskilling', 'Making your own call first keeps practising the planning skill that ADHD makes hard, instead of handing it to the AI.'],
      ['Calm data, no scores', 'Charts show patterns, not grades. No red, no "productivity score", no comparison with other people. Low days are shown as normal, not as failure.'],
      ['How I’d test it', 'Between-subjects study. IV: AI’s view shown before vs after the person’s own choice. DV: appropriate reliance, plus NASA-TLX for workload.'],
    ],
  },
  {
    name: 'Profile · you set the rules',
    items: [
      ['Person-set nudges', 'Nudge times, the spoken voice nudge and quiet days all live here. The person decides when the app may speak to them.'],
      ['No streaks', 'The original design had a 7-day streak. Streaks punish a missed day, which hits people with ADHD hardest, so it becomes "days you showed up", with no count to lose.'],
      ['Larger text', 'One switch makes all text bigger, for dyslexia, low vision or tired eyes. All text is at least 14px by default, with greys dark enough to pass WCAG AA contrast.'],
      ['Calm mode', 'One switch turns off animation and motion inside the app, for sensory comfort, on top of the device’s own reduce-motion setting.'],
    ],
  },
];
