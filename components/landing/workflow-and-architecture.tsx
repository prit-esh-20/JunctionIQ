"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const WORKFLOW_STAGES = [
  {
    step: "01",
    title: "Video Input",
    summary: "Ingests intersection camera feeds or pre-recorded test video streams for frame-by-frame analysis.",
    layer: "Perception",
  },
  {
    step: "02",
    title: "Vehicle Detection",
    summary: "YOLO object detection locates cars, motorcycles, buses, and trucks within approach zones.",
    layer: "Perception",
  },
  {
    step: "03",
    title: "Object Tracking",
    summary: "ByteTrack assigns persistent IDs across frames to prevent double-counting and measure dwell.",
    layer: "Tracking",
  },
  {
    step: "04",
    title: "Traffic Analysis",
    summary: "Extracts per-approach vehicle counts, pedestrian presence, and stop-line crossing positions.",
    layer: "Analytics",
  },
  {
    step: "05",
    title: "Congestion Assessment",
    summary: "Estimates queue length and density pressure across North, South, East, and West approaches.",
    layer: "Analytics",
  },
  {
    step: "06",
    title: "Adaptive Decision",
    summary: "Computes optimal phase selection and proportional green-light duration within configured bounds.",
    layer: "Control",
  },
  {
    step: "07",
    title: "Safety Validation",
    summary: "Enforces minimum/maximum green limits, amber intervals, clearance buffers, and conflict locks.",
    layer: "Safety",
  },
  {
    step: "08",
    title: "Signal Execution",
    summary: "Dispatches validated commands to the simulation loop or MQTT/ESP32 controller interface.",
    layer: "Actuation",
  },
  {
    step: "09",
    title: "Dashboard Monitoring",
    summary: "Streams telemetry, alerts, and approach metrics to the operator control center.",
    layer: "Operations",
  },
  {
    step: "10",
    title: "Continuous Optimization",
    summary: "Logs waiting times and phase utilization to tune thresholds and evaluate corridor patterns.",
    layer: "Feedback",
  },
] as const;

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

export function HowItWorksPipeline() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = WORKFLOW_STAGES[activeIndex];

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {WORKFLOW_STAGES.map((stage, idx) => {
          const selected = idx === activeIndex;
          return (
            <button
              key={stage.step}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`group flex cursor-pointer flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                selected
                  ? "border-[#719DD6] bg-white shadow-[0_12px_26px_-14px_rgba(113,157,214,0.45)]"
                  : "border-[#DADBE8] bg-white/75 hover:border-[#8DB9F0] hover:bg-white"
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${
                    selected ? "bg-[#8DB9F0] text-[#25283A]" : "bg-[#F4F4FA] text-[#686B7D]"
                  }`}
                >
                  {stage.step}
                </span>
                <span className="text-[11px] font-semibold text-[#9294A5]">{stage.layer}</span>
              </div>
              <p className="mt-3 text-sm font-bold text-[#25283A]">{stage.title}</p>
              <p className="mt-1 line-clamp-2 text-xs text-[#686B7D]">{stage.summary}</p>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DADBE8] bg-white p-5 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="blue">Stage {current.step}</Badge>
            <Badge variant="neutral">{current.layer}</Badge>
          </div>
          <h4 className="text-lg font-bold text-[#25283A]">{current.title}</h4>
          <p className="text-sm text-[#686B7D]">{current.summary}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev - 1 + WORKFLOW_STAGES.length) % WORKFLOW_STAGES.length)}
            className="h-10 cursor-pointer rounded-xl border border-[#DADBE8] bg-[#F4F4FA] px-3.5 text-xs font-semibold text-[#25283A] hover:bg-white"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev + 1) % WORKFLOW_STAGES.length)}
            className="h-10 cursor-pointer rounded-xl bg-[#8DB9F0] px-3.5 text-xs font-semibold text-[#25283A] hover:bg-[#719DD6] hover:text-white"
          >
            Next Stage
          </button>
        </div>
      </div>
    </div>
  );
}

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
