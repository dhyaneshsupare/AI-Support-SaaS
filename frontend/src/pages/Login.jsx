import { useState } from "react";
import { useAuth } from "../auth.jsx";

export default function Login() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ email: "", password: "", org: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "login") await login(form.email, form.password);
      else await register(form.email, form.password, form.org);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="center">
      <form className="card auth" onSubmit={submit}>
        <h1>{mode === "login" ? "Log in" : "Create your workspace"}</h1>
        {mode === "register" && (
          <label>Company name<input required value={form.org} onChange={set("org")} maxLength={100} /></label>
        )}
        <label>Email<input type="email" required autoComplete="email" value={form.email} onChange={set("email")} /></label>
        <label>Password
          <input type="password" required minLength={8} maxLength={72}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={form.password} onChange={set("password")} />
        </label>
        {error && <p className="error-text">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Log in" : "Sign up"}</button>
        <button type="button" className="link-btn" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
          {mode === "login" ? "New here? Create a workspace" : "Already have an account? Log in"}
        </button>
      </form>
    </div>
  );
}
