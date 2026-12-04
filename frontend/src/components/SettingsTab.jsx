import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";

export default function SettingsTab({ bot, onSaved }) {
  const { can } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: bot.name, system_prompt: bot.system_prompt, temperature: bot.temperature });
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const editable = can("ADMIN", "MANAGER");

  async function save(e) {
    e.preventDefault();
    setMsg(""); setError("");
    try {
      onSaved(await api.updateBot(bot.id, { ...form, temperature: Number(form.temperature) }));
      setMsg("Saved.");
    } catch (err) { setError(err.message); }
  }

  async function remove() {
    if (!window.confirm(`Delete "${bot.name}" with all its documents and conversations? This cannot be undone.`)) return;
    try { await api.deleteBot(bot.id); navigate("/"); } catch (err) { setError(err.message); }
  }

  return (
    <form className="narrow stack" onSubmit={save}>
      <label>Name<input disabled={!editable} required value={form.name} maxLength={100} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
      <label>Instructions for the bot
        <textarea disabled={!editable} rows={5} maxLength={4000} value={form.system_prompt} onChange={(e) => setForm({ ...form, system_prompt: e.target.value })} />
      </label>
      <label>Creativity: {Number(form.temperature).toFixed(1)} <span className="muted small">(lower = more consistent answers)</span>
        <input disabled={!editable} type="range" min="0" max="1" step="0.1" value={form.temperature} onChange={(e) => setForm({ ...form, temperature: e.target.value })} />
      </label>
      {error && <p className="error-text">{error}</p>}
      {msg && <p className="ok-text">{msg}</p>}
      {editable && <button className="btn">Save changes</button>}
      {can("ADMIN") && <button type="button" className="btn danger-btn" onClick={remove}>Delete chatbot</button>}
    </form>
  );
}
