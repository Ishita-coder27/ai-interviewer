export const ROLES = [
  { id: "frontend", label: "Frontend Dev", icon: "", desc: "React, CSS, JS" },
  { id: "backend", label: "Backend Dev", icon: "", desc: "Node.js, APIs, DB" },
  { id: "fullstack", label: "Full Stack", icon: "", desc: "End-to-end Dev" },
  { id: "dsa", label: "DSA", icon: "", desc: "Algorithms & DS" },
  { id: "system", label: "System Design", icon: "", desc: "Architecture" },
  { id: "hr", label: "HR Round", icon: "", desc: "Behavioral" },
];

export const roleLabel = (id) => ROLES.find((r) => r.id === id)?.label || id;

/** Grades are green when good, amber in the middle and red when there is work to do. */
export const gradeColor = (grade) =>
  ["A", "B"].includes(grade) ? "var(--s-good)" : grade === "C" ? "var(--s-warn)" : "var(--s-bad)";

export const authHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const ACADENCE_URL = (import.meta.env.VITE_ACADENCE_URL || "").replace(/\/+$/, "");

/** Opens Acadence's course generator with this topic filled in. Null if Acadence isn't linked. */
export const courseLink = (topic, difficulty) =>
  ACADENCE_URL
    ? `${ACADENCE_URL}/dashboard/allcourses?${new URLSearchParams({ topic, level: (difficulty || "").toLowerCase() })}`
    : null;

export const STYLES = [
  { id: "friendly", label: "Friendly mentor", desc: "Encouraging. Good for a first try." },
  { id: "senior", label: "Tough senior engineer", desc: "Questions vague claims and asks about trade-offs." },
  { id: "manager", label: "Hiring manager", desc: "Cares about impact, ownership and teamwork." },
];

export const MODES = [
  { id: "practice", label: "Practice", desc: "See your score and a model answer after every question." },
  { id: "real", label: "Real interview", desc: "Follow-up questions and no scores until the end." },
];

export const RUBRIC = [
  { key: "relevance", label: "Relevance", tip: "Answer the exact question first, then add detail." },
  { key: "depth", label: "Depth", tip: "Explain how and why, not only what." },
  { key: "structure", label: "Structure", tip: "Use a clear order: situation, what you did, result." },
  { key: "examples", label: "Examples", tip: "Back up each claim with something you built or saw." },
];

export const readinessLabel = (score) =>
  score >= 75 ? "Ready for real interviews" : score >= 55 ? "Getting close" : "Keep practising";

/** Comfortable speaking pace is roughly 110 to 160 words a minute. */
export const paceLabel = (wpm) => (wpm < 110 ? "a little slow" : wpm > 160 ? "a little fast" : "a comfortable pace");
