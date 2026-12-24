import { useEffect, useRef } from "react";

/** While `active`, makes the display move with the loudness of the microphone. Nothing is recorded. */
export function useMicLevel(active) {
  const buddy = useRef(null);

  useEffect(() => {
    if (!active || !navigator.mediaDevices) return;
    let stopped = false;
    let stream, context, frame;

    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((opened) => {
        stream = opened;
        if (stopped) return stream.getTracks().forEach((track) => track.stop());
        context = new AudioContext();
        const analyser = context.createAnalyser();
        analyser.fftSize = 256;
        context.createMediaStreamSource(stream).connect(analyser);
        const samples = new Uint8Array(analyser.frequencyBinCount);
        const measure = () => {
          analyser.getByteFrequencyData(samples);
          const loudness = samples.reduce((a, b) => a + b, 0) / samples.length / 90;
          if (buddy.current) buddy.current.level = loudness;
          frame = requestAnimationFrame(measure);
        };
        measure();
      })
      .catch(() => {}); // voice answers show their own message about the microphone

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
      context?.close();
    };
  }, [active]);

  return buddy;
}
