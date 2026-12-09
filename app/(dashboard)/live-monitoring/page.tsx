"use client";

import React, { useEffect, useState } from "react";
import {
  CameraOff,
  CheckCircle2,
  Eye,
  Footprints,
  Pause,
  Play,
  Radio,
  Server,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/demo-notice-banner";
import { DEMO_SCENARIOS } from "@/lib/demo-data";
import { formatPhaseLabel } from "@/lib/utils";
import type { ApproachMetric } from "@/types";

interface DetectionBox {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "vehicle" | "pedestrian";
  confidence: string;
}

const DEMO_BOXES: DetectionBox[] = [
  { id: "ID-104", label: "Car", x: 18, y: 24, w: 12, h: 15, kind: "vehicle", confidence: "0.91" },
  { id: "ID-108", label: "Car", x: 22, y: 46, w: 13, h: 16, kind: "vehicle", confidence: "0.88" },
  { id: "ID-112", label: "Bus", x: 56, y: 20, w: 15, h: 24, kind: "vehicle", confidence: "0.94" },
  { id: "ID-119", label: "Car", x: 64, y: 54, w: 12, h: 15, kind: "vehicle", confidence: "0.86" },
  { id: "PED-03", label: "Person", x: 38, y: 74, w: 5, h: 11, kind: "pedestrian", confidence: "0.89" },
  { id: "PED-05", label: "Person", x: 45, y: 75, w: 5, h: 11, kind: "pedestrian", confidence: "0.84" },
];

export default function LiveMonitoringPage() {
  const [showDetections, setShowDetections] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [wsConnected, setWsConnected] = useState(false);
  const [activePhase, setActivePhase] = useState<string>("NS_THROUGH");
  const [remainingSec, setRemainingSec] = useState<number>(21);
  const [approaches, setApproaches] = useState<ApproachMetric[]>(DEMO_SCENARIOS.balanced.approaches);
  const [tickOffset, setTickOffset] = useState(0);

  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "ws://127.0.0.1:8000/ws/traffic";
    let socket: WebSocket | null = null;
    try {
      socket = new WebSocket(wsUrl);
      socket.onopen = () => setWsConnected(true);
      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.active_phase) setActivePhase(payload.active_phase);
          if (typeof payload.remaining_green_sec === "number") setRemainingSec(payload.remaining_green_sec);
          if (Array.isArray(payload.approaches)) setApproaches(payload.approaches);
        } catch {
          // Ignore malformed frame
        }
      };
      socket.onerror = () => setWsConnected(false);
      socket.onclose = () => setWsConnected(false);
    } catch {
      setWsConnected(false);
    }

    return () => {
      if (socket) socket.close();
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setTickOffset((prev) => (prev + 1) % 6);
      setRemainingSec((prev) => (prev <= 3 ? 24 : prev - 1));
    }, 1500);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const totalVehicles = approaches.reduce((acc, a) => acc + a.vehicle_count, 0);
  const totalPedestrians = approaches.reduce((acc, a) => acc + a.pedestrian_count, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold tracking-tight text-[#25283A]">
            Live Monitoring
          </h1>
          <p className="mt-1 text-sm text-[#686B7D]">
            Perception feed inspection, simulated bounding-box overlays, and approach telemetry.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant={showDetections ? "primary" : "secondary"}
            size="sm"
            onClick={() => setShowDetections((prev) => !prev)}
          >
            <Eye className="h-4 w-4" />
            {showDetections ? "Hide Overlays" : "Show Overlays"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setIsPlaying((prev) => !prev)}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {isPlaying ? "Pause Sim" : "Resume Sim"}
          </Button>
        </div>
      </div>

      <DemoNoticeBanner
        source={wsConnected ? "api" : "demo"}
        controllerConnected={false}
        label="Camera Source Notice: No physical RTSP/CCTV camera is attached. Displaying a clearly labelled synthetic simulation viewport with ByteTrack-style overlay boxes."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Video Feed / Simulation Viewport */}
        <Card className="lg:col-span-8">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Demo Intersection Feed — Synthetic CV Viewport</CardTitle>
                <CardDescription>
                  Simulated overhead detection canvas (CCTV stream disconnected)
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="peach">Demo Simulation</Badge>
                <Badge variant={wsConnected ? "success" : "neutral"}>
                  {wsConnected ? "WS Telemetry Active" : "Local Sim Tick"}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#DADBE8] bg-[#25283A]">
              {/* Schematic overhead synthetic video scene */}
              <svg
                viewBox="0 0 800 450"
                className="h-full w-full"
                role="img"
                aria-label="Simulated intersection camera viewport with optional detection bounding boxes"
              >
                <rect width="800" height="450" fill="#2A2E42" />
                {/* Asphalt lanes */}
                <rect x="290" y="0" width="220" height="450" fill="#1F2233" />
                <rect x="0" y="135" width="800" height="180" fill="#1F2233" />
                <line x1="400" y1="0" x2="400" y2="120" stroke="#DADBE8" strokeDasharray="12 12" strokeOpacity="0.35" strokeWidth="2" />
                <line x1="400" y1="330" x2="400" y2="450" stroke="#DADBE8" strokeDasharray="12 12" strokeOpacity="0.35" strokeWidth="2" />
                <line x1="0" y1="225" x2="275" y2="225" stroke="#DADBE8" strokeDasharray="12 12" strokeOpacity="0.35" strokeWidth="2" />
                <line x1="525" y1="225" x2="800" y2="225" stroke="#DADBE8" strokeDasharray="12 12" strokeOpacity="0.35" strokeWidth="2" />
                {/* Stop lines */}
                <line x1="295" y1="128" x2="505" y2="128" stroke="#F5B69E" strokeWidth="3" strokeOpacity="0.7" />
                <line x1="295" y1="322" x2="505" y2="322" stroke="#F5B69E" strokeWidth="3" strokeOpacity="0.7" />

                {/* Simulated vehicles */}
                {DEMO_BOXES.map((box, index) => {
                  const dy = box.kind === "vehicle" ? ((tickOffset * 4 + index * 3) % 18) - 9 : 0;
                  const bx = (box.x / 100) * 800;
                  const by = (box.y / 100) * 450 + dy;
                  const bw = (box.w / 100) * 800;
                  const bh = (box.h / 100) * 450;
                  const strokeColor = box.kind === "vehicle" ? "#8DB9F0" : "#F5B69E";

                  return (
                    <g key={box.id}>
                      <rect
                        x={bx + 8}
                        y={by + 8}
                        width={Math.max(18, bw - 16)}
                        height={Math.max(16, bh - 16)}
                        rx="6"
                        fill={box.kind === "vehicle" ? "#686B7D" : "#E9E8F8"}
                        fillOpacity="0.75"
                      />
                      {showDetections && (
                        <>
                          <rect
                            x={bx}
                            y={by}
                            width={bw}
                            height={bh}
                            rx="4"
                            fill="none"
                            stroke={strokeColor}
                            strokeWidth="2"
                          />
                          <rect x={bx} y={Math.max(0, by - 18)} width={104} height="18" rx="4" fill={strokeColor} />
                          <text
                            x={bx + 5}
                            y={Math.max(12, by - 5)}
                            fill="#25283A"
                            fontSize="11"
                            fontWeight="700"
                          >
                            {box.id} {box.label} {box.confidence}
                          </text>
                        </>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Top-left source status badge */}
              <div className="absolute top-3 left-3 flex items-center gap-2 rounded-xl border border-white/15 bg-[#25283A]/85 px-3 py-1.5 text-xs text-white">
                <CameraOff className="h-3.5 w-3.5 text-[#F5B69E]" />
                <span>Simulated Demo Feed • Not Live CCTV</span>
              </div>

              <div className="absolute right-3 bottom-3 rounded-xl border border-white/15 bg-[#25283A]/85 px-3 py-1.5 text-xs tabular-nums text-white">
                Phase: <strong>{formatPhaseLabel(activePhase)}</strong> ({remainingSec}s)
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right Telemetry Panel */}
        <div className="space-y-4 lg:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>Detection Counts (Demo)</CardTitle>
              <CardDescription>Aggregated across simulated approach ROIs</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#DADBE8] bg-[#F4F4FA] p-3.5">
                <p className="text-xs font-semibold text-[#686B7D]">Vehicles</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#25283A]">{totalVehicles}</p>
              </div>
              <div className="rounded-xl border border-[#DADBE8] bg-[#F4F4FA] p-3.5">
                <p className="flex items-center gap-1 text-xs font-semibold text-[#686B7D]">
                  <Footprints className="h-3.5 w-3.5 text-[#D99A42]" />
                  Pedestrians
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#25283A]">{totalPedestrians}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Approach Queue Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {approaches.map((app) => (
                <div
                  key={app.direction}
                  className="flex items-center justify-between rounded-xl border border-[#DADBE8] bg-[#F4F4FA]/70 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#25283A]">{app.direction}</p>
                    <p className="text-[#686B7D]">Queue {app.queue_length_m} m</p>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant={
                        app.signal_color === "green"
                          ? "success"
                          : app.signal_color === "amber"
                            ? "warning"
                            : "danger"
                      }
                    >
                      {app.signal_color}
                    </Badge>
                    <p className="mt-1 tabular-nums text-[#686B7D]">{app.vehicle_count} veh</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>System Health</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#686B7D]">
                  <Server className="h-3.5 w-3.5 text-[#719DD6]" />
                  WebSocket Telemetry
                </span>
                <Badge variant={wsConnected ? "success" : "neutral"}>
                  {wsConnected ? "Connected" : "Fallback"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#686B7D]">
                  <Radio className="h-3.5 w-3.5 text-[#719DD6]" />
                  RTSP / CCTV Input
                </span>
                <Badge variant="warning">Not Connected</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#686B7D]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#3C9B75]" />
                  Safety Validator
                </span>
                <Badge variant="success">Active</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
