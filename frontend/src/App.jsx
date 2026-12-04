import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import Bots from "./pages/Bots.jsx";
import BotDetail from "./pages/BotDetail.jsx";
import Team from "./pages/Team.jsx";
import Widget from "./pages/Widget.jsx";

function RequireAuth() {
  const { user, loading } = useAuth();
  if (loading) return <div className="center muted">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Layout><Outlet /></Layout>;
}

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/widget/:botId" element={<Widget />} />
      <Route element={<RequireAuth />}>
        <Route index element={<Bots />} />
        <Route path="bots/:botId" element={<BotDetail />} />
        <Route path="team" element={<Team />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
