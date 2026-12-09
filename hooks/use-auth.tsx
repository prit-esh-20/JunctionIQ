"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authService, clearSession, readCachedUser } from "@/services/auth-service";
import { getStoredToken } from "@/services/api-client";
import type { User } from "@/types";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  authMode: "api" | "demo" | null;
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setUserLocal: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<"api" | "demo" | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setAuthMode(null);
      setIsLoading(false);
      return;
    }

    const cached = readCachedUser();
    if (cached) {
      setUser(cached);
    }

    if (token === "demo-local-session-token") {
      setAuthMode("demo");
      setIsLoading(false);
      return;
    }

    const fetched = await authService.getCurrentUser();
    if (fetched) {
      setUser(fetched);
      setAuthMode("api");
    } else if (!cached) {
      clearSession();
      setUser(null);
      setAuthMode(null);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string, remember: boolean) => {
    const result = await authService.login(email, password, remember);
    setUser(result.data.user);
    setAuthMode(result.mode);
  }, []);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    const result = await authService.register(fullName, email, password);
    setUser(result.data.user);
    setAuthMode(result.mode);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    setAuthMode(null);
  }, []);

  const setUserLocal = useCallback((updated: User) => {
    setUser(updated);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        authMode,
        login,
        register,
        logout,
        refreshUser,
        setUserLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
