import { apiRequest, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from "@/services/api-client";
import type { AuthResponse, User } from "@/types";

const DEMO_USER_TEMPLATE: User = {
  id: 1,
  full_name: "Aarav Mehta",
  email: "operator@junctioniq.demo",
  role: "Lead Traffic Operator (Demo)",
  organization: "JunctionIQ Prototype Lab",
  created_at: new Date().toISOString(),
};

function persistSession(token: string, user: User, remember: boolean): void {
  if (typeof window === "undefined") return;
  const target = remember ? window.localStorage : window.sessionStorage;
  const other = remember ? window.sessionStorage : window.localStorage;
  other.removeItem(TOKEN_STORAGE_KEY);
  other.removeItem(USER_STORAGE_KEY);
  target.setItem(TOKEN_STORAGE_KEY, token);
  target.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(USER_STORAGE_KEY);
  window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  window.sessionStorage.removeItem(USER_STORAGE_KEY);
}

export function readCachedUser(): User | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_STORAGE_KEY) || window.sessionStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export const authService = {
  async login(email: string, password: string, remember: boolean): Promise<{ data: AuthResponse; mode: "api" | "demo" }> {
    try {
      const data = await apiRequest<AuthResponse>("/api/auth/login", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email, password }),
      });
      persistSession(data.access_token, data.user, remember);
      return { data, mode: "api" };
    } catch (error) {
      // Allow explicit local demo account sign-in ONLY when backend is unreachable
      const isNetworkFailure = error instanceof TypeError;
      if (isNetworkFailure && email.trim().toLowerCase() === "operator@junctioniq.demo" && password === "JunctionIQ#2026") {
        const demoResponse: AuthResponse = {
          access_token: "demo-local-session-token",
          token_type: "bearer",
          user: DEMO_USER_TEMPLATE,
        };
        persistSession(demoResponse.access_token, demoResponse.user, remember);
        return { data: demoResponse, mode: "demo" };
      }
      throw error;
    }
  },

  async register(full_name: string, email: string, password: string): Promise<{ data: AuthResponse; mode: "api" }> {
    const data = await apiRequest<AuthResponse>("/api/auth/register", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ full_name, email, password }),
    });
    persistSession(data.access_token, data.user, true);
    return { data, mode: "api" };
  },

  async forgotPassword(email: string): Promise<{ message: string; email_delivery_configured: boolean }> {
    try {
      return await apiRequest<{ message: string; email_delivery_configured: boolean }>("/api/auth/forgot-password", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email }),
      });
    } catch (error) {
      if (error instanceof TypeError) {
        return {
          email_delivery_configured: false,
          message:
            "Backend API is currently offline. Password reset requires the FastAPI auth service and an outbound email provider.",
        };
      }
      throw error;
    }
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      const user = await apiRequest<User>("/api/auth/me");
      if (typeof window !== "undefined") {
        const storage = window.localStorage.getItem(TOKEN_STORAGE_KEY)
          ? window.localStorage
          : window.sessionStorage;
        storage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      }
      return user;
    } catch {
      return readCachedUser();
    }
  },

  async updateProfile(full_name: string, organization: string): Promise<User> {
    try {
      const user = await apiRequest<User>("/api/auth/profile", {
        method: "PATCH",
        body: JSON.stringify({ full_name, organization }),
      });
      return user;
    } catch (error) {
      if (error instanceof TypeError) {
        const cached = readCachedUser() || DEMO_USER_TEMPLATE;
        const updated = { ...cached, full_name, organization };
        if (typeof window !== "undefined") {
          window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
        }
        return updated;
      }
      throw error;
    }
  },
};
