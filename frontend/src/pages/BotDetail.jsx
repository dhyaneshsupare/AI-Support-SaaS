import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import ChatBox from "../components/ChatBox.jsx";
import DocumentsTab from "../components/DocumentsTab.jsx";
import ConversationsTab from "../components/ConversationsTab.jsx";
import SettingsTab from "../components/SettingsTab.jsx";
import EmbedTab from "../components/EmbedTab.jsx";

const TABS = ["Documents", "Test chat", "Conversations", "Settings", "Embed"];

export default function BotDetail() {
  const { botId } = useParams();
  const [bot, setBot] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("Documents");

  useEffect(() => { api.getBot(botId).then(setBot).catch((e) => setError(e.message)); }, [botId]);

  if (error) return <><p className="error-text">{error}</p><Link to="/">Back to chatbots</Link></>;
  if (!bot) return <p className="muted">Loading…</p>;

  return (
    <>
      <p className="small"><Link to="/">← Chatbots</Link></p>
      <h1>{bot.name}</h1>
      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={t === tab ? "tab active" : "tab"} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      {tab === "Documents" && <DocumentsTab botId={bot.id} />}
      {tab === "Test chat" && <div className="narrow"><ChatBox botId={bot.id} /></div>}
      {tab === "Conversations" && <ConversationsTab botId={bot.id} />}
      {tab === "Settings" && <SettingsTab bot={bot} onSaved={setBot} />}
      {tab === "Embed" && <EmbedTab botId={bot.id} />}
    </>
  );
}
