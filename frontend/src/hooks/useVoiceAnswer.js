import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Turns speech into text in the answer box, and keeps track of how long the
 * person spoke so their pace can be measured.
 */
export function useVoiceAnswer(answer, setAnswer) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const recognition = useRef(null);
  const spokenMs = useRef(0);
  const startedAt = useRef(null);

  const pauseClock = () => {
    if (startedAt.current) spokenMs.current += Date.now() - startedAt.current;
    startedAt.current = null;
  };

  /** Stops right away and returns the seconds spoken for this answer. */
  const finish = useCallback(() => {
    const active = recognition.current;
    recognition.current = null;
    if (active) {
      active.onresult = active.onend = active.onerror = null;
      active.abort();
    }
    pauseClock();
    setListening(false);
    return Math.round(spokenMs.current / 1000);
  }, []);

  /** Call when a new question starts. */
  const reset = useCallback(() => {
    finish();
    spokenMs.current = 0;
    setError("");
  }, [finish]);

  const start = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      setError("Voice answers need Chrome or Edge. You can type your answer instead.");
      return;
    }
    const rec = new Recognition();
    Object.assign(rec, { lang: "en-US", continuous: true, interimResults: true });
    let committed = answer.trim();

    rec.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) committed = `${committed} ${text.trim()}`.trim();
        else interim += text;
      }
      setAnswer(`${committed} ${interim.trim()}`.trim());
    };
    rec.onerror = (event) => {
      if (event.error === "no-speech") return; // just a pause
      setError(
        event.error === "not-allowed"
          ? "Allow the microphone in your browser to answer by voice."
          : "The microphone stopped working. You can type your answer instead."
      );
      finish();
    };
    // Browsers stop listening after a silence. Keep going until the person stops it.
    rec.onend = () => {
      if (recognition.current === rec) rec.start();
    };

    setError("");
    recognition.current = rec;
    startedAt.current = Date.now();
    rec.start();
    setListening(true);
  };

  useEffect(() => () => { finish(); }, [finish]);

  return { listening, error, toggle: listening ? finish : start, finish, reset };
}
