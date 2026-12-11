"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  CameraOff,
  Car,
  CheckCircle2,
  Eye,
  EyeOff,
  Footprints,
  Pause,
  Play,
  Server,
  Wifi,
} from "lucide-react";
import { DetectionViewport, type DetectionBox } from "@/components/monitoring/detection-viewport";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/demo-notice-banner";
import { DEMO_SCENARIOS } from "@/lib/demo-data";
import type { ApproachMetric } from "@/types";

const DEMO_BOXES: DetectionBox[] = [
  { id: "ID-104", label: "Car", x: 18, y: 24, w: 12, h: 15, kind: "vehicle", confidence: "0.91" },
  { id: "ID-108", label: "Car", x: 22, y: 46, w: 13, h: 16, kind: "vehicle", confidence: "0.88" },
  { id: "ID-112", label: "Bus", x: 56, y: 20, w: 15, h: 24, kind: "vehicle", confidence: "0.94" },
  { id: "ID-119", label: "Car", x: 64, y: 54, w: 12, h: 15, kind: "vehicle", confidence: "0.86" },
  { id: "PED-03", label: "Person", x: 38, y: 74, w: 5, h: 11, kind: "pedestrian", confidence: "0.89" },
  { id: "PED-05", label: "Person", x: 45, y: 75, w: 5, h: 11, kind: "pedestrian", confidence: "0.84" },
];

const TONE = {
  success: {
    icon: "bg-[#3C9B75]/10 text-[#3C9B75]",
    text: "text-[#276B50]",
    dot: "bg-[#3C9B75]",
  },
  warning: {
    icon: "bg-[#D99A42]/12 text-[#B37724]",
    text: "text-[#7D5417]",
    dot: "bg-[#D99A42]",
  },
  danger: {
    icon: "bg-[#D85C65]/10 text-[#D85C65]",
    text: "text-[#942C34]",
    dot: "bg-[#D85C65]",
  },
  info: {
    icon: "bg-[#719DD6]/12 text-[#719DD6]",
    text: "text-[#254E82]",
    dot: "bg-[#719DD6]",
  },
  neutral: {
    icon: "bg-[#F4F4FA] text-[#686B7D]",
    text: "text-[#686B7D]",
    dot: "bg-[#9294A5]",
  },
} as const;

const SIGNAL_META = {
  green: {
    label: "Green",
    dot: "bg-[#3C9B75]",
    bar: "bg-[#3C9B75]",
    badge: "border-[#3C9B75]/30 bg-[#3C9B75]/10 text-[#276B50]",
    stroke: "#3C9B75",
  },
  amber: {
    label: "Amber",
    dot: "bg-[#D99A42]",
    bar: "bg-[#D99A42]",
    badge: "border-[#D99A42]/35 bg-[#D99A42]/12 text-[#7D5417]",
    stroke: "#D99A42",
  },
  red: {
    label: "Red",
    dot: "bg-[#D85C65]",
    bar: "bg-[#D85C65]",
    badge: "border-[#D85C65]/30 bg-[#D85C65]/10 text-[#942C34]",
    stroke: "#D85C65",
  },
} as const;

type Tone = keyof typeof TONE;

