import { useParams } from "react-router-dom";
import ChatBox from "../components/ChatBox.jsx";

// Public page, meant to be embedded in an <iframe> on a customer's website. No login.
export default function Widget() {
  const { botId } = useParams();
  return (
    <div className="widget">
      <div className="widget-head">Customer Support</div>
      <ChatBox botId={botId} fill />
    </div>
  );
}
