import { buildDemoAnalytics } from "@/lib/demo-data";
import { apiRequest } from "@/services/api-client";
import type { AnalyticsResponse } from "@/types";

export const analyticsService = {
  async getAnalytics(range = "24h", approach = "All"): Promise<{ data: AnalyticsResponse; source: "api" | "demo" }> {
    try {
      const data = await apiRequest<AnalyticsResponse>(
        `/api/analytics?range=${encodeURIComponent(range)}&approach=${encodeURIComponent(approach)}`
      );
      return { data, source: "api" };
    } catch {
      return { data: buildDemoAnalytics(range, approach), source: "demo" };
    }
  },
};
