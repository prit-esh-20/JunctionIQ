"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Box, Layers } from "lucide-react";
import { Junction2DMap } from "@/components/maps/junction-2d-map";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { DEMO_SCENARIOS } from "@/lib/demo-data";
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
  activePhase?: SignalPhaseId | string;
  approaches?: ApproachMetric[];
  heightClass?: string;
  allowModeSwitch?: boolean;
  caption?: string;
}

export function Junction3DCanvas({
  activePhase = "NS_THROUGH",
  approaches = DEMO_SCENARIOS.balanced.approaches,
  heightClass = "h-[360px] sm:h-[420px] lg:h-[460px]",
  allowModeSwitch = true,
  caption = "Illustrative 3D Junction Simulation",
}: Junction3DCanvasProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [webglSupported, setWebglSupported] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");

  useEffect(() => {
    const supported = detectWebGL();
    setWebglSupported(supported);
    if (!supported) setViewMode("2d");
  }, []);

  const densityScores = {
    north: approaches.find((a) => a.direction === "North")?.density_pct ?? 55,
    south: approaches.find((a) => a.direction === "South")?.density_pct ?? 48,
    east: approaches.find((a) => a.direction === "East")?.density_pct ?? 42,
    west: approaches.find((a) => a.direction === "West")?.density_pct ?? 36,
  };

  const show3D = viewMode === "3d" && webglSupported;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#DADBE8] bg-white shadow-[0_18px_40px_-20px_rgba(37,40,58,0.14)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DADBE8] bg-[#F4F4FA] px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#25283A]">
          <span className="h-2 w-2 rounded-full bg-[#8DB9F0]" aria-hidden="true" />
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
            activePhase={activePhase}
            densityScores={densityScores}
            reducedMotion={reducedMotion}
          />
          <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DADBE8] bg-white/90 px-3 py-2 text-xs text-[#25283A]">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#8DB9F0]" />
                Tracked Vehicles
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#F5B69E]" />
                Priority / Density Marker
              </span>
            </div>
            <span className="text-[#686B7D]">Drag to orbit • Illustrative simulation</span>
          </div>
        </div>
      ) : (
        <div className="p-4">
          <Junction2DMap
            approaches={approaches}
            activePhase={activePhase}
            title="Four-Way Junction (2D Fallback View)"
            subtitle={!webglSupported ? "WebGL unavailable on this device — showing accessible 2D layout." : undefined}
          />
        </div>
      )}
    </div>
  );
}
