"use client";

import React, { useState } from "react";
import { Clock, Footprints, Info, Layers, TrafficCone } from "lucide-react";
import { Junction2DMap } from "@/components/maps/junction-2d-map";
import { Badge } from "@/components/ui/badge";
import { DEMO_SCENARIOS } from "@/lib/demo-data";
import { formatPhaseLabel } from "@/lib/utils";
import type { DemoSimulationScenario } from "@/types";

const SCENARIO_KEYS: DemoSimulationScenario["id"][] = [
  "balanced",
  "heavy_north",
  "heavy_east",
  "all_high",
];

export function InteractiveSimulator() {
  const [selectedId, setSelectedId] = useState<DemoSimulationScenario["id"]>("balanced");
  const scenario = DEMO_SCENARIOS[selectedId];

  return (
    <div className="rounded-3xl border border-[#DADBE8] bg-white p-5 shadow-[0_14px_34px_-18px_rgba(37,40,58,0.12)] sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#DADBE8] pb-6 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="peach">Illustrative Simulation</Badge>
            <span className="text-xs font-medium text-[#686B7D]">
              Not live city traffic data
            </span>
          </div>
          <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#25283A]">
            Interactive Four-Way Junction Simulator
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-[#686B7D]">
            Switch traffic scenarios to inspect how adaptive logic shifts phase selection, green-light duration, queue distribution, and pedestrian intervals.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Traffic simulation scenarios">
          {SCENARIO_KEYS.map((key) => {
            const item = DEMO_SCENARIOS[key];
            const active = selectedId === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(key)}
                className={`h-10 cursor-pointer rounded-xl border px-3.5 text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? "border-[#719DD6] bg-[#8DB9F0] text-[#25283A] shadow-2xs"
                    : "border-[#DADBE8] bg-[#F4F4FA] text-[#686B7D] hover:bg-white hover:text-[#25283A]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Junction2DMap
            approaches={scenario.approaches}
            activePhase={scenario.activePhase}
            pedestrianCrossing={scenario.pedestrianState === "CROSSING"}
            title={scenario.label}
            subtitle={scenario.description}
          />
        </div>

        <div className="flex flex-col justify-between gap-4 lg:col-span-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#DADBE8] bg-[#F4F4FA] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#686B7D]">
                <TrafficCone className="h-4 w-4 text-[#719DD6]" aria-hidden="true" />
                Active Phase
              </div>
              <p className="mt-2 text-sm font-bold text-[#25283A]">
                {formatPhaseLabel(scenario.activePhase)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#DADBE8] bg-[#F4F4FA] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#686B7D]">
                <Clock className="h-4 w-4 text-[#719DD6]" aria-hidden="true" />
                Green Allocation
              </div>
              <p className="mt-2 text-xl font-bold tabular-nums text-[#25283A]">
                {scenario.greenDurationSec}s
              </p>
            </div>

            <div className="rounded-2xl border border-[#DADBE8] bg-[#F4F4FA] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#686B7D]">
                <Footprints className="h-4 w-4 text-[#D99A42]" aria-hidden="true" />
                Pedestrian State
              </div>
              <p className="mt-2 text-sm font-bold text-[#25283A]">
                {scenario.pedestrianState === "CROSSING" ? "Walk Active" : "Waiting at Curb"}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DADBE8] bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="flex items-center gap-2 text-sm font-bold text-[#25283A]">
                <Layers className="h-4 w-4 text-[#719DD6]" aria-hidden="true" />
                Approach-Wise Distribution (Demo Values)
              </h4>
              <span className="text-xs text-[#9294A5]">Updated per scenario</span>
            </div>
            <div className="space-y-3">
              {scenario.approaches.map((app) => (
                <div key={app.direction} className="rounded-xl border border-[#DADBE8]/80 bg-[#F4F4FA]/65 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <div className="flex items-center gap-2 font-semibold text-[#25283A]">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor:
                            app.signal_color === "green"
                              ? "#3C9B75"
                              : app.signal_color === "amber"
                                ? "#D99A42"
                                : "#D85C65",
                        }}
                      />
                      <span>{app.direction} Approach</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 tabular-nums text-[#686B7D]">
                      <span>{app.vehicle_count} vehicles</span>
                      <span>{app.queue_length_m} m queue</span>
                      <span>{app.pedestrian_count} ped</span>
                    </div>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#DADBE8]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${app.density_pct}%`,
                        backgroundColor: app.density_pct > 75 ? "#F5B69E" : "#8DB9F0",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="flex items-center gap-2 text-xs text-[#686B7D]">
            <Info className="h-4 w-4 shrink-0 text-[#719DD6]" aria-hidden="true" />
            <span>
              Scenario parameters are illustrative prototype profiles demonstrating adaptive timing bounds.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
