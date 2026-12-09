"use client";

import React, { useState } from "react";
import {
  Activity,
  Box,
  Clock,
  Footprints,
  Info,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  TrafficCone,
} from "lucide-react";
import { Junction2DMap } from "@/components/maps/junction-2d-map";
import { Junction3DCanvas } from "@/components/three/junction-3d-canvas";
import { Badge } from "@/components/ui/badge";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { useSimulationEngine } from "@/hooks/use-simulation-engine";
import { APPROACH_IDS } from "@/simulation/routes";
import { SCENARIO_ORDER, SIMULATION_SCENARIOS } from "@/simulation/scenarios";
import type { SignalPhaseType } from "@/simulation/types";

const SPEED_OPTIONS = [0.5, 1, 2] as const;

function formatControllerPhase(phase: SignalPhaseType): string {
  if (phase === "NS_GREEN") return "NORTH–SOUTH";
  if (phase === "EW_GREEN") return "EAST–WEST";
  return "PEDESTRIAN CROSSING";
}

export function InteractiveSimulator() {
  const reducedMotion = usePrefersReducedMotion();
  const [viewMode, setViewMode] = useState<"2d" | "3d">("2d");

  const {
    engine,
    snapshot,
    setScenario,
    togglePaused,
    restart,
    setSpeedMultiplier,
  } = useSimulationEngine("heavy_north", reducedMotion);

  const ctrl = snapshot.controller;
  const totalPeds =
    snapshot.approaches.N.pedestrianCount +
    snapshot.approaches.S.pedestrianCount +
    snapshot.approaches.E.pedestrianCount +
    snapshot.approaches.W.pedestrianCount;

  const activeZonesCount =
    snapshot.occupiedZones.NW.length +
    snapshot.occupiedZones.NE.length +
    snapshot.occupiedZones.SW.length +
    snapshot.occupiedZones.SE.length;

  return (
    <div className="rounded-3xl border border-[#DADBE8] bg-white p-5 shadow-[0_14px_34px_-18px_rgba(37,40,58,0.12)] sm:p-8">
      {/* Header & Controls Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#DADBE8] pb-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="peach">Adaptive Simulation</Badge>
              <span className="text-xs font-medium text-[#686B7D]">
                Simulated traffic data • Shared 2D &amp; 3D engine
              </span>
              {snapshot.shiftTriggered && (
                <Badge variant="warning">Traffic Surge Active (East)</Badge>
              )}
            </div>
            <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#25283A]">
              Interactive Four-Way Adaptive Junction Simulator
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-[#686B7D]">
              Observe how demand scores, queue length, waiting time, exit-lane availability, and conflict-zone reservations drive dynamic green-light durations in real time.
            </p>
          </div>

          {/* Playback, Speed & 2D/3D Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={togglePaused}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#DADBE8] bg-[#F4F4FA] px-3.5 text-xs font-semibold text-[#25283A] hover:bg-white"
            >
              {snapshot.paused ? (
                <>
                  <Play className="h-3.5 w-3.5 text-[#3C9B75]" />
                  Play
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#D99A42]" />
                  Pause
                </>
              )}
            </button>

            <button
              type="button"
              onClick={restart}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#DADBE8] bg-[#F4F4FA] px-3.5 text-xs font-semibold text-[#25283A] hover:bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restart
            </button>

            <div className="inline-flex rounded-xl border border-[#DADBE8] bg-[#F4F4FA] p-0.5">
              {SPEED_OPTIONS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setSpeedMultiplier(spd)}
                  className={`h-9 cursor-pointer rounded-lg px-2.5 text-xs font-semibold tabular-nums transition-colors ${
                    snapshot.speedMultiplier === spd
                      ? "bg-white text-[#25283A] shadow-2xs"
                      : "text-[#686B7D] hover:text-[#25283A]"
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-xl border border-[#DADBE8] bg-[#F4F4FA] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("2d")}
                className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                  viewMode === "2d"
                    ? "bg-[#8DB9F0] text-[#25283A] shadow-2xs"
                    : "text-[#686B7D] hover:text-[#25283A]"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                2D View
              </button>
              <button
                type="button"
                onClick={() => setViewMode("3d")}
                className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                  viewMode === "3d"
                    ? "bg-[#8DB9F0] text-[#25283A] shadow-2xs"
                    : "text-[#686B7D] hover:text-[#25283A]"
                }`}
              >
                <Box className="h-3.5 w-3.5" />
                3D View
              </button>
            </div>
          </div>
        </div>

        {/* 8 Scenario Selector Pills */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Traffic simulation scenarios">
          {SCENARIO_ORDER.map((key) => {
            const item = SIMULATION_SCENARIOS[key];
            const active = snapshot.scenarioId === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setScenario(key)}
                className={`h-9 cursor-pointer rounded-xl border px-3 text-xs font-semibold transition-all ${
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

      {/* Main Split: Synchronized Viewport + Adaptive Controller Telemetry */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          {viewMode === "2d" ? (
            <Junction2DMap
              simulation={snapshot}
              title={snapshot.scenarioLabel}
              subtitle={snapshot.scenarioDescription}
            />
          ) : (
            <Junction3DCanvas
              externalEngine={engine}
              externalSnapshot={snapshot}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              allowModeSwitch={false}
              heightClass="h-[460px]"
              caption={`${snapshot.scenarioLabel} — Live 3D View`}
            />
          )}
        </div>

        <div className="flex flex-col justify-between gap-4 lg:col-span-6">
          {/* Adaptive Signal Timing & Decision Panel */}
          <div className="rounded-2xl border border-[#8DB9F0] bg-[#E9E8F8]/55 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrafficCone className="h-4 w-4 text-[#719DD6]" aria-hidden="true" />
                <span className="text-xs font-bold tracking-wider text-[#686B7D] uppercase">
                  Current Phase
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    ctrl.stage === "GREEN"
                      ? "success"
                      : ctrl.stage === "AMBER"
                        ? "warning"
                        : "danger"
                  }
                >
                  {ctrl.stage.replaceAll("_", " ")}
                </Badge>
                <Badge variant="neutral">Served: {snapshot.servedTotal}</Badge>
              </div>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#DADBE8] bg-white p-3 sm:col-span-2">
                <p className="text-[11px] font-semibold text-[#686B7D]">Active Corridor</p>
                <p className="mt-0.5 text-base font-extrabold text-[#25283A]">
                  {formatControllerPhase(ctrl.currentPhase)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#686B7D]">
                  Driven by: <strong className="text-[#25283A]">{ctrl.drivingApproach}</strong>
                </p>
              </div>

              <div className="rounded-xl border border-[#DADBE8] bg-white p-3">
                <p className="flex items-center gap-1 text-[11px] font-semibold text-[#686B7D]">
                  <Clock className="h-3 w-3 text-[#719DD6]" />
                  Allocated
                </p>
                <p className="mt-0.5 text-lg font-extrabold tabular-nums text-[#25283A]">
                  {ctrl.allocatedGreenSec}s
                </p>
                <p className="text-[11px] tabular-nums text-[#686B7D]">
                  {ctrl.remainingInStageSec.toFixed(1)}s left
                </p>
              </div>

              <div className="rounded-xl border border-[#DADBE8] bg-white p-3">
                <p className="text-[11px] font-semibold text-[#686B7D]">Next Eligible</p>
                <p className="mt-0.5 text-xs font-bold text-[#25283A]">
                  {formatControllerPhase(ctrl.nextPhase)}
                </p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-[#686B7D]">
                  <Footprints className="h-3 w-3 text-[#D99A42]" />
                  {totalPeds} ped
                </p>
              </div>
            </div>

            {/* Live Adaptive Decision Explanation */}
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#DADBE8] bg-white px-3.5 py-2.5 text-xs text-[#25283A]">
              <Activity className="mt-0.5 h-4 w-4 shrink-0 text-[#719DD6]" aria-hidden="true" />
              <div>
                <span className="font-bold">Controller Decision: </span>
                <span className="text-[#686B7D]">{ctrl.decisionReason}</span>
              </div>
            </div>
          </div>

          {/* Four-Way Approach Metrics Table/Cards */}
          <div className="rounded-2xl border border-[#DADBE8] bg-white p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h4 className="flex items-center gap-2 text-sm font-bold text-[#25283A]">
                <Layers className="h-4 w-4 text-[#719DD6]" aria-hidden="true" />
                Real-Time Approach Demand &amp; Queues
              </h4>
              <span className="flex items-center gap-1.5 text-xs font-medium text-[#686B7D]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#3C9B75]" />
                Active Conflict Zones: {activeZonesCount}
              </span>
            </div>

            <div className="space-y-2.5">
              {APPROACH_IDS.map((id) => {
                const app = snapshot.approaches[id];
                const signalHex =
                  app.signalColor === "green"
                    ? "#3C9B75"
                    : app.signalColor === "amber"
                      ? "#D99A42"
                      : "#D85C65";

                return (
                  <div
                    key={id}
                    className="rounded-xl border border-[#DADBE8]/85 bg-[#F4F4FA]/70 p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                      <div className="flex items-center gap-2 font-bold text-[#25283A]">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: signalHex }}
                        />
                        <span>{app.name}</span>
                        {app.exitBlocked && (
                          <Badge variant="danger">Exit Blocked</Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums text-[#686B7D]">
                        <span><strong className="text-[#25283A]">{app.vehicleCount}</strong> veh ({app.queuedCount} queued)</span>
                        <span><strong className="text-[#25283A]">{app.queueLengthM}m</strong></span>
                        <span>Wait <strong className="text-[#25283A]">{app.avgWaitSec}s</strong></span>
                        <span className="rounded-md bg-white px-2 py-0.5 font-bold text-[#25283A] border border-[#DADBE8]">
                          Demand {app.demandScore}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#DADBE8]">
                      <div
                        className="h-full rounded-full transition-all duration-200"
                        style={{
                          width: `${app.demandScore}%`,
                          backgroundColor: app.demandScore >= 65 ? "#F5B69E" : "#8DB9F0",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="flex items-center gap-2 text-xs text-[#686B7D]">
            <Info className="h-4 w-4 shrink-0 text-[#719DD6]" aria-hidden="true" />
            <span>
              Prototype demonstration: demand scores combine normalized queue length, density, waiting time, arrival rate, and pedestrian demand within bounded min/max green limits.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
