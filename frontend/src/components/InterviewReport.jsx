import { courseLink, gradeColor, paceLabel, readinessLabel, roleLabel, RUBRIC } from "../interviewInfo.js";
import { Delivery, Scorecard } from "./Scorecard.jsx";

const average = (numbers) => numbers.reduce((a, b) => a + b, 0) / numbers.length;

/** Average scorecard and speaking pace over the whole interview. */
const summarise = (questions) => {
  const cards = questions.map((q) => q.rubric).filter(Boolean);
  const spoken = questions.map((q) => q.delivery).filter(Boolean);
  return {
    rubric: cards.length
      ? Object.fromEntries(RUBRIC.map(({ key }) => [key, Number(average(cards.map((c) => c[key])).toFixed(1))]))
      : null,
    pace: spoken.length ? Math.round(average(spoken.map((d) => d.wordsPerMinute))) : null,
    fillers: spoken.reduce((sum, d) => sum + d.fillers, 0),
  };
};

const GRADES = ["F", "D", "C", "B", "A"];

/** Rolls up through the grades to the one that was earned. */
function RollingGrade({ grade }) {
  const end = GRADES.indexOf(grade?.[0]);
  if (end === -1) return grade || "None";
  return (
    <>
      <span className="s-sr">{grade}</span>
      <span className="iv-reel" aria-hidden="true"><span style={{ "--end": end }}>{GRADES.map((g, i) => <span key={g}>{i === end ? grade : g}</span>)}</span></span>
    </>
  );
}

const Points = ({ title, items }) =>
  items?.length > 0 && (
    <section>
      <h3>{title}</h3>
      <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
    </section>
  );

/** The result of one interview: shown right after it, and again from the dashboard. */
export default function InterviewReport({ role, difficulty, report, questions, basedOnResume, basedOnJob }) {
  const source = [basedOnResume && "your resume", basedOnJob && "the job description"].filter(Boolean).join(" and ");

  const { rubric, pace, fillers } = summarise(questions);

  return (
    <>
      <div className="iv-results-card">
        <div className="iv-grade-display" style={{ color: gradeColor(report.grade) }}>
          <RollingGrade grade={report.grade} />
        </div>
        <div className="iv-results-score">
          Overall Score: <span><count-up value={report.overallScore} />/10</span>
        </div>
        <p className="iv-verdict">{readinessLabel(report.overallScore * 10)}</p>
        <div className="iv-results-stats">
          <div className="iv-stat-box"><div className="iv-stat-val">{questions.filter((q) => !q.isFollowUp).length}</div><div className="iv-stat-lbl">Questions</div></div>
          <div className="iv-stat-box"><div className="iv-stat-val iv-stat-text">{roleLabel(role)}</div><div className="iv-stat-lbl">Role</div></div>
          <div className="iv-stat-box"><div className="iv-stat-val iv-stat-text">{difficulty}</div><div className="iv-stat-lbl">Difficulty</div></div>
        </div>
        {source && <p className="iv-source">Questions were based on {source}.</p>}
      </div>

      <div className="iv-report">
        {report.aiGenerated === false && (
          <p className="iv-report-note">The AI couldn't be reached, so this is general advice based on your scores.</p>
        )}
        {rubric && (
          <section>
            <h3>Your scorecard</h3>
            <Scorecard rubric={rubric} />
          </section>
        )}
        {pace && (
          <section>
            <h3>How you spoke</h3>
            <p>
              {pace} words a minute, {paceLabel(pace)}. You used {fillers} filler {fillers === 1 ? "word" : "words"}, such as "basically" or "you know".
            </p>
          </section>
        )}
        <Points title="What went well" items={report.strengths} />
        <Points title="What to improve" items={report.improvements} />
        {report.recommendation && (
          <section>
            <h3>Next step</h3>
            <p>{report.recommendation}</p>
          </section>
        )}
        {report.studyTopics?.length > 0 && (
          <section>
            <h3>Topics to study</h3>
            {courseLink("") && <p className="iv-topics-help">Turn any topic into a short course in Acadence.</p>}
            <ul className="iv-topics">
              {report.studyTopics.map((topic) => (
                <li key={topic}>
                  <span>{topic}</span>
                  {courseLink(topic, difficulty) && (
                    <a href={courseLink(topic, difficulty)} target="_blank" rel="noreferrer" aria-label={`Make a course about ${topic}`}>
                      Make a course
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div className="iv-history-list">
        <div className="iv-section-label" style={{ marginBottom: 12 }}>Your answers</div>
        {questions.map((q, i) => (
          <details key={i} className="iv-answer">
            <summary>
              <span className="iv-answer-q"><strong>{q.isFollowUp ? "Follow-up" : `Q${questions.slice(0, i + 1).filter((x) => !x.isFollowUp).length}`}</strong> {q.question}</span>
              <span className="iv-history-score">{q.score}/10</span>
            </summary>
            <div className="iv-answer-body">
              <h4>Your answer</h4>
              <p>{q.answer}</p>
              <h4>Feedback</h4>
              <Scorecard rubric={q.rubric} />
              <Delivery delivery={q.delivery} />
              <p>{q.feedback}</p>
              {q.correctAnswer && (
                <>
                  <h4>Model answer</h4>
                  <p>{q.correctAnswer}</p>
                </>
              )}
              {q.retries?.length > 0 && (
                <>
                  <h4>Your later tries</h4>
                  <p>{[q.score, ...q.retries.map((r) => r.score)].map((n) => `${n}/10`).join(" → ")}</p>
                </>
              )}
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
