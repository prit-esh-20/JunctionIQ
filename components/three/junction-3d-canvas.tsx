"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Box, Layers } from "lucide-react";
import { Junction2DMap } from "@/components/maps/junction-2d-map";
import { Badge } from "@/components/ui/badge";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { useSimulationEngine } from "@/hooks/use-simulation-engine";
import type { SimulationEngine } from "@/simulation/engine";
import type { SimulationSnapshot } from "@/simulation/types";
import type { ApproachMetric, SignalPhaseId } from "@/types";

const LazyJunctionScene = dynamic(
  () => import("@/components/three/junction-scene").then((mod) => mod.JunctionScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center rounded-2xl bg-[#E9E8F8] text-sm font-medium text-[#686B7D]">
        Initializing 3D intersection view...
      </div>
    ),
  }
);

function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

interface Junction3DCanvasProps {
  externalEngine?: SimulationEngine;
  externalSnapshot?: SimulationSnapshot;
  viewMode?: "3d" | "2d";
  onViewModeChange?: (mode: "3d" | "2d") => void;
  activePhase?: SignalPhaseId | string;
  approaches?: ApproachMetric[];
  heightClass?: string;
  allowModeSwitch?: boolean;
  caption?: string;
  autoCycleSignals?: boolean;
}

export function Junction3DCanvas({
  externalEngine,
  externalSnapshot,
  viewMode: controlledViewMode,
  onViewModeChange,
  activePhase,
  heightClass = "h-[360px] sm:h-[420px] lg:h-[460px]",
  allowModeSwitch = true,
  caption = "Adaptive Traffic Intelligence Simulation",
  autoCycleSignals = true,
}: Junction3DCanvasProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [webglSupported, setWebglSupported] = useState<boolean>(true);
  const [internalViewMode, setInternalViewMode] = useState<"3d" | "2d">("3d");

  // Local engine when standalone (e.g., Hero section); shares same engine when controlled
  const localSim = useSimulationEngine("heavy_north", reducedMotion);
  const engine = externalEngine ?? localSim.engine;
  const snapshot = externalSnapshot ?? localSim.snapshot;

  const viewMode = controlledViewMode ?? internalViewMode;
  const setViewMode = (next: "3d" | "2d") => {
    if (onViewModeChange) onViewModeChange(next);
    else setInternalViewMode(next);
  };

  useEffect(() => {
    const supported = detectWebGL();
    setWebglSupported(supported);
    if (!supported) setViewMode("2d");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const show3D = viewMode === "3d" && webglSupported;
  const ctrl = snapshot.controller;
  const phaseTitle =
    ctrl.currentPhase === "NS_GREEN"
      ? "NORTH–SOUTH"
      : ctrl.currentPhase === "EW_GREEN"
        ? "EAST–WEST"
        : "PEDESTRIAN";

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#DADBE8] bg-white shadow-[0_18px_40px_-20px_rgba(37,40,58,0.14)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DADBE8] bg-[#F4F4FA] px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#25283A]">
          <span className="h-2 w-2 rounded-full bg-[#3C9B75]" aria-hidden="true" />
          <span>{caption}</span>
        </div>
        {allowModeSwitch && webglSupported && (
          <div className="inline-flex rounded-lg border border-[#DADBE8] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("3d")}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                viewMode === "3d"
                  ? "bg-[#8DB9F0]/25 text-[#25283A]"
                  : "text-[#686B7D] hover:text-[#25283A]"
              }`}
            >
              <Box className="h-3.5 w-3.5" aria-hidden="true" />
              3D View
            </button>
            <button
              type="button"
              onClick={() => setViewMode("2d")}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                viewMode === "2d"
                  ? "bg-[#8DB9F0]/25 text-[#25283A]"
                  : "text-[#686B7D] hover:text-[#25283A]"
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              2D Schematic
            </button>
          </div>
        )}
      </div>

      {show3D ? (
        <div className={`relative w-full ${heightClass}`}>
          <LazyJunctionScene
            engine={engine}
            reducedMotion={reducedMotion}
            lockedPhase={autoCycleSignals ? undefined : activePhase}
          />
          <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex flex-col gap-1.5 rounded-xl border border-[#DADBE8] bg-white/92 px-3 py-2 text-xs text-[#25283A] shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="blue">
                  {phaseTitle} • {ctrl.stage.replaceAll("_", " ")}
                </Badge>
                <span className="font-bold tabular-nums">
                  {ctrl.remainingInStageSec.toFixed(0)}s left
                </span>
                <span className="text-[#686B7D]">
                  (Allocated {ctrl.allocatedGreenSec}s)
                </span>
              </div>
              <span className="text-[11px] text-[#686B7D]">
                N:{snapshot.approaches.N.vehicleCount} S:{snapshot.approaches.S.vehicleCount} E:{snapshot.approaches.E.vehicleCount} W:{snapshot.approaches.W.vehicleCount}
              </span>
            </div>
            <p className="truncate text-[11px] font-medium text-[#686B7D]">
              {ctrl.decisionReason}
            </p>
          </div>
        </div>
      ) : (
        <div className="p-3 sm:p-4">
          <Junction2DMap
            simulation={snapshot}
            title="Four-Way Junction (Synchronized 2D View)"
            subtitle={!webglSupported ? "WebGL unavailable — showing synchronized 2D vehicle view." : ctrl.decisionReason}
          />
        </div>
      )}
    </div>
  );
}
