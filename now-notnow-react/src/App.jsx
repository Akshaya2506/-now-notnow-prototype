import { useEffect, useReducer, useState } from 'react';
import { AI_STEPS, SCREEN_TITLES, ACTIVE_TAB, EXISTING_TASKS, aiPickFor } from './data.js';
import { Arrow } from './components/Icons.jsx';
import PhoneShell from './components/PhoneShell.jsx';
import NotesPanel from './components/NotesPanel.jsx';
import Nudge from './screens/Nudge.jsx';
import Home from './screens/Home.jsx';
import AddTask from './screens/AddTask.jsx';
import SortTasks from './screens/SortTasks.jsx';
import MyTasks from './screens/MyTasks.jsx';
import Reflection from './screens/Reflection.jsx';
import Profile from './screens/Profile.jsx';

const AI_DELAY_MS = 1300; // simulated "thinking" time for the scripted AI

const initialState = {
  screen: 0,
  captureMode: 'voice', // default input is voice
  autoListen: false, // true when the person tapped the Home mic
  voiceNudge: true, // spoken nudge on Home (Profile setting)
  calm: false, // calm mode: no animation (Profile setting)
  bigText: false, // larger text (Profile setting)
  energy: null,
  status: 'idle', // idle | loading | ready
  steps: [],
  keep: [],
  index: 0,
  aiFirst: false,
  existing: EXISTING_TASKS.map((t) => ({ step: { ...t, confidence: 'mine', existing: true }, pick: t.pick, first: t.pick, reason: null })),
  past: [], // tasks sorted earlier today (previous captures)
  decisions: [], // { step, pick (current list), first (call made while sorting), reason }
  done: {},
};

function reducer(state, action) {
  switch (action.type) {
    case 'setEnergy':
      return { ...state, energy: action.energy };
    case 'next':
      return { ...state, screen: state.screen + 1, index: 0 };
    case 'breakDown':
      return { ...state, status: 'loading' };
    case 'stepsReady': {
      // The AI's Now / Not now view depends on the energy the person checked in with.
      const steps = AI_STEPS.map((s) => {
        const ai = aiPickFor(s, state.energy);
        const why = ai === s.ai ? s.why : ai === 'now' ? 'Short enough to fit your energy today.' : 'You have less energy today, so this can wait.';
        return { ...s, ai, why };
      });
      return { ...state, status: 'ready', steps, keep: steps.map(() => true) };
    }
    case 'toggleKeep': {
      const keep = [...state.keep];
      keep[action.k] = !keep[action.k];
      return { ...state, keep };
    }
    case 'rename': {
      const steps = state.steps.map((s, k) => (k === action.k ? { ...s, title: action.title } : s));
      return { ...state, steps };
    }
    case 'editStep': {
      // Manual edit of a step's time or energy.
      const steps = state.steps.map((s, k) => (k === action.k ? { ...s, ...action.patch } : s));
      return { ...state, steps };
    }
    case 'deleteStep': {
      // Remove a broken-down step completely (Undo puts it back in the same place).
      return { ...state, steps: state.steps.filter((_, k) => k !== action.k), keep: state.keep.filter((_, k) => k !== action.k) };
    }
    case 'restoreStep': {
      const steps = [...state.steps]; const keep = [...state.keep];
      steps.splice(action.k, 0, action.step); keep.splice(action.k, 0, action.kept);
      return { ...state, steps, keep };
    }
    case 'deleteTask': {
      const rm = (list) => list.filter((d) => d.step.title !== action.title);
      return { ...state, existing: rm(state.existing), past: rm(state.past), decisions: rm(state.decisions) };
    }
    case 'addStep': {
      // A step the person adds by hand. The AI has no view on it, and it is marked as theirs.
      const step = { title: action.title, icon: '✏️', mins: action.mins, energy: action.energy, confidence: 'mine', ai: null, why: '', mine: true };
      return { ...state, steps: [...state.steps, step], keep: [...state.keep, true] };
    }
    case 'decide': {
      // Swipe or button: record the call and move straight to the next card.
      const step = keptSteps(state)[state.index];
      const decisions = [...state.decisions.slice(0, state.index), { step, pick: action.pick, first: action.pick, reason: null }];
      return { ...state, decisions, index: state.index + 1 };
    }
    case 'reason': {
      const decisions = state.decisions.map((d, i) => (i === action.i ? { ...d, reason: action.reason } : d));
      return { ...state, decisions };
    }
    case 'undo':
      if (state.index === 0) return state;
      return { ...state, index: state.index - 1, decisions: state.decisions.slice(0, state.index - 1) };
    case 'toggleAiFirst':
      return { ...state, aiFirst: !state.aiFirst };
    case 'toggleDone':
      return { ...state, done: { ...state.done, [action.title]: !state.done[action.title] } };
    case 'move': {
      const mv = (list) => list.map((d) => (d.step.title === action.title ? { ...d, pick: action.to } : d));
      return { ...state, existing: mv(state.existing), past: mv(state.past), decisions: mv(state.decisions) };
    }
    case 'capture':
      // New capture from Home: fresh Add Task, previous lists kept until sorted again.
      return { ...state, screen: 2, captureMode: action.mode, prefill: action.text || '', autoListen: action.mode === 'voice', status: 'idle', steps: [], keep: [], index: 0, past: [...state.past, ...state.decisions], decisions: [] };
    case 'tab': {
      // Bottom tab bar: Home, Tasks, Stats, Profile.
      if (action.tab === 0) return { ...state, screen: 1 };
      if (action.tab === 1) return { ...state, screen: 4 }; // Tasks tab = your task lists
      if (action.tab === 2) return { ...state, screen: 5 };
      return { ...state, screen: 6 };
    }
    case 'toggleVoice':
      return { ...state, voiceNudge: !state.voiceNudge };
    case 'toggleCalm':
      return { ...state, calm: !state.calm };
    case 'toggleBigText':
      return { ...state, bigText: !state.bigText };
    case 'reset':
      return { ...initialState, voiceNudge: state.voiceNudge, calm: state.calm, bigText: state.bigText };
    default:
      return state;
  }
}

