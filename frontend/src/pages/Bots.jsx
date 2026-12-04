import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";

export default function Bots() {
  const { can } = useAuth();
  const [bots, setBots] = useState(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { api.listBots().then(setBots).catch((e) => setError(e.message)); }, []);

  async function create(e) {
    e.preventDefault();
    setError("");
    try {
      const bot = await api.createBot({ name });
      setBots((b) => [...b, bot]);
      setName("");
    } catch (err) { setError(err.message); }
  }

  return (
    <>
      <h1>Chatbots</h1>
      {can("ADMIN", "MANAGER") && (
        <form className="row" onSubmit={create}>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="New chatbot name, e.g. Billing support" maxLength={100} />
          <button className="btn">Create chatbot</button>
        </form>
      )}
      {error && <p className="error-text">{error}</p>}
      {bots === null ? <p className="muted">Loading…</p> : bots.length === 0 ? (
        <p className="muted">No chatbots yet. {can("ADMIN", "MANAGER") ? "Create your first one above." : "Ask an admin to create one."}</p>
      ) : (
        <div className="grid">
          {bots.map((b) => (
            <Link key={b.id} to={`/bots/${b.id}`} className="card bot-card">
              <h3>{b.name}</h3>
              <p className="muted small">Created {new Date(b.created_at).toLocaleDateString()}</p>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
