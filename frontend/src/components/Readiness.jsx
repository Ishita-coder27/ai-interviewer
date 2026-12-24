import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import API_URL from "../config.js";
import { authHeaders, readinessLabel, RUBRIC } from "../interviewInfo.js";
import { Scorecard } from "./Scorecard.jsx";
import TrendChart from "./TrendChart.jsx";

/** How ready someone is, and the one thing to work on next. Hidden until their first interview. */
export default function Readiness() {
  const nav = useNavigate();
  const [insights, setInsights] = useState(null);

  useEffect(() => {
    let active = true;
    axios
      .get(`${API_URL}/api/practice/insights`, { headers: authHeaders() })
      .then(({ data }) => active && setInsights(data))
      .catch((err) => console.error("Could not load insights:", err.message));
    return () => { active = false; };
  }, []);

  if (insights?.readiness == null) return null;
  const { readiness, trend, rubric, weakAnswers } = insights;
  const weakest = rubric && [...RUBRIC].sort((a, b) => rubric[a.key] - rubric[b.key])[0];

  return (
    <section className="db-ready" aria-label="Your interview readiness">
      <div className="db-ready-score">
        <h2>Interview readiness</h2>
        <p className="db-ready-number"><count-up value={readiness} /><span>/100</span></p>
        <p>{readinessLabel(readiness)}</p>
        <p className="db-ready-note">From your last 5 interviews. The newest counts most.</p>
        {weakAnswers > 0 && (
          <button className="s-btn small" onClick={() => nav("/practice")}>
            Fix {weakAnswers} weak {weakAnswers === 1 ? "answer" : "answers"}
          </button>
        )}
      </div>
      <div>
        <h3>Score over time</h3>
        {trend.length > 1 ? <TrendChart points={trend} /> : <p className="db-ready-note">Finish one more interview to see your trend.</p>}
      </div>
      {rubric && (
        <div>
          <h3>What your scores are made of</h3>
          <Scorecard rubric={rubric} />
          <p className="db-ready-note"><strong>Work on {weakest.label.toLowerCase()} next.</strong> {weakest.tip}</p>
        </div>
      )}
    </section>
  );
}