function StatusItem({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  tone: Tone;
}) {
  const styles = TONE[tone];
  return (
    <div className="flex min-w-0 items-start gap-2.5 bg-white px-3 py-2.5">
      <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${styles.icon}`}>
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[9px] font-semibold tracking-wider text-[#9294A5] uppercase">{label}</p>
        <p className={`mt-0.5 truncate text-[11px] font-bold ${styles.text}`} title={value}>
          {value}
        </p>
      </div>
    </div>
  );
}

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
  const maxQueue = Math.max(...approaches.map((a) => a.queue_length_m), 1);
  const totalTracked = totalVehicles + totalPedestrians;
  const vehicleShare = totalTracked > 0 ? Math.round((totalVehicles / totalTracked) * 100) : 0;
  const pedestrianShare = totalTracked > 0 ? 100 - vehicleShare : 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold tracking-tight text-[#25283A]">
              Live Monitoring
            </h1>
            <Badge variant="peach">Demo Simulation</Badge>
          </div>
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
            aria-pressed={showDetections}
          >
            {showDetections ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            {showDetections ? "Hide Overlays" : "Show Overlays"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-pressed={!isPlaying}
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

      <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
        {/* Main detection viewport */}
        <Card className="min-w-0 lg:col-span-8">
          <CardHeader className="gap-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle>Detection Viewport</CardTitle>
                  <Badge variant="peach">Synthetic</Badge>
                </div>
                <CardDescription>
                  Simulated overhead CV canvas · no physical camera attached
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={isPlaying ? "success" : "warning"}>
                  {isPlaying ? "Simulation Running" : "Simulation Paused"}
                </Badge>
                <Badge variant={wsConnected ? "info" : "neutral"}>
                  {wsConnected ? "WS Telemetry Active" : "Local Sim Tick"}
                </Badge>
                <Badge variant="success">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Safety Validator
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#DADBE8] bg-[#DADBE8] sm:grid-cols-4">
              <StatusItem
                icon={CameraOff}
                label="Camera Source"
                value="Synthetic / RTSP Offline"
                tone="warning"
              />
              <StatusItem
                icon={isPlaying ? Activity : Pause}
                label="Simulation"
                value={isPlaying ? "Running" : "Paused"}
                tone={isPlaying ? "success" : "warning"}
              />
              <StatusItem
                icon={Wifi}
                label="Telemetry"
                value={wsConnected ? "WebSocket Live" : "Local Fallback"}
                tone={wsConnected ? "success" : "neutral"}
              />
              <StatusItem
                icon={Server}
                label="Hardware"
                value="Controller Offline"
                tone="neutral"
              />
            </div>

            <DetectionViewport
              boxes={DEMO_BOXES}
              showDetections={showDetections}
              tickOffset={tickOffset}
              isPlaying={isPlaying}
              activePhase={activePhase}
              remainingSec={remainingSec}
              approaches={approaches}
            />
          </CardContent>
        </Card>

        {/* Right analytics column */}
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-4 lg:gap-6">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-base">Detection Counts</CardTitle>
                  <CardDescription className="text-xs">
                    Aggregated across simulated approach ROIs
                  </CardDescription>
                </div>
                <Badge variant="peach" className="shrink-0">
                  Demo
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#DADBE8] bg-[#F4F4FA] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8DB9F0]/25 text-[#3E6FA8]">
                      <Car className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-[9px] font-semibold tracking-wider text-[#9294A5] uppercase">
                      {approaches.length} ROIs
                    </span>
                  </div>
                  <p className="mt-2.5 text-3xl leading-none font-extrabold tabular-nums text-[#25283A]">
                    {totalVehicles}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#686B7D]">Vehicles</p>
                </div>

                <div className="rounded-xl border border-[#DADBE8] bg-[#F4F4FA] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5B69E]/30 text-[#A86346]">
                      <Footprints className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-[9px] font-semibold tracking-wider text-[#9294A5] uppercase">
                      Crosswalk
                    </span>
                  </div>
                  <p className="mt-2.5 text-3xl leading-none font-extrabold tabular-nums text-[#25283A]">
                    {totalPedestrians}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#686B7D]">Pedestrians</p>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-[9px] font-semibold tracking-wider text-[#9294A5] uppercase">
                  <span>Class breakdown</span>
                  <span className="tabular-nums">
                    {vehicleShare}% / {pedestrianShare}%
                  </span>
                </div>
                <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-[#E9E8F8]">
                  <div style={{ width: `${vehicleShare}%` }} className="bg-[#8DB9F0]" />
                  <div style={{ width: `${pedestrianShare}%` }} className="bg-[#F5B69E]" />
                </div>
                <div className="mt-2 flex items-center justify-between text-[10px] text-[#686B7D]">
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#8DB9F0]" />
                    Vehicles
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F5B69E]" />
                    Pedestrians
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-base">Approach Queue Summary</CardTitle>
                  <CardDescription className="text-xs">
                    Queue length and vehicle count · bars scaled to {maxQueue} m max
                  </CardDescription>
                </div>
                <Badge variant="blue" className="shrink-0">
                  {approaches.length} Approaches
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-0">
              {approaches.map((app) => {
                const meta = SIGNAL_META[app.signal_color] ?? SIGNAL_META.red;
                const share =
                  maxQueue > 0 ? Math.max(8, Math.round((app.queue_length_m / maxQueue) * 100)) : 8;

                return (
                  <div
                    key={app.direction}
                    className="rounded-xl border border-l-4 border-[#DADBE8] bg-[#F4F4FA]/70 px-3 py-2.5"
                    style={{ borderLeftColor: meta.stroke }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md border border-[#DADBE8] bg-white text-[10px] font-extrabold text-[#25283A]">
                          {app.direction[0]}
                        </span>
                        <span className="text-xs font-bold text-[#25283A]">{app.direction}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-wide uppercase ${meta.badge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                          {meta.label}
                        </span>
                        <span className="text-right text-[10px] text-[#686B7D]">
                          <strong className="text-xs font-extrabold tabular-nums text-[#25283A]">
                            {app.vehicle_count}
                          </strong>{" "}
                          veh
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E9E8F8]">
                        <div
                          className={`h-full rounded-full ${meta.bar}`}
                          style={{ width: `${share}%` }}
                        />
                      </div>
                      <span className="w-14 text-right text-[10px] font-semibold tabular-nums text-[#686B7D]">
                        {app.queue_length_m} m
                      </span>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
