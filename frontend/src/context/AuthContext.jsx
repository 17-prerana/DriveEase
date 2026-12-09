import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, TOKEN_KEY } from '../services/api';

const AuthContext = createContext(null);
const USER_KEY = 'driveease_user';

function readUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch { return null; }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(readUser);
  const [loading, setLoading] = useState(Boolean(token));

  const saveSession = (nextToken, nextUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken); setUser(nextUser); setLoading(false);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY);
    setToken(null); setUser(null);
  };

  useEffect(() => {
    const handleUnauthorized = (event) => {
      const failedToken = event.detail?.token;
      const currentToken = localStorage.getItem(TOKEN_KEY);
      if (!failedToken || failedToken === currentToken) { logout(); setLoading(false); }
    };
    window.addEventListener('driveease:unauthorized', handleUnauthorized);
    if (!token) { setLoading(false); return () => window.removeEventListener('driveease:unauthorized', handleUnauthorized); }

    let active = true;
    const sessionToken = token;
    setLoading(true);
    authApi.profile()
      .then(({ data }) => { if (active && localStorage.getItem(TOKEN_KEY) === sessionToken) setUser(data.user); })
      .catch(() => { if (active && localStorage.getItem(TOKEN_KEY) === sessionToken) logout(); })
      .finally(() => { if (active) setLoading(false); });

    return () => window.removeEventListener('driveease:unauthorized', handleUnauthorized);
  }, [token]);

  const value = useMemo(() => ({ token, user, loading, isAuthenticated: Boolean(token && user), saveSession, logout }), [token, user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
