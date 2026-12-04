import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api, getToken, setToken, setUnauthorizedHandler } from "./api.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  const logout = useCallback(() => { setToken(null); setUser(null); }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!getToken()) return;
    api.me().then(setUser).catch(() => setToken(null)).finally(() => setLoading(false));
  }, [logout]);

  const signIn = async (tokenResponse) => {
    setToken(tokenResponse.access_token);
    setUser(await api.me());
  };

  const login = async (email, password) => signIn(await api.login(email, password));
  const register = async (email, password, org) => signIn(await api.register(email, password, org));

  const can = (...roles) => Boolean(user && roles.includes(user.role));

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, can }}>
      {children}
    </AuthContext.Provider>
  );
}
