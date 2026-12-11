"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Cpu,
  Database,
  Gauge,
  LayoutDashboard,
  Monitor,
  Server,
  TrafficCone,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { MotionReveal } from "@/components/landing/motion-reveal";

const ARCH_NODES = [
  { id: "video", title: "Video Input", tech: "CCTV / Test Clips", detail: "Captures intersection frames at configured sampling rates." },
  { id: "cv", title: "Computer Vision", tech: "Python • YOLO • OpenCV", detail: "Detects vehicles and pedestrians inside masked approach polygons." },
  { id: "track", title: "Object Tracking", tech: "ByteTrack", detail: "Maintains multi-frame trajectories for reliable counting and queue tracking." },
  { id: "analysis", title: "Traffic Analysis", tech: "Density & Queue Engine", detail: "Calculates approach load, queue extent, and waiting time estimates." },
  { id: "controller", title: "Adaptive Controller", tech: "FastAPI Decision Logic", detail: "Allocates dynamic green intervals proportional to measured approach demand." },
  { id: "safety", title: "Safety Validation", tech: "Conflict Matrix Guard", detail: "Prevents opposing green phases and guarantees amber + all-red clearance." },
  { id: "execution", title: "Signal Execution", tech: "MQTT • ESP32 / SUMO", detail: "Drives hardware prototypes or SUMO traffic simulation testbeds." },
  { id: "dashboard", title: "Monitoring Dashboard", tech: "Next.js Control Center", detail: "Visualizes junction state, alerts, manual emergency override, and reports." },
] as const;

