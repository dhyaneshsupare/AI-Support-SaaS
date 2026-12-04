import { useState } from "react";

export default function EmbedTab({ botId }) {
  const url = `${window.location.origin}/widget/${botId}`;
  const snippet = `<iframe src="${url}" title="Support chat" style="width:380px;height:560px;border:0;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.15)"></iframe>`;
  const [copied, setCopied] = useState(false);

  async function copy() {
    try { await navigator.clipboard.writeText(snippet); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* ignore */ }
  }

  return (
    <div className="stack narrow">
      <p>Paste this into any web page to show the chat. Customers don't need to log in.</p>
      <textarea readOnly rows={4} value={snippet} onFocus={(e) => e.target.select()} />
      <div className="row">
        <button className="btn" onClick={copy}>{copied ? "Copied!" : "Copy code"}</button>
        <a className="btn ghost" href={url} target="_blank" rel="noreferrer">Open widget</a>
      </div>
      <p className="muted small">While developing, this uses your local address. After you deploy, the snippet will use your real domain.</p>
    </div>
  );
}
