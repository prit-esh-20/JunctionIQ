"use client";

import { Badge } from "@/components/ui/badge";
import { formatPhaseLabel } from "@/lib/utils";
import type { ApproachMetric, SignalPhaseId } from "@/types";

interface Junction2DMapProps {
  approaches: ApproachMetric[];
  activePhase: SignalPhaseId | string;
  pedestrianCrossing?: boolean;
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

const signalFill = {
  green: "#3C9B75",
  amber: "#D99A42",
  red: "#D85C65",
} as const;

export function Junction2DMap({
  approaches,
  activePhase,
  pedestrianCrossing = false,
  title = "Four-Way Junction Schematic",
  subtitle,
  compact = false,
}: Junction2DMapProps) {
  const byDir = Object.fromEntries(approaches.map((a) => [a.direction, a])) as Record<
    ApproachMetric["direction"],
    ApproachMetric | undefined
  >;

  const north = byDir.North;
  const south = byDir.South;
  const east = byDir.East;
  const west = byDir.West;

  const isPedActive = pedestrianCrossing || activePhase === "PEDESTRIAN_ALL";

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#DADBE8] bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#25283A] sm:text-base">{title}</h3>
          {subtitle && <p className="text-xs text-[#686B7D]">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={isPedActive ? "peach" : "blue"}>{formatPhaseLabel(activePhase)}</Badge>
        </div>
      </div>

      <div className={compact ? "mx-auto w-full max-w-[320px]" : "mx-auto w-full max-w-[420px]"}>
        <svg
          viewBox="0 0 360 360"
          className="h-auto w-full rounded-xl border border-[#DADBE8] bg-[#F4F4FA]"
          role="img"
          aria-label={`Four-way intersection showing ${formatPhaseLabel(activePhase)}`}
        >
          {/* Quadrant blocks */}
          <rect x="0" y="0" width="128" height="128" fill="#E9E8F8" />
          <rect x="232" y="0" width="128" height="128" fill="#E9E8F8" />
          <rect x="0" y="232" width="128" height="128" fill="#E9E8F8" />
          <rect x="232" y="232" width="128" height="128" fill="#E9E8F8" />

          {/* Road surface */}
          <rect x="128" y="0" width="104" height="360" fill="#25283A" />
          <rect x="0" y="128" width="360" height="104" fill="#25283A" />

          {/* Center intersection box */}
          <rect x="128" y="128" width="104" height="104" fill="#2F3349" />

          {/* Lane center dashed lines */}
          <line x1="180" y1="8" x2="180" y2="112" stroke="#DADBE8" strokeDasharray="8 8" strokeWidth="2" strokeOpacity="0.45" />
          <line x1="180" y1="248" x2="180" y2="352" stroke="#DADBE8" strokeDasharray="8 8" strokeWidth="2" strokeOpacity="0.45" />
          <line x1="8" y1="180" x2="112" y2="180" stroke="#DADBE8" strokeDasharray="8 8" strokeWidth="2" strokeOpacity="0.45" />
          <line x1="248" y1="180" x2="352" y2="180" stroke="#DADBE8" strokeDasharray="8 8" strokeWidth="2" strokeOpacity="0.45" />

          {/* Crosswalk zebra bars */}
          {[136, 152, 168, 184, 200, 216].map((pos) => (
            <g key={pos}>
              <rect x={pos} y="116" width="8" height="12" rx="1" fill={isPedActive ? "#F5B69E" : "#FFFFFF"} fillOpacity={isPedActive ? 0.95 : 0.6} />
              <rect x={pos} y="232" width="8" height="12" rx="1" fill={isPedActive ? "#F5B69E" : "#FFFFFF"} fillOpacity={isPedActive ? 0.95 : 0.6} />
              <rect x="116" y={pos} width="12" height="8" rx="1" fill={isPedActive ? "#F5B69E" : "#FFFFFF"} fillOpacity={isPedActive ? 0.95 : 0.6} />
              <rect x="232" y={pos} width="12" height="8" rx="1" fill={isPedActive ? "#F5B69E" : "#FFFFFF"} fillOpacity={isPedActive ? 0.95 : 0.6} />
            </g>
          ))}

          {/* Queue bars in each incoming lane */}
          {north && (
            <rect
              x="140"
              y={Math.max(12, 110 - Math.min(92, north.density_pct * 0.92))}
              width="28"
              height={Math.min(92, Math.max(12, north.density_pct * 0.92))}
              rx="6"
              fill="#8DB9F0"
              fillOpacity="0.88"
            />
          )}
          {south && (
            <rect
              x="192"
              y="250"
              width="28"
              height={Math.min(92, Math.max(12, south.density_pct * 0.92))}
              rx="6"
              fill="#8DB9F0"
              fillOpacity="0.88"
            />
          )}
          {west && (
            <rect
              x={Math.max(12, 110 - Math.min(92, west.density_pct * 0.92))}
              y="192"
              width={Math.min(92, Math.max(12, west.density_pct * 0.92))}
              height="28"
              rx="6"
              fill="#F5B69E"
              fillOpacity="0.9"
            />
          )}
          {east && (
            <rect
              x="250"
              y="140"
              width={Math.min(92, Math.max(12, east.density_pct * 0.92))}
              height="28"
              rx="6"
              fill="#F5B69E"
              fillOpacity="0.9"
            />
          )}

          {/* Signal status indicators */}
          {north && <circle cx="136" cy="118" r="7" fill={signalFill[north.signal_color]} stroke="#FFFFFF" strokeWidth="2" />}
          {south && <circle cx="224" cy="242" r="7" fill={signalFill[south.signal_color]} stroke="#FFFFFF" strokeWidth="2" />}
          {east && <circle cx="242" cy="136" r="7" fill={signalFill[east.signal_color]} stroke="#FFFFFF" strokeWidth="2" />}
          {west && <circle cx="118" cy="224" r="7" fill={signalFill[west.signal_color]} stroke="#FFFFFF" strokeWidth="2" />}

          {/* Corner labels */}
          <g fontSize="11" fontWeight="700" fill="#25283A">
            <rect x="14" y="14" width="96" height="48" rx="8" fill="#FFFFFF" stroke="#DADBE8" />
            <text x="24" y="34">NORTH</text>
            <text x="24" y="50" fill="#686B7D" fontWeight="600" fontSize="10">
              {north ? `${north.vehicle_count} veh • ${north.queue_length_m}m` : "—"}
            </text>

            <rect x="250" y="14" width="96" height="48" rx="8" fill="#FFFFFF" stroke="#DADBE8" />
            <text x="260" y="34">EAST</text>
            <text x="260" y="50" fill="#686B7D" fontWeight="600" fontSize="10">
              {east ? `${east.vehicle_count} veh • ${east.queue_length_m}m` : "—"}
            </text>

            <rect x="14" y="298" width="96" height="48" rx="8" fill="#FFFFFF" stroke="#DADBE8" />
            <text x="24" y="318">WEST</text>
            <text x="24" y="334" fill="#686B7D" fontWeight="600" fontSize="10">
              {west ? `${west.vehicle_count} veh • ${west.queue_length_m}m` : "—"}
            </text>

            <rect x="250" y="298" width="96" height="48" rx="8" fill="#FFFFFF" stroke="#DADBE8" />
            <text x="260" y="318">SOUTH</text>
            <text x="260" y="334" fill="#686B7D" fontWeight="600" fontSize="10">
              {south ? `${south.vehicle_count} veh • ${south.queue_length_m}m` : "—"}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
