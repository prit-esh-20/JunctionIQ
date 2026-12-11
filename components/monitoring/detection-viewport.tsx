"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { CameraOff, Eye, EyeOff } from "lucide-react";
import { formatPhaseLabel } from "@/lib/utils";
import type { ApproachMetric } from "@/types";

export interface DetectionBox {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "vehicle" | "pedestrian";
  confidence: string;
}

interface DetectionViewportProps {
  boxes: DetectionBox[];
  showDetections: boolean;
  tickOffset: number;
  isPlaying: boolean;
  activePhase: string;
  remainingSec: number;
  approaches: ApproachMetric[];
}

const CATEGORY_COLOR = {
  vehicle: "#8DB9F0",
  pedestrian: "#F5B69E",
} as const;

const SIGNAL_FILL: Record<string, string> = {
  green: "#3C9B75",
  amber: "#D99A42",
  red: "#D85C65",
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

function buildLabel(box: DetectionBox, compact: boolean) {
  const numericId = box.id.replace(/\D/g, "") || box.id;
  const classLabel = box.label === "Person" ? "PEDESTRIAN" : box.label.toUpperCase();
  const shortClass = box.label === "Person" ? "PED" : classLabel;
  const confidence = `${Math.round(Number.parseFloat(box.confidence) * 100)}%`;

  if (compact) return `${shortClass} · ${numericId} · ${confidence}`;
  return `${classLabel} · ID ${numericId} · ${confidence}`;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function overlapArea(a: Rect, b: Rect) {
  const width = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const height = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  return width * height;
}

export function DetectionViewport({
  boxes,
  showDetections,
  tickOffset,
  isPlaying,
  activePhase,
  remainingSec,
  approaches,
}: DetectionViewportProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const update = () => {
      setSize({ width: element.clientWidth, height: element.clientHeight });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const layout = useMemo(() => {
    if (size.width < 20 || size.height < 20) return [];

    const compact = size.width < 560;
    const fontSize = compact ? 9 : 10;
    const labelHeight = fontSize + 9;
    const gap = 4;
    const padding = 6;

    const topLeftWidth = Math.min(190, size.width * 0.48);
    const topRightWidth = Math.min(140, size.width * 0.38);
    const placed: Rect[] = [
      { x: 8, y: 8, w: topLeftWidth, h: 34 },
      { x: size.width - topRightWidth - 8, y: 8, w: topRightWidth, h: 34 },
      { x: size.width - 180, y: size.height - 44, w: 172, h: 36 },
    ];
    if (size.width >= 640) {
      placed.push({ x: 8, y: size.height - 44, w: 280, h: 36 });
    }

    const items = boxes.map((box, index) => {
      const dy = box.kind === "vehicle" ? ((tickOffset * 4 + index * 3) % 18) - 9 : 0;
      const boxLeft = (box.x / 100) * size.width;
      const boxTop = (box.y / 100) * size.height + (dy / 450) * size.height;
      const boxWidth = (box.w / 100) * size.width;
      const boxHeight = (box.h / 100) * size.height;
      const text = buildLabel(box, compact);
      const labelWidth = Math.ceil(text.length * fontSize * 0.64 + 18);

      return { box, index, dy, boxLeft, boxTop, boxWidth, boxHeight, text, labelWidth };
    });

    items.sort((a, b) => a.boxTop - b.boxTop);

    return items.map((item) => {
      const { boxLeft, boxTop, boxWidth, boxHeight, labelWidth } = item;
      const maxLabelX = size.width - labelWidth - padding;
      const maxLabelY = size.height - labelHeight - padding;

      const candidates = [
        { x: boxLeft, y: boxTop - labelHeight - gap, rank: 0 },
        { x: boxLeft, y: boxTop + boxHeight + gap, rank: 1 },
        { x: boxLeft, y: boxTop + gap, rank: 2 },
        { x: boxLeft, y: boxTop + boxHeight - labelHeight - gap, rank: 3 },
        { x: boxLeft + boxWidth - labelWidth, y: boxTop - labelHeight - gap, rank: 4 },
        { x: boxLeft + boxWidth - labelWidth, y: boxTop + boxHeight + gap, rank: 5 },
        { x: boxLeft - labelWidth - gap, y: boxTop, rank: 6 },
        { x: boxLeft + boxWidth + gap, y: boxTop, rank: 7 },
      ];

      let best: Rect = {
        x: clamp(boxLeft, padding, maxLabelX),
        y: clamp(boxTop - labelHeight - gap, padding, maxLabelY),
        w: labelWidth,
        h: labelHeight,
      };
      let bestScore = Number.POSITIVE_INFINITY;

      for (const candidate of candidates) {
        const rect: Rect = {
          x: clamp(candidate.x, padding, maxLabelX),
          y: clamp(candidate.y, padding, maxLabelY),
          w: labelWidth,
          h: labelHeight,
        };
        const overlap = placed.reduce((sum, previous) => sum + overlapArea(rect, previous), 0);
        const score = overlap * 10 + candidate.rank;
        if (score < bestScore) {
          bestScore = score;
          best = rect;
        }
      }

      placed.push(best);

      return {
        ...item,
        labelX: best.x,
        labelY: best.y,
        labelHeight,
        fontSize,
        dyPercent: (item.dy / 450) * 100,
        color: CATEGORY_COLOR[item.box.kind],
      };
    });
  }, [boxes, size, tickOffset]);

  const phaseLabel = formatPhaseLabel(activePhase);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`Simulated intersection camera viewport. ${
        showDetections
          ? `Showing ${boxes.length} synthetic detection overlays.`
          : "Detection overlay layer is hidden."
      } This is not a live CCTV feed.`}
      className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#DADBE8] bg-[#171A26]"
    >
      <IntersectionScene approaches={approaches} activePhase={activePhase} />

      {/* Subtle monitoring grid + edge vignette */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(5,7,12,0.55)_100%)]" />

      {/* Simulated objects + optional detection overlays */}
      <div className="pointer-events-none absolute inset-0 z-10">
        {layout.map((item) => (
          <React.Fragment key={item.box.id}>
            <div
              className="absolute"
              style={{
                left: `${item.box.x}%`,
                top: `${item.box.y + item.dyPercent}%`,
                width: `${item.box.w}%`,
                height: `${item.box.h}%`,
              }}
            >
              <div className="absolute inset-[9%]">
                <VehicleGlyph box={item.box} index={item.index} />
              </div>
              {showDetections && (
                <div
                  className="absolute inset-0 rounded-[2px] border-2"
                  style={{
                    borderColor: item.color,
                    boxShadow: "0 0 0 1px rgba(0,0,0,0.38)",
                  }}
                />
              )}
            </div>

            {showDetections && (
              <div
                className="absolute z-10 flex items-center gap-1.5 overflow-hidden rounded-[3px] border border-white/10 bg-[#12151F]/95 shadow-[0_2px_8px_rgba(0,0,0,0.38)]"
                style={{
                  left: item.labelX,
                  top: item.labelY,
                  width: item.labelWidth,
                  height: item.labelHeight,
                  borderLeft: `2px solid ${item.color}`,
                  paddingLeft: 5,
                  paddingRight: 5,
                  fontSize: item.fontSize,
                  lineHeight: `${item.labelHeight}px`,
                }}
              >
                <span
                  className="inline-block h-1.5 w-1.5 shrink-0 rounded-[1px]"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate font-bold tracking-wide text-white">{item.text}</span>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Top-left feed source notice */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-2 rounded-lg border border-white/10 bg-[#12151F]/90 px-2.5 py-1.5 text-[10px] font-semibold tracking-wide text-white/90 uppercase">
        <CameraOff className="h-3.5 w-3.5 text-[#F5B69E]" aria-hidden="true" />
        <span>Synthetic Feed</span>
        <span className="h-1 w-1 rounded-full bg-white/30" />
        <span className="text-white/55">No CCTV</span>
      </div>

      {/* Top-right overlay state */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-2 rounded-lg border border-white/10 bg-[#12151F]/90 px-2.5 py-1.5 text-[10px] font-semibold tracking-wide text-white/90 uppercase">
        {showDetections ? (
          <Eye className="h-3.5 w-3.5 text-[#8DB9F0]" aria-hidden="true" />
        ) : (
          <EyeOff className="h-3.5 w-3.5 text-white/55" aria-hidden="true" />
        )}
        <span>Overlay {showDetections ? "On" : "Off"}</span>
      </div>

      {/* Corner brackets */}
      <div className="pointer-events-none absolute top-1.5 left-1.5 z-20 h-4 w-4 border-t-2 border-l-2 border-white/20" />
      <div className="pointer-events-none absolute top-1.5 right-1.5 z-20 h-4 w-4 border-t-2 border-r-2 border-white/20" />
      <div className="pointer-events-none absolute bottom-1.5 left-1.5 z-20 h-4 w-4 border-b-2 border-l-2 border-white/20" />
      <div className="pointer-events-none absolute right-1.5 bottom-1.5 z-20 h-4 w-4 border-r-2 border-b-2 border-white/20" />

      {/* Bottom HUD */}
      <div className="absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-end justify-end gap-2 sm:justify-between">
        <div className="hidden flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-white/10 bg-[#12151F]/90 px-2.5 py-1.5 text-[9px] font-medium text-white/70 sm:flex sm:text-[10px]">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-[1px] border border-[#8DB9F0] bg-[#8DB9F0]/25" />
            Vehicle
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-[1px] border border-[#F5B69E] bg-[#F5B69E]/25" />
            Pedestrian
          </span>
          <span className="hidden items-center gap-1.5 sm:flex">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isPlaying ? "animate-pulse bg-[#3C9B75]" : "bg-[#D99A42]"
              }`}
            />
            {isPlaying ? "Sim Live" : "Paused"}
          </span>
        </div>

        <div className="rounded-lg border border-white/10 bg-[#12151F]/90 px-2.5 py-1.5 text-[10px] whitespace-nowrap text-white/65">
          <span className="text-white/45">Phase</span>{" "}
          <span className="font-bold text-white">{phaseLabel}</span>
          <span className="mx-1 text-white/25">·</span>
          <span className="font-bold tabular-nums text-[#8DB9F0]">{remainingSec}s</span>
        </div>
      </div>
    </div>
  );
}

function SignalHead({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="0" y="0" width="13" height="30" rx="4" fill="#12151F" stroke="#3D425C" strokeWidth="1" />
      <circle cx="6.5" cy="7" r="2.6" fill={color === "red" ? SIGNAL_FILL.red : "#343950"} />
      <circle cx="6.5" cy="15" r="2.6" fill={color === "amber" ? SIGNAL_FILL.amber : "#343950"} />
      <circle cx="6.5" cy="23" r="2.6" fill={color === "green" ? SIGNAL_FILL.green : "#343950"} />
    </g>
  );
}

function IntersectionScene({
  approaches,
  activePhase,
}: {
  approaches: ApproachMetric[];
  activePhase: string;
}) {
  const pedestrianPhase = activePhase === "PEDESTRIAN_ALL";
  const crosswalkColor = pedestrianPhase ? "#F5B69E" : "#FFFFFF";
  const crosswalkOpacity = pedestrianPhase ? 0.9 : 0.5;

  const signalByDirection = useMemo(() => {
    const map: Record<string, string> = {};
    for (const approach of approaches) {
      map[approach.direction] = approach.signal_color;
    }
    return map;
  }, [approaches]);

  return (
    <svg
      viewBox="0 0 800 450"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id="jq-asphalt" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#262B3D" />
          <stop offset="55%" stopColor="#202435" />
          <stop offset="100%" stopColor="#1B1F2E" />
        </linearGradient>
        <pattern id="jq-asphalt-grain" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="3" r="0.7" fill="#FFFFFF" fillOpacity="0.045" />
          <circle cx="9" cy="10" r="0.55" fill="#FFFFFF" fillOpacity="0.035" />
          <circle cx="12" cy="4" r="0.45" fill="#000000" fillOpacity="0.12" />
        </pattern>
        <radialGradient id="jq-vignette" cx="50%" cy="48%" r="72%">
          <stop offset="52%" stopColor="#05070C" stopOpacity="0" />
          <stop offset="100%" stopColor="#05070C" stopOpacity="0.42" />
        </radialGradient>
      </defs>

      {/* Ground / blocks */}
      <rect width="800" height="450" fill="#2A2E42" />

      {/* Architectural blocks in the four corners */}
      <g stroke="#3D425C" strokeWidth="1">
        <rect x="14" y="10" width="262" height="66" rx="4" fill="#32364C" />
        <rect x="660" y="10" width="126" height="66" rx="4" fill="#32364C" />
        <rect x="14" y="344" width="262" height="92" rx="4" fill="#32364C" />
        <rect x="660" y="344" width="126" height="92" rx="4" fill="#32364C" />
      </g>
      <g fill="#3E435D">
        <rect x="26" y="20" width="42" height="16" rx="2" />
        <rect x="78" y="20" width="30" height="16" rx="2" />
        <rect x="118" y="20" width="52" height="16" rx="2" />
        <rect x="188" y="20" width="72" height="16" rx="2" />
        <rect x="672" y="20" width="34" height="16" rx="2" />
        <rect x="716" y="20" width="54" height="16" rx="2" />
        <rect x="26" y="356" width="56" height="18" rx="2" />
        <rect x="92" y="356" width="42" height="18" rx="2" />
        <rect x="146" y="356" width="74" height="18" rx="2" />
        <rect x="672" y="356" width="40" height="18" rx="2" />
        <rect x="722" y="356" width="48" height="18" rx="2" />
      </g>

      {/* Road surfaces */}
      <rect x="0" y="90" width="800" height="235" fill="url(#jq-asphalt)" />
      <rect x="300" y="0" width="340" height="450" fill="url(#jq-asphalt)" />
      <rect x="300" y="90" width="340" height="235" fill="#242839" />
      <rect x="0" y="90" width="800" height="235" fill="url(#jq-asphalt-grain)" />
      <rect x="300" y="0" width="340" height="450" fill="url(#jq-asphalt-grain)" />

      {/* Curbs */}
      <g fill="#414761" fillOpacity="0.8">
        <rect x="286" y="0" width="14" height="90" />
        <rect x="286" y="325" width="14" height="125" />
        <rect x="640" y="0" width="14" height="90" />
        <rect x="640" y="325" width="14" height="125" />
        <rect x="0" y="76" width="300" height="14" />
        <rect x="640" y="76" width="160" height="14" />
        <rect x="0" y="325" width="300" height="14" />
        <rect x="640" y="325" width="160" height="14" />
      </g>

      {/* Road edge lines */}
      <g stroke="#E9E8F8" strokeWidth="2" strokeOpacity="0.22">
        <line x1="0" y1="96" x2="282" y2="96" />
        <line x1="0" y1="319" x2="282" y2="319" />
        <line x1="658" y1="96" x2="800" y2="96" />
        <line x1="658" y1="319" x2="800" y2="319" />
        <line x1="306" y1="0" x2="306" y2="68" />
        <line x1="634" y1="0" x2="634" y2="68" />
        <line x1="306" y1="348" x2="306" y2="450" />
        <line x1="634" y1="348" x2="634" y2="450" />
      </g>

      {/* Lane dividers */}
      <g stroke="#E9E8F8" fill="none">
        <line x1="0" y1="207.5" x2="282" y2="207.5" strokeWidth="2" strokeDasharray="18 14" strokeOpacity="0.42" />
        <line x1="658" y1="207.5" x2="800" y2="207.5" strokeWidth="2" strokeDasharray="18 14" strokeOpacity="0.42" />
        <line x1="470" y1="0" x2="470" y2="68" strokeWidth="2" strokeDasharray="18 14" strokeOpacity="0.42" />
        <line x1="470" y1="348" x2="470" y2="450" strokeWidth="2" strokeDasharray="18 14" strokeOpacity="0.42" />
        <line x1="385" y1="0" x2="385" y2="68" strokeWidth="1.5" strokeDasharray="12 12" strokeOpacity="0.18" />
        <line x1="555" y1="0" x2="555" y2="68" strokeWidth="1.5" strokeDasharray="12 12" strokeOpacity="0.18" />
        <line x1="385" y1="348" x2="385" y2="450" strokeWidth="1.5" strokeDasharray="12 12" strokeOpacity="0.18" />
        <line x1="555" y1="348" x2="555" y2="450" strokeWidth="1.5" strokeDasharray="12 12" strokeOpacity="0.18" />
        <line x1="0" y1="152" x2="282" y2="152" strokeWidth="1.5" strokeDasharray="12 12" strokeOpacity="0.16" />
        <line x1="0" y1="263" x2="282" y2="263" strokeWidth="1.5" strokeDasharray="12 12" strokeOpacity="0.16" />
        <line x1="658" y1="152" x2="800" y2="152" strokeWidth="1.5" strokeDasharray="12 12" strokeOpacity="0.16" />
        <line x1="658" y1="263" x2="800" y2="263" strokeWidth="1.5" strokeDasharray="12 12" strokeOpacity="0.16" />
      </g>

      {/* Crosswalks */}
      <g fill={crosswalkColor} fillOpacity={crosswalkOpacity}>
        {Array.from({ length: 12 }).map((_, index) => (
          <rect key={`west-${index}`} x="264" y={100 + index * 18} width="26" height="9" rx="1" />
        ))}
        {Array.from({ length: 12 }).map((_, index) => (
          <rect key={`east-${index}`} x="650" y={100 + index * 18} width="26" height="9" rx="1" />
        ))}
        {Array.from({ length: 18 }).map((_, index) => (
          <rect key={`north-${index}`} x={310 + index * 18} y="66" width="9" height="24" rx="1" />
        ))}
        {Array.from({ length: 18 }).map((_, index) => (
          <rect key={`south-${index}`} x={310 + index * 18} y="328" width="9" height="24" rx="1" />
        ))}
      </g>

      {/* Stop lines */}
      <g fill="#F5B69E" fillOpacity="0.85">
        <rect x="260" y="208" width="4" height="111" />
        <rect x="678" y="96" width="4" height="111" />
        <rect x="304" y="58" width="166" height="4" />
        <rect x="470" y="356" width="166" height="4" />
      </g>

      {/* Directional arrows */}
      <g fill="#E9E8F8" fillOpacity="0.3">
        <path d="M 132 260 L 150 254 L 150 266 Z" />
        <rect x="112" y="258" width="22" height="4" rx="1" />
        <path d="M 708 150 L 690 144 L 690 156 Z" />
        <rect x="708" y="148" width="22" height="4" rx="1" />
        <path d="M 385 56 L 379 34 L 391 34 Z" />
        <rect x="383" y="18" width="4" height="20" rx="1" />
        <path d="M 555 396 L 549 418 L 561 418 Z" />
        <rect x="553" y="414" width="4" height="20" rx="1" />
      </g>

      {/* Signal heads */}
      <SignalHead x={478} y={26} color={signalByDirection.North || "red"} />
      <SignalHead x={478} y={364} color={signalByDirection.South || "red"} />
      <SignalHead x={284} y={214} color={signalByDirection.West || "red"} />
      <SignalHead x={694} y={164} color={signalByDirection.East || "red"} />

      {/* Approach compass labels */}
      <g fill="#E9E8F8" fillOpacity="0.5" fontSize="10" fontWeight="700" textAnchor="middle">
        <text x="470" y="16">N</text>
        <text x="470" y="444">S</text>
        <text x="16" y="211">W</text>
        <text x="784" y="211">E</text>
      </g>

      <rect width="800" height="450" fill="url(#jq-vignette)" pointerEvents="none" />
    </svg>
  );
}

function VehicleGlyph({ box, index }: { box: DetectionBox; index: number }) {
  if (box.kind === "pedestrian") return <PedestrianGlyph />;

  const flip = box.y + box.h / 2 < 50;
  if (box.label.toLowerCase() === "bus") return <BusGlyph flip={flip} />;

  const paints = ["#8DB9F0", "#B9C2D4", "#719DD6", "#DCE1EC"];
  return <CarGlyph paint={paints[index % paints.length]} flip={flip} />;
}

function CarGlyph({ paint, flip }: { paint: string; flip: boolean }) {
  return (
    <svg viewBox="0 0 100 50" className="h-full w-full" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <g transform={flip ? "translate(100 0) scale(-1 1)" : undefined}>
        <ellipse cx="50" cy="43" rx="37" ry="4" fill="#000000" fillOpacity="0.28" />
        <rect x="16" y="9" width="12" height="6" rx="2" fill="#141826" />
        <rect x="70" y="9" width="12" height="6" rx="2" fill="#141826" />
        <rect x="16" y="35" width="12" height="6" rx="2" fill="#141826" />
        <rect x="70" y="35" width="12" height="6" rx="2" fill="#141826" />
        <rect x="8" y="13" width="84" height="24" rx="9" fill={paint} stroke="#151827" strokeWidth="1.4" />
        <path d="M 28 14 L 46 14 L 42 25 L 24 25 Z" fill="#2C354D" />
        <path d="M 58 25 L 54 14 L 72 14 L 76 25 Z" fill="#2C354D" />
        <rect x="46" y="16" width="12" height="18" rx="3" fill="#E9E8F8" opacity="0.9" />
        <rect x="90" y="17" width="3" height="5" rx="1.5" fill="#FFF3C4" />
        <rect x="90" y="28" width="3" height="5" rx="1.5" fill="#FFF3C4" />
        <rect x="7" y="17" width="3" height="5" rx="1.5" fill="#D85C65" />
        <rect x="7" y="28" width="3" height="5" rx="1.5" fill="#D85C65" />
        <line x1="22" y1="18" x2="22" y2="32" stroke="#151827" strokeOpacity="0.24" strokeWidth="1" />
        <line x1="78" y1="18" x2="78" y2="32" stroke="#151827" strokeOpacity="0.24" strokeWidth="1" />
      </g>
    </svg>
  );
}

function BusGlyph({ flip }: { flip: boolean }) {
  return (
    <svg viewBox="0 0 100 50" className="h-full w-full" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <g transform={flip ? "translate(100 0) scale(-1 1)" : undefined}>
        <ellipse cx="50" cy="44" rx="42" ry="4" fill="#000000" fillOpacity="0.3" />
        <rect x="12" y="8" width="14" height="6" rx="2" fill="#141826" />
        <rect x="74" y="8" width="14" height="6" rx="2" fill="#141826" />
        <rect x="12" y="36" width="14" height="6" rx="2" fill="#141826" />
        <rect x="74" y="36" width="14" height="6" rx="2" fill="#141826" />
        <rect x="4" y="10" width="92" height="30" rx="5" fill="#8DB9F0" stroke="#151827" strokeWidth="1.4" />
        <rect x="10" y="14" width="54" height="9" rx="2" fill="#E9E8F8" opacity="0.88" />
        <rect x="10" y="26" width="54" height="9" rx="2" fill="#E9E8F8" opacity="0.7" />
        <rect x="70" y="14" width="18" height="22" rx="3" fill="#2C354D" />
        <rect x="74" y="16" width="10" height="6" rx="1.5" fill="#8DB9F0" opacity="0.32" />
        <rect x="94" y="16" width="3" height="5" rx="1.5" fill="#FFF3C4" />
        <rect x="94" y="29" width="3" height="5" rx="1.5" fill="#FFF3C4" />
        <rect x="3" y="16" width="3" height="5" rx="1.5" fill="#D85C65" />
        <rect x="3" y="29" width="3" height="5" rx="1.5" fill="#D85C65" />
        <rect x="27" y="12" width="16" height="2.5" rx="1" fill="#151827" opacity="0.25" />
        <rect x="50" y="12" width="16" height="2.5" rx="1" fill="#151827" opacity="0.25" />
      </g>
    </svg>
  );
}

function PedestrianGlyph() {
  return (
    <svg viewBox="0 0 40 80" className="h-full w-full" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <ellipse cx="20" cy="74" rx="11" ry="3" fill="#000000" fillOpacity="0.28" />
      <path d="M 12 33 L 7 45 M 28 33 L 33 45" stroke="#F5B69E" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M 17 54 L 15 66 M 23 54 L 25 66" stroke="#151827" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M 10 29 Q 20 24 30 29 L 28 52 Q 20 58 12 52 Z" fill="#F5B69E" stroke="#151827" strokeWidth="1.2" />
      <circle cx="20" cy="16" r="8.5" fill="#F5B69E" stroke="#151827" strokeWidth="1.2" />
      <circle cx="20" cy="16" r="3" fill="#151827" opacity="0.22" />
    </svg>
  );
}
