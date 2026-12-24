import Headline from "../suite/Headline";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const QUESTION = "So, tell me about a time something went wrong.";
const ANSWERS = [
  { text: "Nothing ever goes wrong for me.", mood: "sad", reply: "Hmm. I'd ask you to try again. Everyone has a story, and I want to hear what you learned." },
  { text: "Our demo crashed, so I switched to a recording and fixed it that night.", mood: "happy", reply: "Now that's an answer! A real problem, what you did, and how it ended. What would you do differently?" },
  { text: "Um, basically, you know, stuff happened.", mood: "think", reply: "Three filler words and no story. Pick one moment and tell me what you did first." },
];

const STEPS = [
  ["Bring your resume", "Add your resume and a job post. The questions will be about your projects and that job."],
  ["Talk it through", "Answer out loud or type. In a real interview, the interviewer asks follow-ups about what you just said."],
  ["See what to fix", "Get a score for each answer, how fast you spoke, and another go at your weakest ones."],
];

export default function Home() {
  const nav = useNavigate();
  const [answer, setAnswer] = useState(null);
  const signedIn = Boolean(localStorage.getItem("token"));

  return (
    <>
      <header className="db-header s-wrap">
        <span className="db-logo">Voca AI</span>
        <Link className="s-btn quiet small" to={signedIn ? "/dashboard" : "/login"}>{signedIn ? "My interviews" : "Log in"}</Link>
      </header>
      <main className="voca-home s-wrap">
        <section className="voca-hero">
          <div>
            <h1 className="s-display"><Headline>Say it here first</Headline></h1>
            <p>Practise interviews with someone who listens, asks back and tells you honestly how it went.</p>
            <button className="s-btn" onClick={() => nav(signedIn ? "/interview" : "/signup")}>Start an interview</button>
          </div>
          <div className="voca-demo">
            <suite-signal mood={answer ? answer.mood : "talk"} aria-hidden="true" />
            <p className="line" aria-live="polite">{answer ? answer.reply : QUESTION}</p>
            <div className="voca-demo-choices">
              {answer ? (
                <button onClick={() => setAnswer(null)}>Let me answer again</button>
              ) : (
                ANSWERS.map((a) => <button key={a.text} onClick={() => setAnswer(a)}>“{a.text}”</button>)
              )}
            </div>
          </div>
        </section>
        <section className="voca-how">
          {STEPS.map(([title, text]) => (
            <div key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </section>
        <footer className="s-muted">Created by Nandini Mittal. Questions? <a href="mailto:nandinimittal2704@gmail.com">Send an email</a>.</footer>
      </main>
    </>
  );
}
