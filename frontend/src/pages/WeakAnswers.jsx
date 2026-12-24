import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import API_URL from "../config.js";
import AnswerBox from "../components/AnswerBox.jsx";
import { Delivery, Scorecard } from "../components/Scorecard.jsx";
import { celebrate } from "../suite/suite.js";
import { useVoiceAnswer } from "../hooks/useVoiceAnswer.js";
import { authHeaders, roleLabel } from "../interviewInfo.js";

/** Another go at the lowest-scoring answers from past interviews, one at a time. */
export default function WeakAnswers() {
  const nav = useNavigate();
  const [items, setItems] = useState(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const voice = useVoiceAnswer(answer, setAnswer);
  const item = items?.[index];

  useEffect(() => {
    let active = true;
    axios
      .get(`${API_URL}/api/practice/weak`, { headers: authHeaders() })
      .then(({ data }) => active && setItems(data))
      .catch((err) => {
        if (!active) return;
        if ([401, 403].includes(err.response?.status)) {
          localStorage.removeItem("token");
          nav("/login");
        } else setError("We couldn't load your answers. Please try again.");
      });
    return () => { active = false; };
  }, [nav]);

  const show = (next) => {
    setIndex(next);
    setAnswer("");
    setResult(null);
    setError("");
    voice.reset();
  };

  const submit = async () => {
    const spokenSeconds = voice.finish();
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.post(
        `${API_URL}/api/practice/retry`,
        { sessionId: item.sessionId, questionId: item.questionId, answer, spokenSeconds },
        { headers: authHeaders() }
      );
      setResult(data);
      if (data.score >= 7 && data.score > data.before) celebrate();
    } catch (err) {
      setError(err.response?.data?.message || "We couldn't check that answer. Please try again.");
    }
    setLoading(false);
  };

  const done = items && !item;

  return (
    <>
      <div className="iv-root">
        <div className="iv-interview">
          <div className="iv-page-header">
            <suite-signal mood={loading ? "think" : result ? (result.score > result.before ? "happy" : "sad") : voice.listening ? "listen" : "idle"} style={{ "--size": "110px" }} aria-hidden="true" />
            <div>
              <h1 className="iv-page-title">Fix my weak answers</h1>
              <p className="iv-page-sub">Answers that scored under 7 come back here until you beat them.</p>
            </div>
          </div>

          {!items && !error && <p className="iv-page-sub">Loading your answers...</p>}
          {done && (
            <div className="iv-question-card">
              <p className="iv-question-text">
                {items.length ? "That's all of them for now." : "Nothing to fix. Do an interview and your lowest answers will show up here."}
              </p>
            </div>
          )}

          {item && (
            <>
              <div className="iv-question-card">
                <div className="iv-question-card-header">
                  <span className="iv-question-num">{index + 1} of {items.length}</span>
                  <span className="iv-badge">{roleLabel(item.role)}, best so far {item.bestScore}/10</span>
                </div>
                <p className="iv-question-text">{item.question}</p>
              </div>

              {!result && (
                <>
                  <AnswerBox
                    answer={answer}
                    setAnswer={setAnswer}
                    voice={voice}
                    loading={loading}
                    onSubmit={submit}
                    submitLabel="Check my answer"
                    loadingLabel="Checking your answer..."
                  />
                  <div className="iv-row">
                    <button className="iv-secondary-btn" onClick={() => show(index + 1)} disabled={loading}>Skip for now</button>
                  </div>
                </>
              )}

              {result && (
                <div className="iv-feedback-card" role="status">
                  <p className="iv-before-after">
                    {result.before}/10 before <span aria-hidden="true">→</span> <strong><count-up value={result.score} />/10</strong> now
                  </p>
                  {!result.saved && <p className="iv-notice">The AI couldn't be reached, so this is an estimate and wasn't saved.</p>}
                  <Scorecard rubric={result.rubric} />
                  <Delivery delivery={result.delivery} />
                  <p className="iv-feedback-text">{result.feedback}</p>
                  {result.correctAnswer && (
                    <>
                      <div className="iv-correct-label">A strong answer</div>
                      <p className="iv-correct-text">{result.correctAnswer}</p>
                    </>
                  )}
                  <div className="iv-row">
                    <button className="iv-secondary-btn" onClick={() => show(index)}>Try this one again</button>
                    <button className="iv-secondary-btn" onClick={() => show(index + 1)}>Next question →</button>
                  </div>
                </div>
              )}
            </>
          )}
          {error && <p className="iv-error" role="alert">{error}</p>}
          <button className="iv-back-btn" onClick={() => nav("/dashboard")}>Back to my interviews</button>
        </div>
      </div>
    </>
  );
}
