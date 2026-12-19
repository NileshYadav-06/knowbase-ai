"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";

// Shares "who is logged in" with every component,
// so we don't have to pass the user down through props.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // "loading" - still asking the server who is logged in
  // "ready"   - we know the answer (user is null when logged out)
  // "error"   - the server could not be reached
  const [status, setStatus] = useState("loading");

  const loadUser = useCallback(async () => {
    try {
      const data = await api.get("/auth/me");
      setUser(data.user);
      setStatus("ready");
    } catch (error) {
      setUser(null);
      // 401 simply means "not logged in", which is a normal answer
      setStatus(error.status === 401 ? "ready" : "error");
    }
  }, []);

  // The login cookie can't be read by JavaScript, so after a page
  // refresh we ask the server who we are.
  useEffect(() => {
    loadUser();
  }, [loadUser]);

  async function login(values) {
    const data = await api.post("/auth/login", values);
    setUser(data.user);
    setStatus("ready");
  }

  async function register(values) {
    const data = await api.post("/auth/register", values);
    setUser(data.user);
    setStatus("ready");
  }

  async function logout() {
    await api.post("/auth/logout");
    setUser(null);
  }

  function retry() {
    setStatus("loading");
    loadUser();
  }

  return (
    <AuthContext.Provider value={{ user, status, login, register, logout, retry }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
