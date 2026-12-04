import { useEffect, useRef, useState } from "react";
import { storage, streamChat } from "../api.js";

export default function ChatBox({ botId, greeting = "Hi! How can I help you today?", fill = false }) {
  const key = `chat-session:${botId}`;
  const [messages, setMessages] = useState([{ role: "assistant", content: greeting, sources: [] }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const sessionRef = useRef(storage.get(key));
  const abortRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages]);

  const patchLast = (fn) => setMessages((prev) => prev.map((m, i) => (i === prev.length - 1 ? fn(m) : m)));

  async function send(e) {
    e.preventDefault();
    const question = input.trim();
    if (!question || busy) return;
    setInput("");
    setBusy(true);
    setMessages((prev) => [...prev, { role: "user", content: question }, { role: "assistant", content: "", sources: [], pending: true }]);
    abortRef.current = new AbortController();
    try {
      await streamChat(botId, question, sessionRef.current, {
        signal: abortRef.current.signal,
        onToken: (t) => patchLast((m) => ({ ...m, content: m.content + t })),
        onDone: (evt) => {
          sessionRef.current = evt.session_id;
          storage.set(key, evt.session_id);
          patchLast((m) => ({ ...m, sources: evt.sources, pending: false }));
        },
        onError: (msg) => patchLast((m) => ({ ...m, content: m.content || msg, error: true, pending: false })),
      });
    } catch (err) {
      if (err.name !== "AbortError") {
        patchLast((m) => ({ ...m, content: err.message || "Unable to reach the support server.", error: true, pending: false }));
      }
    } finally {
      setBusy(false);
      patchLast((m) => ({ ...m, pending: false }));
    }
  }

  function newConversation() {
    storage.remove(key);
    sessionRef.current = null;
    setMessages([{ role: "assistant", content: greeting, sources: [] }]);
  }

  return (
    <div className={`chat ${fill ? "chat-fill" : ""}`}>
      <div className="chat-log">
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role} ${m.error ? "error" : ""}`}>
            {m.content || (m.pending ? <span className="typing">Thinking…</span> : null)}
            {m.sources?.length > 0 && <div className="sources">Sources: {m.sources.join(", ")}</div>}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form className="chat-input" onSubmit={send}>
        <input
          value={input} onChange={(e) => setInput(e.target.value)} maxLength={1000}
          placeholder="Ask a question..." aria-label="Your message" disabled={busy}
        />
        <button className="btn" disabled={busy || !input.trim()}>Send</button>
      </form>
      <button type="button" className="link-btn small" onClick={newConversation}>Start new conversation</button>
    </div>
  );
}
