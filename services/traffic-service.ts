import { DEMO_ACTIVITY, DEMO_OVERVIEW } from "@/lib/demo-data";
import { apiRequest } from "@/services/api-client";
import type { ActivityLogItem, SystemSettingsConfig, TrafficOverview } from "@/types";
import { DEFAULT_SYSTEM_SETTINGS } from "@/lib/demo-data";

export const trafficService = {
  async getOverview(): Promise<{ data: TrafficOverview; source: "api" | "demo" }> {
    try {
      const data = await apiRequest<TrafficOverview>("/api/traffic/overview");
      return { data, source: "api" };
    } catch {
      return { data: DEMO_OVERVIEW, source: "demo" };
    }
  },

  async getActivity(category = "all"): Promise<{ data: ActivityLogItem[]; source: "api" | "demo" }> {
    try {
      const qs = category !== "all" ? `?category=${encodeURIComponent(category)}` : "";
      const data = await apiRequest<ActivityLogItem[]>(`/api/activity${qs}`);
      return { data, source: "api" };
    } catch {
      const filtered = category === "all" ? DEMO_ACTIVITY : DEMO_ACTIVITY.filter((a) => a.category === category);
      return { data: filtered, source: "demo" };
    }
  },

  async getSettings(): Promise<{ data: SystemSettingsConfig; source: "api" | "demo" }> {
    try {
      const data = await apiRequest<SystemSettingsConfig>("/api/settings");
      return { data, source: "api" };
    } catch {
      return { data: DEFAULT_SYSTEM_SETTINGS, source: "demo" };
    }
  },

  async updateSettings(payload: SystemSettingsConfig): Promise<{ data: SystemSettingsConfig; source: "api" | "demo" }> {
    try {
      const data = await apiRequest<SystemSettingsConfig>("/api/settings", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      return { data, source: "api" };
    } catch (error) {
      if (error instanceof TypeError) {
        return { data: payload, source: "demo" };
      }
      throw error;
    }
  },

  async submitContact(payload: {
    name: string;
    email: string;
    organization: string;
    topic: string;
    message: string;
  }): Promise<{ status: string; message: string; source: "api" | "demo" }> {
    try {
      const res = await apiRequest<{ status: string; message: string }>("/api/contact", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify(payload),
      });
      return { ...res, source: "api" };
    } catch (error) {
      if (error instanceof TypeError) {
        return {
          status: "queued_demo",
          source: "demo",
          message: "Backend API is offline; inquiry validated locally in demonstration mode.",
        };
      }
      throw error;
    }
  },
};
