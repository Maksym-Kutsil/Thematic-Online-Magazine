"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, setToken, type CurrentUser } from "./api";

interface AuthContextValue {
  user: CurrentUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // One-time, client-only read of localStorage after mount: this intentionally
    // runs after the initial (SSR-matching) render to avoid a hydration mismatch.
    const token = typeof window !== "undefined" ? window.localStorage.getItem("auth_token") : null;
    const storedUser = typeof window !== "undefined" ? window.localStorage.getItem("auth_user") : null;
    if (token && storedUser) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const applyAuth = useCallback((accessToken: string, nextUser: CurrentUser) => {
    setToken(accessToken);
    window.localStorage.setItem("auth_user", JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await api.login({ email, password });
      applyAuth(result.accessToken, result.user);
    },
    [applyAuth],
  );

  const register = useCallback(
    async (email: string, password: string, displayName: string) => {
      const result = await api.register({ email, password, displayName });
      applyAuth(result.accessToken, result.user);
    },
    [applyAuth],
  );

  const logout = useCallback(() => {
    setToken(null);
    window.localStorage.removeItem("auth_user");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
