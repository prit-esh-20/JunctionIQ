import { DEMO_JUNCTIONS } from "@/lib/demo-data";
import { apiRequest } from "@/services/api-client";
import type { Junction } from "@/types";

export const junctionService = {
  async list(): Promise<{ data: Junction[]; source: "api" | "demo" }> {
    try {
      const data = await apiRequest<Junction[]>("/api/junctions");
      return { data, source: "api" };
    } catch {
      return { data: DEMO_JUNCTIONS, source: "demo" };
    }
  },

  async getById(id: string): Promise<{ data: Junction | null; source: "api" | "demo" }> {
    try {
      const data = await apiRequest<Junction>(`/api/junctions/${encodeURIComponent(id)}`);
      return { data, source: "api" };
    } catch {
      return {
        data: DEMO_JUNCTIONS.find((j) => j.id === id) || null,
        source: "demo",
      };
    }
  },
};
