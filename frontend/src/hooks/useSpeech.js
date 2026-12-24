import { useCallback, useEffect, useState } from "react";

// Each interviewer sounds a little different.
const VOICES = {
  friendly: { rate: 0.95, pitch: 1.1 },
  senior: { rate: 1.02, pitch: 0.85 },
  manager: { rate: 0.98, pitch: 1 },
};

/** Reads questions aloud. Does nothing in browsers without speech. */
export function useSpeech(style) {
  const [speaking, setSpeaking] = useState(false);

  const stop = useCallback(() => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (text) => {
      if (!text || !window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const utterance = Object.assign(new SpeechSynthesisUtterance(text), { lang: "en-US", ...VOICES[style] });
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [style]
  );

  useEffect(() => stop, [stop]);
  return { speaking, speak, stop };
}
