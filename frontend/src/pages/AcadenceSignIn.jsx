import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import API_URL from "../config.js";
import { whenAwake } from "../suite/whenAwake.js";

// Pages an Acadence study plan can point at
const PAGES = ["/interview", "/practice"];

/** Landing page for people opening Voca AI from Acadence: signs them in and moves on. */
export default function AcadenceSignIn() {
  const nav = useNavigate();
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return; // the code only works once
    started.current = true;

    const params = new URLSearchParams(window.location.hash.slice(1));
    const code = params.get("code");
    const page = PAGES.includes(params.get("to")) ? params.get("to") : "/dashboard";
    window.history.replaceState(null, "", window.location.pathname);
    if (!code) {
      setError("This sign-in link is incomplete.");
      return;
    }

    whenAwake(() => axios.post(`${API_URL}/api/auth/acadence`, { code }))
      .then(({ data }) => {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        nav(page, { replace: true });
      })
      .catch((err) => setError(err.response?.data?.message || "We couldn't sign you in. Please try again."));
  }, [nav]);

  return (
    <main className="auth">
      <suite-signal mood={error ? "sad" : "think"} style={{ "--size": "112px" }} aria-hidden="true" />
      <h1 className="s-display" role="status">{error ? "Sign-in didn't work" : "Signing you in..."}</h1>
      <p className="s-muted">{error || "Bringing over your Acadence account. The server can take up to a minute to wake up."}</p>
      {error && <Link to="/login">Log in to Voca AI instead</Link>}
    </main>
  );
}
