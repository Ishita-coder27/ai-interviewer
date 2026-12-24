import { useEffect, useRef, useState } from "react";
import axios from "axios";
import API_URL from "../config.js";
import { authHeaders } from "../interviewInfo.js";

const MAX_PDF_MB = 5;
const MAX_JOB = 8000;

/**
 * Lets someone base the interview on their resume and a job description.
 * `value` is { resume: null | { id, name } | { text, name }, job: "" }.
 */
export default function PersonalSetup({ value, onChange }) {
  const [saved, setSaved] = useState([]);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);
  const { resume, job } = value;

  useEffect(() => {
    let active = true;
    axios
      .get(`${API_URL}/api/resumes`, { headers: authHeaders() })
      .then(({ data }) => active && setSaved(data))
      .catch(() => {}); // uploading a PDF still works without saved resumes
    return () => { active = false; };
  }, []);

  const setResume = (next) => {
    setError("");
    onChange({ ...value, resume: next });
  };

  const upload = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // so the same file can be picked again
    if (!file) return;
    if (file.type !== "application/pdf") return setError("Please choose a PDF file.");
    if (file.size > MAX_PDF_MB * 1024 * 1024) return setError(`That file is too large. The limit is ${MAX_PDF_MB} MB.`);

    setReading(true);
    setError("");
    try {
      const { data } = await axios.post(`${API_URL}/api/resumes/read`, file, {
        headers: { ...authHeaders(), "Content-Type": "application/pdf" },
      });
      setResume({ text: data.text, name: file.name });
    } catch (err) {
      setError(err.response?.data?.message || "We couldn't read that file. Please try again.");
    }
    setReading(false);
  };

  return (
    <section className="iv-personal">
      <div className="iv-section-label">Make it about you (optional)</div>
      <p className="iv-personal-help">
        Add your resume, a job description, or both. You'll be asked about your own projects and the skills that job needs.
      </p>

      <div className="iv-personal-grid">
        <div>
          <span className="iv-field-label" id="resume-label">Your resume</span>
          {resume ? (
            <div className="iv-chosen">
              <span>{resume.name}</span>
              <button type="button" onClick={() => setResume(null)}>Remove</button>
            </div>
          ) : (
            <div className="iv-resume-options" role="group" aria-labelledby="resume-label">
              {saved.length > 0 && (
                <select
                  aria-label="Choose a saved resume"
                  value=""
                  onChange={(e) => {
                    const pick = saved.find((r) => r._id === e.target.value);
                    if (pick) setResume({ id: pick._id, name: pick.name });
                  }}
                >
                  <option value="">Choose from Resume Lab...</option>
                  {saved.map((r) => (
                    <option key={r._id} value={r._id}>{r.name} ({r.overall}/100)</option>
                  ))}
                </select>
              )}
              <button type="button" onClick={() => fileRef.current.click()} disabled={reading}>
                {reading ? "Reading your resume..." : "Upload a PDF"}
              </button>
              <input ref={fileRef} type="file" accept="application/pdf" onChange={upload} hidden />
            </div>
          )}
          {resume?.id && !job && <p className="iv-personal-note">We'll use the job description you saved with it, if there was one.</p>}
          {error && <p className="iv-personal-error" role="alert">{error}</p>}
        </div>

        <label>
          <span className="iv-field-label">Job description</span>
          <textarea
            value={job}
            maxLength={MAX_JOB}
            onChange={(e) => onChange({ ...value, job: e.target.value })}
            placeholder="Paste the job post here"
          />
        </label>
      </div>
    </section>
  );
}
