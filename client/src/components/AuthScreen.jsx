import { useState } from "react";
import { CheckCircle2, ListTodo, LockKeyhole, Mail, UserRound } from "lucide-react";

export default function AuthScreen({ onAuthenticate, busy, error }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const isRegister = mode === "register";

  function change(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    await onAuthenticate(mode, form);
  }

  return (
    <main className="auth-shell">
      <section className="auth-story">
        <div className="brand brand-light"><span className="brand-mark"><CheckCircle2 size={21} /></span> TaskFlow</div>
        <div className="story-copy">
          <span className="eyebrow eyebrow-light">MAKE SPACE FOR WHAT MATTERS</span>
          <h1>A calmer way to get things done.</h1>
          <p>Bring your tasks into one clear space. Plan your day, keep your focus, and celebrate the progress you make.</p>
          <div className="story-points">
            <span><CheckCircle2 size={17} /> Your own private task space</span>
            <span><CheckCircle2 size={17} /> Simple priorities and due dates</span>
            <span><CheckCircle2 size={17} /> Progress at a glance</span>
          </div>
        </div>
        <div className="story-foot">Plan thoughtfully. Finish confidently.</div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-icon"><ListTodo size={25} /></div>
          <span className="eyebrow">WELCOME TO TASKFLOW</span>
          <h2>{isRegister ? "Create your account" : "Welcome back"}</h2>
          <p className="auth-subtitle">{isRegister ? "A few details and your workspace is ready." : "Sign in to pick up where you left off."}</p>
          <form onSubmit={submit} className="auth-form">
            {isRegister && <label>Your name<div className="field"><UserRound size={17} /><input name="name" value={form.name} onChange={change} placeholder="Your name" autoComplete="name" required minLength="2" /></div></label>}
            <label>Email address<div className="field"><Mail size={17} /><input name="email" type="email" value={form.email} onChange={change} placeholder="you@example.com" autoComplete="email" required /></div></label>
            <label>Password<div className="field"><LockKeyhole size={17} /><input name="password" type="password" value={form.password} onChange={change} placeholder="At least 8 characters" autoComplete={isRegister ? "new-password" : "current-password"} minLength="8" required /></div></label>
            {error && <div className="alert alert-error" role="alert">{error}</div>}
            <button className="button button-primary button-wide" disabled={busy}>{busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"}</button>
          </form>
          <p className="auth-switch">{isRegister ? "Already have an account?" : "New to TaskFlow?"} <button onClick={() => { setMode(isRegister ? "login" : "register"); }} type="button">{isRegister ? "Sign in" : "Create an account"}</button></p>
        </div>
      </section>
    </main>
  );
}
