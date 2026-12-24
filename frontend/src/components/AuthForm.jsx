import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import API_URL from "../config.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

/** The login and signup pages. `mode` is "login" or "signup". */
export default function AuthForm({ mode }) {
  const nav = useNavigate();
  const signup = mode === "signup";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    if (signup && name.length < 2) return setError("Please enter your name.");
    if (!EMAIL.test(email)) return setError("Please enter a valid email address.");
    if (!form.password) return setError("Please enter your password.");
    if (signup && !STRONG_PASSWORD.test(form.password)) {
      return setError("Use at least 8 characters with a capital letter, a small letter, a number and a symbol.");
    }

    setError("");
    setLoading(true);
    try {
      const body = { email, password: form.password, ...(signup && { name }) };
      const { data } = await axios.post(`${API_URL}/api/auth/${mode}`, body);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      nav("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "We couldn't reach the server. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="auth">
      <suite-signal mood={error ? "sad" : loading ? "think" : "idle"} style={{ "--size": "88px" }} aria-hidden="true" />
      <form onSubmit={submit} noValidate>
        <h1 className="s-display">{signup ? "Nice to meet you" : "Welcome back"}</h1>
        {signup && <label>Name<input value={form.name} onChange={set("name")} autoComplete="name" /></label>}
        <label>Email<input type="email" value={form.email} onChange={set("email")} autoComplete="email" /></label>
        <label>Password<input type="password" value={form.password} onChange={set("password")} autoComplete={signup ? "new-password" : "current-password"} /></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="s-btn" disabled={loading}>{loading ? "One moment..." : signup ? "Create account" : "Log in"}</button>
      </form>
      <p>
        {signup ? "Already have an account? " : "New here? "}
        <Link to={signup ? "/login" : "/signup"}>{signup ? "Log in" : "Create an account"}</Link>
      </p>
    </main>
  );
}
