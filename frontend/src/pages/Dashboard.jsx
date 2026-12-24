import Headline from "../suite/Headline";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import API_URL from "../config.js";
import Readiness from "../components/Readiness.jsx";
import { authHeaders, roleLabel } from "../interviewInfo.js";

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    return {};
  }
};

export default function Dashboard() {
  const nav = useNavigate();
  const [user] = useState(readUser);
  const [sessions, setSessions] = useState(null);
  const [error, setError] = useState("");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    nav("/login");
  };

  useEffect(() => {
    let active = true;
    axios
      .get(`${API_URL}/api/sessions/my`, { headers: authHeaders() })
      .then(({ data }) => active && setSessions(data))
      .catch((err) => {
        if (!active) return;
        if ([401, 403].includes(err.response?.status)) {
          localStorage.removeItem("token");
          nav("/login");
        } else setError("We couldn't load your interviews. Please try again.");
      });
    return () => { active = false; };
  }, [nav]);

  const firstName = user.name?.split(" ")[0] || "there";
  const count = sessions?.length || 0;

  return (
    <>
      <header className="db-header s-wrap">
        <button className="db-logo" onClick={() => nav("/")}>Voca AI</button>
        <div className="db-header-right">
          <span className="db-username">{user.name}</span>
          <button className="s-btn quiet small" onClick={logout}>Log out</button>
        </div>
      </header>

      <main className="db-main s-page">
        <section className="db-hello">
          <suite-signal mood={count ? "happy" : "idle"} style={{ "--size": "88px" }} aria-hidden="true" />
          <div>
            <h1 className="s-display"><Headline>{`Hi ${firstName}, ready to talk?`}</Headline></h1>
            <p>{count ? `You've done ${count} ${count === 1 ? "interview" : "interviews"}. Let's beat the last one.` : "Your first interview takes about ten minutes."}</p>
          </div>
          <button className="s-btn" onClick={() => nav("/interview")}>New interview</button>
        </section>

        <Readiness />

        <h2 className="db-section-title">Your interviews</h2>
        {error && <p className="iv-error" role="alert">{error}</p>}
        {!sessions && !error && <p className="s-muted">Loading your interviews...</p>}
        {sessions && !count && (
          <div className="s-card db-empty">
            <p>Nothing here yet. Your scores and reports will show up after your first interview.</p>
          </div>
        )}
        <ul className="db-list s-stagger">
          {sessions?.map((s) => (
            <li key={s._id}>
              <button className="s-card" onClick={() => nav(`/interview/${s._id}`)}>
                <span className="db-grade">{s.grade}</span>
                <span>
                  <strong>{roleLabel(s.role)}</strong>
                  <small>
                    {s.difficulty}
                    {s.mode === "real" && ", real interview"}
                    {(s.basedOnResume || s.basedOnJob) && ", made for you"}
                    {" · "}
                    {new Date(s.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </small>
                </span>
                <b>{s.overallScore}/10</b>
              </button>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
