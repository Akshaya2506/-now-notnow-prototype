// Time, energy and (optionally) AI confidence chips for a task.
const CONF_LABEL = { sure: 'Confident', guess: 'Rough guess', mine: 'Added by you' };
export function ConfidenceChip({ confidence }) {
  return <span className={'c ' + confidence}>{CONF_LABEL[confidence]}</span>;
}

// One quiet line instead of several coloured chips: "10 min · Low energy · Confident".
// Less to scan, same information. Energy keeps a small colour dot as a second cue.
export default function Chips({ step, showConfidence = false }) {
  return (
    <p className="meta">
      <span>{step.mins} min</span>
      <span className={'en-dot ' + (step.energy === 'Low' ? 'low' : 'med')}>{step.energy} energy</span>
      {showConfidence && <span className={'conf ' + step.confidence}>{CONF_LABEL[step.confidence]}</span>}
    </p>
  );
}
