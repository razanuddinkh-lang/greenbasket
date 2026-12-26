"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

type RegisterPayload = { name: string; email: string; photoURL?: string; password: string; role: "customer" | "manager"; storeName?: string };
type AuthValue = { user: User | null; loading: boolean; login: (email: string, password: string) => Promise<User>; register: (data: RegisterPayload) => Promise<void>; logout: () => void; refreshUser: () => Promise<void> };
const AuthContext = createContext<AuthValue | null>(null);
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem("gb_token");
    if (!token) { setUser(null); setLoading(false); return; }
    try { const result = await api<{ user: User }>("/auth/me"); setUser(result.user); }
    catch { localStorage.removeItem("gb_token"); setUser(null); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void refreshUser(); }, [refreshUser]);
  const login = useCallback(async (email: string, password: string) => {
    const result = await api<{ token: string; user: User }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    localStorage.setItem("gb_token", result.token); setUser(result.user); return result.user;
  }, []);
  const register = useCallback(async (data: RegisterPayload) => {
    await api("/auth/register", { method: "POST", body: JSON.stringify(data) });
  }, []);
  const logout = useCallback(() => {
    localStorage.removeItem("gb_token"); setUser(null); window.location.href = "/";
  }, []);
  const value = useMemo(() => ({ user, loading, login, register, logout, refreshUser }), [user, loading, login, register, logout, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error("useAuth must be inside AuthProvider"); return value; }
