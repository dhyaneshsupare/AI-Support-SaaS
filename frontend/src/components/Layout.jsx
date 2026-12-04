import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../auth.jsx";

export default function Layout({ children }) {
  const { user, logout, can } = useAuth();
  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">AI Support</Link>
        <nav>
          <NavLink to="/" end>Chatbots</NavLink>
          {can("ADMIN") && <NavLink to="/team">Team</NavLink>}
        </nav>
        <div className="spacer" />
        <span className="muted small">{user.email} · {user.role}</span>
        <button className="btn ghost" onClick={logout}>Log out</button>
      </header>
      <main className="container">{children}</main>
    </div>
  );
}
