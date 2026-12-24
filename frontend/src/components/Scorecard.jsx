import { paceLabel, RUBRIC } from "../interviewInfo.js";

/** Four bars showing what made up a score. */
export function Scorecard({ rubric }) {
  if (!rubric) return null;
  return (
    <dl className="iv-rubric">
      {RUBRIC.map(({ key, label, tip }) => (
        <div key={key} title={tip}>
          <dt>{label}</dt>
          <dd>
            <span className="iv-bar" aria-hidden="true"><span style={{ width: `${rubric[key] * 10}%` }} /></span>
            <span className="iv-bar-value">{rubric[key]}/10</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Pace and filler words. Only spoken answers have this. */
export function Delivery({ delivery }) {
  if (!delivery) return null;
  const { wordsPerMinute, fillers } = delivery;
  return (
    <p className="iv-delivery">
      You spoke at {wordsPerMinute} words a minute, {paceLabel(wordsPerMinute)}, with{" "}
      {fillers === 0 ? "no filler words" : `${fillers} filler ${fillers === 1 ? "word" : "words"}`}.
    </p>
  );
}
