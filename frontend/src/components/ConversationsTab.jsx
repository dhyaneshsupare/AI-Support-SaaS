import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function ConversationsTab({ botId }) {
  const [sessions, setSessions] = useState(null);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => { api.listSessions(botId).then(setSessions).catch((e) => setError(e.message)); }, [botId]);

  async function open(id) {
    setSelected(id);
    setDetail(null);
    try { setDetail(await api.getSession(botId, id)); } catch (err) { setError(err.message); }
  }

  if (error) return <p className="error-text">{error}</p>;
  if (sessions === null) return <p className="muted">Loading…</p>;
  if (sessions.length === 0) return <p className="muted">No conversations yet. Try the "Test chat" tab.</p>;

  return (
    <div className="split">
      <div className="list">
        {sessions.map((s) => (
          <button key={s.id} className={s.id === selected ? "list-item active" : "list-item"} onClick={() => open(s.id)}>
            <div>{s.preview || "(empty)"}</div>
            <div className="muted small">{s.message_count} messages · {new Date(s.updated_at).toLocaleString()}</div>
          </button>
        ))}
      </div>
      <div className="chat-log readonly">
        {!selected ? <p className="muted">Select a conversation.</p> : !detail ? <p className="muted">Loading…</p> : detail.messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role}`}>
            {m.content}
            {m.sources?.length > 0 && <div className="sources">Sources: {m.sources.join(", ")}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
