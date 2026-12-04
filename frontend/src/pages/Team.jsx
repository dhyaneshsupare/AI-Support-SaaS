import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";

const ROLE_HELP = {
  ADMIN: "Everything, including team and deleting chatbots",
  MANAGER: "Create and edit chatbots, manage documents",
  VIEWER: "Read-only: chatbots, documents and conversations",
};

export default function Team() {
  const { user } = useAuth();
  const [users, setUsers] = useState(null);
  const [form, setForm] = useState({ email: "", password: "", role: "VIEWER" });
  const [error, setError] = useState("");

  useEffect(() => { api.listUsers().then(setUsers).catch((e) => setError(e.message)); }, []);

  async function add(e) {
    e.preventDefault();
    setError("");
    try {
      const u = await api.addUser(form);
      setUsers((list) => [...list, u]);
      setForm({ email: "", password: "", role: "VIEWER" });
    } catch (err) { setError(err.message); }
  }

  async function remove(u) {
    if (!window.confirm(`Remove ${u.email}?`)) return;
    try { await api.removeUser(u.id); setUsers((l) => l.filter((x) => x.id !== u.id)); } catch (err) { setError(err.message); }
  }

  return (
    <>
      <h1>Team</h1>
      <form className="row wrap" onSubmit={add}>
        <input type="email" required placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" required minLength={8} maxLength={72} placeholder="Temporary password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} title={ROLE_HELP[form.role]}>
          <option value="VIEWER">Viewer</option><option value="MANAGER">Manager</option><option value="ADMIN">Admin</option>
        </select>
        <button className="btn">Add member</button>
      </form>
      <p className="muted small">{ROLE_HELP[form.role]}</p>
      {error && <p className="error-text">{error}</p>}
      {users === null ? <p className="muted">Loading…</p> : (
        <table className="table">
          <thead><tr><th>Email</th><th>Role</th><th /></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.email}{u.id === user.id && <span className="muted"> (you)</span>}</td>
                <td>{u.role}</td>
                <td>{u.id !== user.id && <button className="link-btn danger" onClick={() => remove(u)}>Remove</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
