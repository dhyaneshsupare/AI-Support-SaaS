import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";

export default function DocumentsTab({ botId }) {
  const { can } = useAuth();
  const [docs, setDocs] = useState(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const load = useCallback(() => api.listDocuments(botId).then(setDocs).catch((e) => setError(e.message)), [botId]);
  useEffect(() => { load(); }, [load]);

  // while anything is still being indexed, check again every 2 seconds
  const processing = docs?.some((d) => d.status === "processing");
  useEffect(() => {
    if (!processing) return;
    const t = setInterval(load, 2000);
    return () => clearInterval(t);
  }, [processing, load]);

  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      await api.uploadDocument(botId, file);
      await load();
    } catch (err) { setError(err.message); }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function remove(d) {
    if (!window.confirm(`Delete "${d.filename}"? The bot will forget its content.`)) return;
    try { await api.deleteDocument(botId, d.id); await load(); } catch (err) { setError(err.message); }
  }

  return (
    <>
      <p className="muted">Upload PDFs your chatbot should answer from (max 10 MB each).</p>
      {can("ADMIN", "MANAGER") && (
        <label className="btn upload">
          {uploading ? "Uploading…" : "Upload PDF"}
          <input ref={fileRef} type="file" accept="application/pdf,.pdf" hidden onChange={upload} disabled={uploading} />
        </label>
      )}
      {error && <p className="error-text">{error}</p>}
      {docs === null ? <p className="muted">Loading…</p> : docs.length === 0 ? (
        <p className="muted">No documents yet.</p>
      ) : (
        <table className="table">
          <thead><tr><th>File</th><th>Status</th><th>Chunks</th><th>Uploaded</th><th /></tr></thead>
          <tbody>
            {docs.map((d) => (
              <tr key={d.id}>
                <td>{d.filename}</td>
                <td>
                  <span className={`badge ${d.status}`}>{d.status}</span>
                  {d.error && <div className="error-text small">{d.error}</div>}
                </td>
                <td>{d.chunks_count}</td>
                <td>{new Date(d.uploaded_at).toLocaleString()}</td>
                <td>{can("ADMIN", "MANAGER") && <button className="link-btn danger" onClick={() => remove(d)}>Delete</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
