import { DEMO_ALERTS } from "@/lib/demo-data";
import { apiRequest } from "@/services/api-client";
import type { AlertItem } from "@/types";

export const alertService = {
  async list(filters?: {
    severity?: string;
    category?: string;
    status?: string;
  }): Promise<{ data: AlertItem[]; source: "api" | "demo" }> {
    try {
      const params = new URLSearchParams();
      if (filters?.severity && filters.severity !== "all") params.set("severity", filters.severity);
      if (filters?.category && filters.category !== "all") params.set("category", filters.category);
      if (filters?.status && filters.status !== "all") params.set("status", filters.status);
      const qs = params.toString();
      const data = await apiRequest<AlertItem[]>(`/api/alerts${qs ? `?${qs}` : ""}`);
      return { data, source: "api" };
    } catch {
      let rows = [...DEMO_ALERTS];
      if (filters?.severity && filters.severity !== "all") {
        rows = rows.filter((a) => a.severity === filters.severity);
      }
      if (filters?.category && filters.category !== "all") {
        rows = rows.filter((a) => a.category === filters.category);
      }
      if (filters?.status && filters.status !== "all") {
        rows = rows.filter((a) => a.status === filters.status);
      }
      return { data: rows, source: "demo" };
    }
  },

  async acknowledge(id: string): Promise<AlertItem | null> {
    try {
      return await apiRequest<AlertItem>(`/api/alerts/${encodeURIComponent(id)}/acknowledge`, { method: "POST" });
    } catch {
      return null;
    }
  },

  async resolve(id: string): Promise<AlertItem | null> {
    try {
      return await apiRequest<AlertItem>(`/api/alerts/${encodeURIComponent(id)}/resolve`, { method: "POST" });
    } catch {
      return null;
    }
  },
};
