"use client";

import React, { useMemo } from "react";
import { Vehicle2D } from "@/components/maps/vehicle-2d";
import { Badge } from "@/components/ui/badge";
import { formatPhaseLabel } from "@/lib/utils";
import { STOP_LINE_S, VEHICLE_SPECS, sampleRoutePose } from "@/simulation/routes";
import type {
  ApproachId,
  SimulationSnapshot,
  SimulationVehicle,
  VehicleCategory,
} from "@/simulation/types";
import type { ApproachMetric, SignalPhaseId } from "@/types";

interface Junction2DMapProps {
  simulation?: SimulationSnapshot;
  approaches?: ApproachMetric[];
  activePhase?: SignalPhaseId | string;
  pedestrianCrossing?: boolean;
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

const SIGNAL_FILL = {
  green: "#3C9B75",
  amber: "#D99A42",
  red: "#D85C65",
} as const;

const STATIC_MIX: VehicleCategory[] = [
  "sedan",
  "suv",
  "delivery_truck",
  "hatchback",
  "motorcycle",
  "bus",
];

/**
 * Generates non-overlapping illustrative Vehicle2D positions for static dashboard snapshots
 * (used on /junctions and /signal-control when not running the full interactive simulator).
 */
function synthesizeVehiclesFromApproaches(approaches: ApproachMetric[]): SimulationVehicle[] {
  const dirMap: Record<ApproachMetric["direction"], ApproachId> = {
    North: "N",
    South: "S",
    East: "E",
    West: "W",
  };
  const result: SimulationVehicle[] = [];
  let nextId = 1;

  for (const app of approaches) {
    const id = dirMap[app.direction];
    const count = Math.min(5, Math.max(1, Math.round(app.vehicle_count / 3)));
    let cursorS = STOP_LINE_S - 0.5;
    for (let i = 0; i < count; i++) {
      const type = STATIC_MIX[(nextId + i) % STATIC_MIX.length];
      const half = VEHICLE_SPECS[type].length * 0.5;
      const s = cursorS - half;
      if (s < 1.4) break;
      const pose = sampleRoutePose(id, i === 2 ? "right" : "straight", s);
      result.push({
        id: nextId++,
        type,
        paintIndex: (nextId * 3) % 7,
        approach: id,
        intent: i === 2 ? "right" : "straight",
        s,
        speed: app.signal_color === "green" ? 3.4 : 0,
        braking: app.signal_color !== "green",
        x: pose.x,
        z: pose.z,
        heading: pose.heading,
        waitTimeSec: app.avg_wait_sec,
        reservedZones: [],
      });
      cursorS = s - half - 0.9;
    }
  }
  return result;
}

export function Junction2DMap({
  simulation,
  approaches = [],
  activePhase = "NS_THROUGH",
  pedestrianCrossing = false,
  title = "Four-Way Junction Schematic",
  subtitle,
  compact = false,
}: Junction2DMapProps) {
  const isLive = Boolean(simulation);

  const vehicles = useMemo(() => {
    if (simulation) return simulation.vehicles;
    return synthesizeVehiclesFromApproaches(approaches);
  }, [simulation, approaches]);

  const byDir = useMemo(() => {
    if (simulation) {
      return {
        North: simulation.approaches.N,
        South: simulation.approaches.S,
        East: simulation.approaches.E,
        West: simulation.approaches.W,
      };
    }
    const map = Object.fromEntries(approaches.map((a) => [a.direction, a]));
    const toCard = (a?: ApproachMetric) =>
      a
        ? {
            vehicleCount: a.vehicle_count,
            queuedCount: a.vehicle_count,
            queueLengthM: a.queue_length_m,
            demandScore: a.density_pct,
            signalColor: a.signal_color,
          }
        : undefined;
    return {
      North: toCard(map.North),
      South: toCard(map.South),
      East: toCard(map.East),
      West: toCard(map.West),
    };
  }, [simulation, approaches]);

  const isPedActive = simulation
    ? simulation.controller.pedestrianActive
    : pedestrianCrossing || activePhase === "PEDESTRIAN_ALL";

  const phaseBadgeText = simulation
    ? `${
        simulation.controller.currentPhase === "NS_GREEN"
          ? "North–South"
          : simulation.controller.currentPhase === "EW_GREEN"
            ? "East–West"
            : "All-Way Pedestrian"
      } • ${simulation.controller.stage.replaceAll("_", " ")}`
    : formatPhaseLabel(activePhase);

  const blockedExits = simulation?.blockedExits ?? {
    N_out: false,
    S_out: false,
    E_out: false,
    W_out: false,
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#DADBE8] bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#25283A] sm:text-base">{title}</h3>
          {subtitle && <p className="text-xs text-[#686B7D]">{subtitle}</p>}
        </div>
        <Badge variant={isPedActive ? "peach" : "blue"}>{phaseBadgeText}</Badge>
      </div>

      {/* World [-20, 20] maps to SVG [0, 400] (center = 200, road half = 34 => 166..234) */}
      <div className={compact ? "mx-auto w-full max-w-[340px]" : "mx-auto w-full max-w-[480px]"}>
        <svg
          viewBox="0 0 400 400"
          className="h-auto w-full rounded-2xl border border-[#DADBE8] bg-[#E9E8F8]"
          role="img"
          aria-label={`Top-down 2D traffic schematic showing ${phaseBadgeText}`}
        >
          {/* Sidewalk quadrants */}
          <rect x="0" y="0" width="166" height="166" fill="#E9E8F8" />
          <rect x="234" y="0" width="166" height="166" fill="#E9E8F8" />
          <rect x="0" y="234" width="166" height="166" fill="#E9E8F8" />
          <rect x="234" y="234" width="166" height="166" fill="#E9E8F8" />

          {/* Subtle architectural blocks in corners */}
          <rect x="18" y="18" width="96" height="96" rx="12" fill="#FFFFFF" stroke="#DADBE8" />
          <rect x="286" y="18" width="96" height="96" rx="12" fill="#FFFFFF" stroke="#DADBE8" />
          <rect x="18" y="286" width="96" height="96" rx="12" fill="#FFFFFF" stroke="#DADBE8" />
          <rect x="286" y="286" width="96" height="96" rx="12" fill="#FFFFFF" stroke="#DADBE8" />

          {/* Road surface (68px wide: 166..234) */}
          <rect x="166" y="0" width="68" height="400" fill="#25283A" />
          <rect x="0" y="166" width="400" height="68" fill="#25283A" />
          <rect x="166" y="166" width="68" height="68" fill="#2C3046" />

          {/* Conflict-zone subtle occupancy highlights when active */}
          {simulation && (
            <g>
              {simulation.occupiedZones.NW.length > 0 && (
                <rect x="167" y="167" width="32" height="32" fill="#8DB9F0" fillOpacity="0.16" />
              )}
              {simulation.occupiedZones.NE.length > 0 && (
                <rect x="201" y="167" width="32" height="32" fill="#8DB9F0" fillOpacity="0.16" />
              )}
              {simulation.occupiedZones.SW.length > 0 && (
                <rect x="167" y="201" width="32" height="32" fill="#8DB9F0" fillOpacity="0.16" />
              )}
              {simulation.occupiedZones.SE.length > 0 && (
                <rect x="201" y="201" width="32" height="32" fill="#8DB9F0" fillOpacity="0.16" />
              )}
            </g>
          )}

          {/* Lane center dashed dividers */}
          <line x1="200" y1="6" x2="200" y2="148" stroke="#DADBE8" strokeDasharray="8 8" strokeWidth="1.6" strokeOpacity="0.55" />
          <line x1="200" y1="252" x2="200" y2="394" stroke="#DADBE8" strokeDasharray="8 8" strokeWidth="1.6" strokeOpacity="0.55" />
          <line x1="6" y1="200" x2="148" y2="200" stroke="#DADBE8" strokeDasharray="8 8" strokeWidth="1.6" strokeOpacity="0.55" />
          <line x1="252" y1="200" x2="394" y2="200" stroke="#DADBE8" strokeDasharray="8 8" strokeWidth="1.6" strokeOpacity="0.55" />

          {/* Directional lane arrows */}
          <g fill="#DADBE8" fillOpacity="0.45">
            {/* North incoming (+Y) */}
            <path d="M 184.5 130 L 180 120 L 189 120 Z" />
            {/* South incoming (-Y) */}
            <path d="M 215.5 270 L 211 280 L 220 280 Z" />
            {/* West incoming (+X) */}
            <path d="M 130 215.5 L 120 211 L 120 220 Z" />
            {/* East incoming (-X) */}
            <path d="M 270 184.5 L 280 180 L 280 189 Z" />
          </g>

          {/* Crosswalk zebra bars */}
          {[172, 180, 188, 196, 204, 212, 220].map((pos) => (
            <g key={pos}>
              <rect x={pos} y="154" width="5" height="9" rx="1" fill={isPedActive ? "#F5B69E" : "#FFFFFF"} fillOpacity={isPedActive ? 0.95 : 0.72} />
              <rect x={pos} y="237" width="5" height="9" rx="1" fill={isPedActive ? "#F5B69E" : "#FFFFFF"} fillOpacity={isPedActive ? 0.95 : 0.72} />
              <rect x="154" y={pos} width="9" height="5" rx="1" fill={isPedActive ? "#F5B69E" : "#FFFFFF"} fillOpacity={isPedActive ? 0.95 : 0.72} />
              <rect x="237" y={pos} width="9" height="5" rx="1" fill={isPedActive ? "#F5B69E" : "#FFFFFF"} fillOpacity={isPedActive ? 0.95 : 0.72} />
            </g>
          ))}

          {/* Stop lines */}
          <rect x="169" y="148" width="29" height="2.4" fill="#F5B69E" />
          <rect x="202" y="249.6" width="29" height="2.4" fill="#F5B69E" />
          <rect x="249.6" y="169" width="2.4" height="29" fill="#F5B69E" />
          <rect x="148" y="202" width="2.4" height="29" fill="#F5B69E" />

          {/* Blocked exit lane hazard indicator (e.g., S_out) */}
          {blockedExits.S_out && (
            <g>
              <rect x="171" y="264" width="26" height="10" rx="2" fill="#D85C65" fillOpacity="0.9" />
              <text x="184" y="271.5" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#FFFFFF">
                BLOCKED
              </text>
            </g>
          )}
          {blockedExits.N_out && (
            <g>
              <rect x="203" y="126" width="26" height="10" rx="2" fill="#D85C65" fillOpacity="0.9" />
              <text x="216" y="133.5" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#FFFFFF">
                BLOCKED
              </text>
            </g>
          )}

          {/* Live Detailed 2D SVG Vehicles */}
          {vehicles.map((v) => (
            <Vehicle2D
              key={v.id}
              type={v.type}
              paintIndex={v.paintIndex}
              x={v.x}
              z={v.z}
              heading={v.heading}
              braking={v.braking}
            />
          ))}

          {/* Traffic Signals at each incoming corner */}
          {byDir.North && (
            <g>
              <rect x="150" y="144" width="12" height="12" rx="4" fill="#25283A" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="156" cy="150" r="4" fill={SIGNAL_FILL[byDir.North.signalColor]} />
            </g>
          )}
          {byDir.South && (
            <g>
              <rect x="238" y="244" width="12" height="12" rx="4" fill="#25283A" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="244" cy="250" r="4" fill={SIGNAL_FILL[byDir.South.signalColor]} />
            </g>
          )}
          {byDir.East && (
            <g>
              <rect x="244" y="150" width="12" height="12" rx="4" fill="#25283A" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="250" cy="156" r="4" fill={SIGNAL_FILL[byDir.East.signalColor]} />
            </g>
          )}
          {byDir.West && (
            <g>
              <rect x="144" y="238" width="12" height="12" rx="4" fill="#25283A" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="150" cy="244" r="4" fill={SIGNAL_FILL[byDir.West.signalColor]} />
            </g>
          )}

          {/* Corner Approach Telemetry Cards */}
          <g fontSize="9.5" fontWeight="700" fill="#25283A">
            {/* NORTH */}
            <rect x="24" y="24" width="84" height="54" rx="8" fill="#FFFFFF" />
            <text x="32" y="40">NORTH</text>
            <text x="32" y="54" fill="#686B7D" fontWeight="600" fontSize="8.5">
              {byDir.North ? `${byDir.North.vehicleCount} veh • ${byDir.North.queueLengthM}m` : "—"}
            </text>
            <text x="32" y="68" fill="#719DD6" fontWeight="700" fontSize="8.5">
              {byDir.North ? `Demand: ${byDir.North.demandScore}` : ""}
            </text>

            {/* EAST */}
            <rect x="292" y="24" width="84" height="54" rx="8" fill="#FFFFFF" />
            <text x="300" y="40">EAST</text>
            <text x="300" y="54" fill="#686B7D" fontWeight="600" fontSize="8.5">
              {byDir.East ? `${byDir.East.vehicleCount} veh • ${byDir.East.queueLengthM}m` : "—"}
            </text>
            <text x="300" y="68" fill="#719DD6" fontWeight="700" fontSize="8.5">
              {byDir.East ? `Demand: ${byDir.East.demandScore}` : ""}
            </text>

            {/* WEST */}
            <rect x="24" y="322" width="84" height="54" rx="8" fill="#FFFFFF" />
            <text x="32" y="338">WEST</text>
            <text x="32" y="352" fill="#686B7D" fontWeight="600" fontSize="8.5">
              {byDir.West ? `${byDir.West.vehicleCount} veh • ${byDir.West.queueLengthM}m` : "—"}
            </text>
            <text x="32" y="366" fill="#719DD6" fontWeight="700" fontSize="8.5">
              {byDir.West ? `Demand: ${byDir.West.demandScore}` : ""}
            </text>

            {/* SOUTH */}
            <rect x="292" y="322" width="84" height="54" rx="8" fill="#FFFFFF" />
            <text x="300" y="338">SOUTH</text>
            <text x="300" y="352" fill="#686B7D" fontWeight="600" fontSize="8.5">
              {byDir.South ? `${byDir.South.vehicleCount} veh • ${byDir.South.queueLengthM}m` : "—"}
            </text>
            <text x="300" y="366" fill="#719DD6" fontWeight="700" fontSize="8.5">
              {byDir.South ? `Demand: ${byDir.South.demandScore}` : ""}
            </text>
          </g>

          {!isLive && (
            <text x="200" y="392" textAnchor="middle" fontSize="8" fontWeight="600" fill="#686B7D">
              Illustrative approach snapshot
            </text>
          )}
        </svg>
      </div>
    </div>
  );
}
