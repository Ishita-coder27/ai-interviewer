import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import API_URL from "../config.js";
import InterviewReport from "../components/InterviewReport.jsx";
import { authHeaders } from "../interviewInfo.js";

export default function PastInterview() {
  const { id } = useParams();
  const nav = useNavigate();
  const [session, setSession] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    axios
      .get(`${API_URL}/api/sessions/${id}`, { headers: authHeaders() })
      .then(({ data }) => active && setSession(data))
      .catch((err) => {
        if (!active) return;
        if ([401, 403].includes(err.response?.status)) {
          localStorage.removeItem("token");
          nav("/login");
        } else {
          setError(err.response?.data?.message || "We couldn't load this interview. Please try again.");
        }
      });
    return () => { active = false; };
  }, [id, nav]);

  return (
    <>
      <div className="iv-root">
        <div className="iv-results">
          <h1 className="iv-results-title">Past Interview</h1>
          {session && (
            <p className="iv-results-sub">
              {new Date(session.createdAt).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          )}
          {error && <p className="iv-error" role="alert">{error}</p>}
          {!session && !error && <p className="iv-results-sub">Loading your interview...</p>}
          {session && (
            <InterviewReport
              role={session.role}
              difficulty={session.difficulty}
              report={session}
              questions={session.questions}
              basedOnResume={session.basedOnResume}
              basedOnJob={session.basedOnJob}
            />
          )}
          <button className="iv-back-btn" onClick={() => nav("/dashboard")}>Back to my interviews</button>
        </div>
      </div>
    </>
  );
}
