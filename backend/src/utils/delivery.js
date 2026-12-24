// Words people lean on while thinking. "Like" is left out because it is so often used normally.
const FILLERS = ['um', 'uh', 'erm', 'you know', 'i mean', 'basically', 'actually', 'literally', 'kind of', 'sort of', 'or something'];
const PATTERNS = FILLERS.map((filler) => [filler, new RegExp(`\\b${filler}\\b`, 'gi')]);
const MIN_SECONDS = 5; // too short to measure a pace

/** How an answer was spoken. `seconds` is microphone time, 0 for a typed answer. */
export const measureDelivery = (answer, seconds) => {
  const time = Math.min(3600, Math.max(0, Number(seconds) || 0));
  if (time < MIN_SECONDS) return null;
  const text = String(answer || '');
  const words = text.split(/\s+/).filter(Boolean).length;
  return {
    seconds: Math.round(time),
    wordsPerMinute: Math.round((words / time) * 60),
    fillers: PATTERNS.reduce((sum, [, pattern]) => sum + (text.match(pattern) || []).length, 0),
  };
};
