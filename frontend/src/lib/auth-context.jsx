"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, SESSION_EXPIRED_EVENT } from "@/lib/api";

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

  // Any request can find out that the session has ended. Forgetting the user
  // here makes the private pages go to the login page.
  useEffect(() => {
    function handleExpired() {
      setUser(null);
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired);
  }, []);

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

  // After the user changed their own name or settings
  function updateUser(changedUser) {
    setUser(changedUser);
  }

  // After the account was deleted: there is nothing left to log out from
  function forgetUser() {
    setUser(null);
  }

  function retry() {
    setStatus("loading");
    loadUser();
  }

  return (
    <AuthContext.Provider value={{ user, status, login, register, logout, updateUser, forgetUser, retry }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