export function InteractiveArchitectureDiagram() {
  const [selectedNode, setSelectedNode] = useState<string>(ARCH_NODES[0].id);
  const active = ARCH_NODES.find((n) => n.id === selectedNode) ?? ARCH_NODES[0];

  return (
    <div className="rounded-3xl border border-[#DADBE8] bg-white p-5 sm:p-8">
      <div className="bg-soft-grid rounded-2xl border border-[#DADBE8] p-4 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ARCH_NODES.map((node, index) => {
            const isSelected = node.id === active.id;
            return (
              <div key={node.id} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedNode(node.id)}
                  className={`flex w-full cursor-pointer flex-col rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? "border-[#719DD6] bg-[#8DB9F0]/18 shadow-xs"
                      : "border-[#DADBE8] bg-white hover:border-[#8DB9F0]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold tracking-wide text-[#719DD6] uppercase">
                      Layer {index + 1}
                    </span>
                    {isSelected && <CheckCircle2 className="h-4 w-4 text-[#3C9B75]" aria-hidden="true" />}
                  </div>
                  <span className="mt-1.5 text-sm font-bold text-[#25283A]">{node.title}</span>
                  <span className="mt-1 text-xs font-medium text-[#686B7D]">{node.tech}</span>
                </button>
                {index < ARCH_NODES.length - 1 && (
                  <ArrowRight className="hidden h-4 w-4 shrink-0 text-[#9294A5] lg:block" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-[#DADBE8] bg-[#F4F4FA] p-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#719DD6] uppercase">{active.tech}</p>
          <h4 className="mt-0.5 text-base font-bold text-[#25283A]">{active.title}</h4>
          <p className="mt-1 text-sm text-[#686B7D]">{active.detail}</p>
        </div>
        <Badge variant="blue" className="self-start sm:self-center">
          Click any layer to inspect
        </Badge>
      </div>
    </div>
  );
}

const FLOW_STAGES = [
  {
    step: "01",
    title: "Detection",
    description: "Identify vehicles and pedestrians from camera input or the simulation model.",
    icon: Camera,
  },
  {
    step: "02",
    title: "Analysis",
    description: "Measure traffic density, queue length, and waiting time.",
    icon: Gauge,
  },
  {
    step: "03",
    title: "Adaptive Decision",
    description: "Choose the next phase and green duration within safety bounds.",
    icon: Cpu,
  },
  {
    step: "04",
    title: "Signal Control",
    description: "Apply the phase through the controller interface or simulation loop.",
    icon: TrafficCone,
  },
] as const;

export function HowItWorksFlow() {
  return (
    <div className="relative">
      <div
        className="absolute top-[4.75rem] right-[12%] left-[12%] hidden h-px bg-[#DADBE8] lg:block"
        aria-hidden="true"
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FLOW_STAGES.map((stage, index) => {
          const Icon = stage.icon;
          return (
            <MotionReveal key={stage.step} delay={index * 0.07}>
              <div className="relative flex h-full flex-col rounded-2xl border border-[#DADBE8] bg-white p-5 transition-colors hover:border-[#8DB9F0]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#8DB9F0]/25 text-xs font-bold tabular-nums text-[#25283A]">
                    {stage.step}
                  </span>
                  <Icon className="h-5 w-5 text-[#719DD6]" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#25283A]">{stage.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#686B7D]">{stage.description}</p>
              </div>
            </MotionReveal>
          );
        })}
      </div>
    </div>
  );
}

const TECH_GROUPS = [
  {
    icon: Monitor,
    title: "Interface & visualization",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Three.js / R3F", "Recharts", "Framer Motion"],
  },
  {
    icon: Server,
    title: "Backend & APIs",
    items: ["Python", "FastAPI", "Pydantic", "SQLAlchemy", "WebSockets", "PyJWT"],
  },
  {
    icon: Database,
    title: "Data & persistence",
    items: ["PostgreSQL", "SQLite"],
  },
  {
    icon: Cpu,
    title: "Simulation & control",
    items: ["TypeScript engine", "Adaptive controller", "2D / 3D views"],
  },
] as const;

const ARCH_FLOW = [
  {
    icon: Camera,
    title: "Detection / Simulation",
    note: "Camera-ready input or live scenario",
  },
  {
    icon: Server,
    title: "Backend Processing",
    note: "Validation, storage, telemetry",
  },
  {
    icon: Cpu,
    title: "Adaptive Controller",
    note: "Bounded phase decisions",
  },
  {
    icon: LayoutDashboard,
    title: "Dashboard",
    note: "Monitoring, analytics, reports",
  },
] as const;

export function TechnologyArchitecture() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TECH_GROUPS.map((group, index) => {
          const Icon = group.icon;
          return (
            <MotionReveal key={group.title} delay={index * 0.05}>
              <div className="h-full rounded-2xl border border-[#DADBE8] bg-[#F4F4FA]/60 p-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DADBE8] bg-white text-[#719DD6]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="text-sm font-bold text-[#25283A]">{group.title}</h3>
                </div>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-[#DADBE8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#686B7D]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </MotionReveal>
          );
        })}
      </div>

      <MotionReveal delay={0.1}>
        <div className="rounded-3xl border border-[#DADBE8] bg-white p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <h3 className="text-base font-bold text-[#25283A]">System flow</h3>
            <span className="text-xs font-medium text-[#686B7D]">Simple end-to-end path</span>
          </div>
          <div className="mt-5 flex flex-col items-stretch gap-2 lg:flex-row lg:items-center">
            {ARCH_FLOW.map((node, index) => {
              const Icon = node.icon;
              return (
                <React.Fragment key={node.title}>
                  <div className="flex flex-1 items-center gap-3 rounded-2xl border border-[#DADBE8] bg-[#F4F4FA]/70 px-4 py-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#8DB9F0]/25 text-[#25283A]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#25283A]">{node.title}</p>
                      <p className="text-[11px] text-[#686B7D]">{node.note}</p>
                    </div>
                  </div>
                  {index < ARCH_FLOW.length - 1 && (
                    <ArrowRight
                      className="mx-auto h-4 w-4 shrink-0 rotate-90 text-[#9294A5] lg:rotate-0"
                      aria-hidden="true"
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[#686B7D]">
            The interactive demo runs on the simulation path. Camera detection and field-controller actuation are
            integration points, not live municipal deployments.
          </p>
        </div>
      </MotionReveal>
    </div>
  );
}