// Steps the person chose to keep, with blank renames falling back to the AI's wording.
function keptSteps(state) {
  return state.steps
    .map((s, k) => ({ ...s, title: s.title.trim() || AI_STEPS[k]?.title || 'My step' }))
    .filter((_, k) => state.keep[k]);
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [annotate, setAnnotate] = useState(false);
  const kept = keptSteps(state);

  // Scripted AI: pretend to think, then return the prepared steps.
  useEffect(() => {
    if (state.status !== 'loading') return;
    const t = setTimeout(() => dispatch({ type: 'stepsReady' }), AI_DELAY_MS);
    return () => clearTimeout(t);
  }, [state.status]);

  const next = (label) => (
    <button className="pri" onClick={() => dispatch({ type: 'next' })}>{label} <Arrow /></button>
  );

  let body;
  let footer = null;
  switch (state.screen) {
    case 0:
      body = <Nudge onOpen={() => dispatch({ type: 'next' })} />;
      break;
    case 1:
      body = <Home key={'home' + state.screen} energy={state.energy} onEnergy={(energy) => dispatch({ type: 'setEnergy', energy })} voiceNudge={state.voiceNudge} onCapture={(mode, text) => dispatch({ type: 'capture', mode, text })} tasks={[...state.existing, ...state.past, ...state.decisions]} done={state.done} onDone={(title) => dispatch({ type: 'toggleDone', title })} />;
      break;
    case 2:
      body = (
        <AddTask
          initialMode={state.captureMode}
          initialText={state.prefill}
          autoListen={state.autoListen}
          status={state.status}
          steps={state.steps}
          keep={state.keep}
          energy={state.energy}
          onBreakDown={() => dispatch({ type: 'breakDown' })}
          onToggleKeep={(k) => dispatch({ type: 'toggleKeep', k })}
          onRename={(k, title) => dispatch({ type: 'rename', k, title })}
          onEdit={(k, patch) => dispatch({ type: 'editStep', k, patch })}
          onAdd={(step) => dispatch({ type: 'addStep', ...step })}
          onDelete={(k) => dispatch({ type: 'deleteStep', k })}
          onRestore={(k, step, kept) => dispatch({ type: 'restoreStep', k, step, kept })}
        />
      );
      if (state.status === 'ready') {
        footer = (
          <button className="pri" disabled={kept.length === 0} onClick={() => dispatch({ type: 'next' })}>
            Sort my {kept.length} steps <Arrow />
          </button>
        );
      }
      break;
    case 3:
      body = (
        <SortTasks
          steps={kept}
          index={state.index}
          decisions={state.decisions}
          aiFirst={state.aiFirst}
          onDecide={(pick) => dispatch({ type: 'decide', pick })}
          onReason={(i, reason) => dispatch({ type: 'reason', i, reason })}
          onUndo={() => dispatch({ type: 'undo' })}
          onToggleAiFirst={() => dispatch({ type: 'toggleAiFirst' })}
        />
      );
      if (state.index >= kept.length) footer = next('See my lists');
      break;
    case 4:
      body = (
        <MyTasks
          decisions={[...state.existing, ...state.past, ...state.decisions]}
          energy={state.energy}
          onAdd={() => dispatch({ type: 'capture', mode: 'voice' })}
          done={state.done}
          onToggleDone={(title) => dispatch({ type: 'toggleDone', title })}
          onMove={(title, to) => dispatch({ type: 'move', title, to })}
          onDelete={(title) => dispatch({ type: 'deleteTask', title })}
        />
      );
      if (state.decisions.length) footer = <button className="pri" onClick={() => dispatch({ type: 'tab', tab: 2 })}>See how we did together <Arrow /></button>;
      break;
    case 5:
      body = <Reflection decisions={[...state.past, ...state.decisions]} />;
      break;
    default:
      body = (
        <Profile
          voiceNudge={state.voiceNudge}
          calm={state.calm}
          onToggleVoice={() => dispatch({ type: 'toggleVoice' })}
          onToggleCalm={() => dispatch({ type: 'toggleCalm' })}
          bigText={state.bigText}
          onToggleBigText={() => dispatch({ type: 'toggleBigText' })}
        />
      );
  }

  return (
    <main className="wrap">
      <PhoneShell title={SCREEN_TITLES[state.screen]} activeTab={ACTIVE_TAB[state.screen]} footer={footer} annotate={annotate} lock={state.screen === 0} calm={state.calm} bigText={state.bigText} flowStep={state.screen > 0 && state.screen < 6 ? state.screen - 1 : null} onTab={(tab) => dispatch({ type: 'tab', tab })} immersive={state.screen === 1} tone={state.energy ?? 1}>
        {body}
      </PhoneShell>
      <NotesPanel
        screen={state.screen}
        annotate={annotate}
        onToggleAnnotate={() => setAnnotate((a) => !a)}
        onRestart={() => dispatch({ type: 'reset' })}
      />
    </main>
  );
}
