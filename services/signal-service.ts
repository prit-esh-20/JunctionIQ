import { DEMO_SIGNAL_STATE } from "@/lib/demo-data";
import { apiRequest } from "@/services/api-client";
import type { SignalPhaseId, SignalStateResponse } from "@/types";

export const signalService = {
  async getState(junctionId = "demo-j1"): Promise<{ data: SignalStateResponse; source: "api" | "demo" }> {
    try {
      const data = await apiRequest<SignalStateResponse>(
        `/api/signals/state?junction_id=${encodeURIComponent(junctionId)}`
      );
      return { data, source: "api" };
    } catch {
      return { data: DEMO_SIGNAL_STATE, source: "demo" };
    }
  },

  async sendControlCommand(payload: {
    junction_id: string;
    requested_phase: Exclude<SignalPhaseId, "AMBER_CLEARANCE">;
    reason: string;
    simulation_only: boolean;
  }): Promise<{ message: string; controller_connected: boolean; active_phase: string; source: "api" | "demo" }> {
    try {
      const res = await apiRequest<{
        message: string;
        controller_connected: boolean;
        junction: { active_phase: string };
      }>("/api/signals/control", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return {
        message: res.message,
        controller_connected: res.controller_connected,
        active_phase: res.junction.active_phase,
        source: "api",
      };
    } catch (error) {
      if (error instanceof TypeError) {
        return {
          message: `Simulated phase transition to ${payload.requested_phase} applied locally (backend & physical controller disconnected).`,
          controller_connected: false,
          active_phase: payload.requested_phase,
          source: "demo",
        };
      }
      throw error;
    }
  },
};
