import Headline from "../suite/Headline";
import Said from "../suite/Said";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import API_URL from "../config.js";
import AnswerBox from "../components/AnswerBox.jsx";
import InterviewReport from "../components/InterviewReport.jsx";
import PersonalSetup from "../components/PersonalSetup.jsx";
import { Delivery, Scorecard } from "../components/Scorecard.jsx";
import { useMicLevel } from "../hooks/useMicLevel.js";
import { useSpeech } from "../hooks/useSpeech.js";
import { useVoiceAnswer } from "../hooks/useVoiceAnswer.js";
import { celebrate } from "../suite/suite.js";
import { authHeaders, MODES, ROLES, STYLES } from "../interviewInfo.js";

const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];
const Q_COUNTS = [5, 10, 15];
const LONG_ANSWER_SECONDS = 120;

const post = (path, body) => axios.post(`${API_URL}${path}`, body, { headers: authHeaders() }).then((r) => r.data);
const clock = (t) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;

export default function Interview() {
  const nav = useNavigate();
  const [screen, setScreen] = useState("setup"); // setup, interview, finishing, results

  // Choices made on the setup screen
  const [role, setRole] = useState(null);
  const [mode, setMode] = useState("practice");
  const [style, setStyle] = useState("friendly");
  const [difficulty, setDiff] = useState("Intermediate");
  const [qCount, setQCount] = useState(5);
  const [personal, setPersonal] = useState({ resume: null, job: "" });

  // The interview itself
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [followUp, setFollowUp] = useState(null); // the follow-up being asked, if any
  const [basis, setBasis] = useState({}); // what the questions were really based on
  const [answer, setAnswer] = useState("");
  const [history, setHistory] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [report, setReport] = useState(null);
  const [points, setPoints] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(0);
  const timerRef = useRef(null);

  const { speaking, speak, stop: stopSpeaking } = useSpeech(style);
  const voice = useVoiceAnswer(answer, setAnswer);

  const buddy = useMicLevel(voice.listening);

  const isReal = mode === "real";
  const question = followUp || questions[index];
  const isLastQuestion = index + 1 >= questions.length;

  useEffect(() => () => clearInterval(timerRef.current), []);

  const showError = (err) => {
    if (err.response?.status === 401 || err.response?.status === 403) {
      localStorage.removeItem("token");
      nav("/login");
      return;
    }
    setError(err.response?.data?.message || "We couldn't reach the server. Please try again.");
  };

  // Shows a question with an empty answer box and a fresh clock.
  const ask = (text) => {
    setAnswer("");
    setFeedback(null);
    voice.reset();
    setTimer(0);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setTimer((t) => t + 1), 1000);
    speak(text);
  };

  const askFollowUp = (text) => {
    setFollowUp(text);
    ask(text);
  };

  const askNext = () => {
    setFollowUp(null);
    setIndex(index + 1);
    ask(questions[index + 1]);
  };

  const startInterview = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await post("/api/interview/start", {
        role,
        difficulty,
        style,
        totalQuestions: qCount,
        savedResumeId: personal.resume?.id,
        resumeText: personal.resume?.text,
        jobDescription: personal.job,
      });
      setQuestions(data.allQuestions);
      setBasis({ aiGenerated: data.aiGenerated, basedOnResume: data.basedOnResume, basedOnJob: data.basedOnJob });
      setScreen("interview");
      ask(data.allQuestions[0]);
    } catch (err) {
      showError(err);
    }
    setLoading(false);
  };

  // Writes the report and saves the interview. Can be pressed again if it fails.
  const finishInterview = async (answers) => {
    stopSpeaking();
    setLoading(true);
    setError("");
    setScreen("finishing");
    try {
      const written = report || (await post("/api/interview/report", { role, difficulty, style, history: answers }));
      setReport(written);
      const saved = await axios.post(
        `${API_URL}/api/sessions/save`,
        { role, difficulty, mode, style, totalQuestions: questions.length, history: answers, report: written, ...basis },
        { headers: { ...authHeaders(), "X-Timezone-Offset": new Date().getTimezoneOffset() } }
      );
      setPoints(saved.data.acadencePoints || 0);
      setScreen("results");
      if (written.overallScore >= 7) celebrate();
    } catch (err) {
      showError(err);
    }
    setLoading(false);
  };

  const submitAnswer = async () => {
    const spokenSeconds = voice.finish();
    stopSpeaking();
    clearInterval(timerRef.current);
    setLoading(true);
    setError("");
    let result;
    try {
      result = await post("/api/interview/answer", {
        role, difficulty, style, question, answer, spokenSeconds, isFollowUp: Boolean(followUp),
      });
    } catch (err) {
      showError(err);
      setLoading(false);
      return;
    }
    setLoading(false);

    const { score, rubric, delivery, feedback: comment, correctAnswer } = result;
    const answers = [
      ...history,
      { question, answer, score, rubric, delivery, feedback: comment, correctAnswer, isFollowUp: Boolean(followUp) },
    ];
    setHistory(answers);

    if (!isReal) {
      setFeedback(result);
      speak(`Your score is ${score} out of 10. ${comment}`);
      return;
    }
    // A real interviewer doesn't show scores. They dig deeper, but not every time.
    const followUpsAsked = answers.filter((a) => a.isFollowUp).length;
    if (result.followUp && followUpsAsked < Math.floor(questions.length / 2)) askFollowUp(result.followUp);
    else if (isLastQuestion) finishInterview(answers);
    else askNext();
  };

  // The display shows what the interviewer is doing.
  const mood = loading ? "think" : voice.listening ? "listen" : speaking ? "talk" : feedback ? (feedback.score >= 7 ? "happy" : feedback.score <= 3 ? "sad" : "idle") : "idle";
  const progress = (index / (questions.length || 1)) * 100;
  const roleMeta = ROLES.find((r) => r.id === role);

  /* ── SETUP SCREEN ── */
  if (screen === "setup") return (
    <>
      <div className="iv-root">
        <div className="iv-setup">
          <div className="iv-page-header">
            <suite-signal mood={role ? "happy" : "idle"} style={{ "--size": "80px" }} aria-hidden="true" />
            <div>
              <h1 className="iv-page-title">Set up your interview</h1>
              <p className="iv-page-sub">Pick a role to start. The rest is up to you.</p>
            </div>
          </div>

          <div className="iv-section-label">Role</div>
          <div className="iv-roles-grid">
            {ROLES.map((r) => (
              <button key={r.id} type="button" aria-pressed={role === r.id} className={`iv-role-card${role === r.id ? " active" : ""}`} onClick={() => setRole(r.id)}>
                <span className="iv-role-label">{r.label}</span>
                <span className="iv-role-desc">{r.desc}</span>
              </button>
            ))}
          </div>

          <div className="iv-section-label">Type of interview</div>
          <Choices options={MODES} value={mode} onChange={setMode} label="Type of interview" />

          <div className="iv-section-label">Your interviewer</div>
          <Choices options={STYLES} value={style} onChange={setStyle} label="Your interviewer" />

          <div className="iv-options-row">
            <div className="iv-option-group">
              <div className="iv-section-label">Difficulty</div>
              <div className="iv-pills">
                {DIFFICULTIES.map((d) => (
                  <button key={d} className={`iv-pill${difficulty === d ? " active" : ""}`} onClick={() => setDiff(d)}>{d}</button>
                ))}
              </div>
            </div>
            <div className="iv-option-group">
              <div className="iv-section-label">Questions</div>
              <div className="iv-pills">
                {Q_COUNTS.map((q) => (
                  <button key={q} className={`iv-pill${qCount === q ? " active" : ""}`} onClick={() => setQCount(q)}>{q}</button>
                ))}
              </div>
            </div>
          </div>

          <PersonalSetup value={personal} onChange={setPersonal} />

          <button className="iv-start-btn" onClick={startInterview} disabled={!role || loading}>
            {loading ? "Preparing your questions..." : "Start interview"}
          </button>
          {error && <p className="iv-error" role="alert">{error}</p>}
        </div>
      </div>
    </>
  );

  /* ── INTERVIEW SCREEN ── */
  if (screen === "interview") return (
    <>
      <div className="iv-root">
        <div className="iv-interview">
          <div className="iv-topbar">
            <div className="iv-topbar-left">
              <span className="iv-badge">{roleMeta?.label}</span>
              <span className="iv-badge">{difficulty}</span>
              {isReal && <span className="iv-badge">Real interview</span>}
            </div>
            <div className={`iv-timer${timer >= LONG_ANSWER_SECONDS ? " iv-timer-long" : ""}`}>
              {timer >= LONG_ANSWER_SECONDS && "Time to wrap up, "}{clock(timer)}
            </div>
          </div>

          <div className="iv-progress-wrap">
            <div className="iv-progress-info">
              <span>Question {index + 1} of {questions.length}</span>
              <span>{Math.round(progress)}% complete</span>
            </div>
            <div className="iv-progress-bar-bg">
              <div className="iv-progress-bar-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>

          {basis.aiGenerated === false && (
            <p className="iv-notice" role="status">
              The AI couldn't be reached, so these are general questions. Start again later for questions made for you.
            </p>
          )}

          <div className="iv-stage" key={question}>
            <suite-signal ref={buddy} mood={mood} aria-hidden="true" />
          <div className="iv-question-card">
            <div className="iv-question-card-header">
              <span className="iv-question-num">{followUp ? "Follow-up question" : `Question ${index + 1}`}</span>
              <button
                className={`iv-speak-btn${speaking ? " active" : ""}`}
                onClick={() => (speaking ? stopSpeaking() : speak(question))}
              >
                {speaking ? "Stop" : "Read aloud"}
              </button>
            </div>
            <p className="iv-question-text" aria-live="polite"><Said>{question}</Said></p>
          </div>
          </div>

          {!feedback && (
            <AnswerBox
              answer={answer}
              setAnswer={setAnswer}
              voice={{ ...voice, toggle: () => { stopSpeaking(); voice.toggle(); } }}
              loading={loading}
              onSubmit={submitAnswer}
              submitLabel="Submit answer"
              loadingLabel={isReal ? "The interviewer is thinking..." : "Checking your answer..."}
            />
          )}

          {feedback && (
            <div className="iv-feedback-card">
              <div className="iv-feedback-score">
                <div className="iv-score-circle">
                  <span className="iv-score-num"><count-up value={feedback.score} /></span>
                </div>
                <div>
                  <div className="iv-score-cells" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <span key={i} className={i < Math.round(feedback.score) ? "on" : ""} style={{ "--i": i }} />)}</div>
                  <div className="iv-score-title">{feedback.score} out of 10</div>
                  <div className="iv-score-label">
                    {feedback.aiGenerated ? "Checked by the AI" : "Estimate only: the AI couldn't be reached"}
                  </div>
                </div>
              </div>
              <Scorecard rubric={feedback.rubric} />
              <Delivery delivery={feedback.delivery} />
              <p className="iv-feedback-text">{feedback.feedback}</p>
              {feedback.correctAnswer && (
                <>
                  <div className="iv-correct-label">A strong answer</div>
                  <p className="iv-correct-text">{feedback.correctAnswer}</p>
                </>
              )}
              {feedback.followUp && (
                <div className="iv-followup">
                  <p><strong>A real interviewer might ask next:</strong> {feedback.followUp}</p>
                  <button onClick={() => askFollowUp(feedback.followUp)}>Answer this too</button>
                </div>
              )}
              <button className="iv-next-btn" onClick={isLastQuestion ? () => finishInterview(history) : askNext}>
                {isLastQuestion ? "See my report" : "Next question"}
              </button>
            </div>
          )}
          {error && <p className="iv-error" role="alert">{error}</p>}
        </div>
      </div>
    </>
  );

  /* ── WRITING THE REPORT ── */
  if (screen === "finishing") return (
    <>
      <div className="iv-root">
        <div className="iv-results iv-results-head" role="status">
          {error ? <suite-signal mood="sad" style={{ "--size": "112px" }} aria-hidden="true" /> : <suite-loader aria-hidden="true" />}
          <h2 className="iv-results-title">{error ? "Your report isn't ready yet" : "Writing your report..."}</h2>
          <p className="iv-results-sub">
            {error ? "Your answers are still here. Try again in a moment." : "Looking at everything you said."}
          </p>
          {error && <p className="iv-error" role="alert">{error}</p>}
          {error && (
            <button className="iv-back-btn" onClick={() => finishInterview(history)} disabled={loading}>Try again</button>
          )}
        </div>
      </div>
    </>
  );

  /* ── RESULTS SCREEN ── */
  if (screen === "results") {
    return (
      <>
        <div className="iv-root">
          <div className="iv-results">
            <div className="iv-results-head">
            <suite-signal mood={report.overallScore >= 5 ? "happy" : "idle"} style={{ "--size": "130px" }} aria-hidden="true" />
            <h2 className="iv-results-title"><Headline>That's a wrap</Headline></h2>
            <p className="iv-results-sub">{points > 0 ? `Saved. You earned ${points} points in Acadence.` : "Saved to your past interviews."}</p>
            </div>

            <InterviewReport
              role={role}
              difficulty={difficulty}
              report={report}
              questions={history}
              basedOnResume={basis.basedOnResume}
              basedOnJob={basis.basedOnJob}
            />

            <button className="iv-back-btn" onClick={() => nav("/dashboard")}>
              Back to my interviews
            </button>
          </div>
        </div>
      </>
    );
  }
}

/** A row of cards where exactly one is chosen. */
function Choices({ options, value, onChange, label }) {
  return (
    <div className="iv-choices" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={value === option.id}
          className={value === option.id ? "active" : ""}
          onClick={() => onChange(option.id)}
        >
          <strong>{option.label}</strong>
          <span>{option.desc}</span>
        </button>
      ))}
    </div>
  );
}
