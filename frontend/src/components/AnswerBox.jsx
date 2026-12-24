/** Where an answer is typed or spoken. `voice` comes from useVoiceAnswer. */
export default function AnswerBox({ answer, setAnswer, voice, loading, onSubmit, submitLabel, loadingLabel }) {
  return (
    <>
      <div className="iv-answer-wrap">
        <textarea
          className="iv-answer-textarea"
          aria-label="Your answer"
          placeholder="Type your answer here, or use the microphone..."
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          readOnly={voice.listening || loading}
        />
      </div>
      <div className="iv-actions">
        <button className={`iv-mic-btn${voice.listening ? " listening" : ""}`} onClick={voice.toggle} disabled={loading}>
          {voice.listening ? "🔴 Stop recording" : "🎙 Answer by voice"}
        </button>
        <button className="iv-submit-btn" onClick={onSubmit} disabled={!answer.trim() || loading}>
          {loading ? loadingLabel : submitLabel}
        </button>
      </div>
      {voice.error && <p className="iv-error" role="alert">{voice.error}</p>}
    </>
  );
}
