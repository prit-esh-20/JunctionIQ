import type {
  ApproachId,
  ApproachName,
  ConflictZoneId,
  ExitLaneId,
  TurnIntent,
  VehicleCategory,
  VehicleDimensionsSpec,
} from "@/simulation/types";

export const ROAD_HALF_EXTENT = 20.0;
export const INTERSECTION_HALF = 3.4;
export const LANE_OFFSET = 1.55;
export const ENTRY_LEN = ROAD_HALF_EXTENT - INTERSECTION_HALF; // 16.6
export const STOP_LINE_DIST_FROM_CENTER = 5.05;
export const STOP_LINE_S = ROAD_HALF_EXTENT - STOP_LINE_DIST_FROM_CENTER; // 14.95

const RIGHT_TURN_RADIUS = INTERSECTION_HALF - LANE_OFFSET; // 1.85
const RIGHT_ARC_LEN = (Math.PI / 2) * RIGHT_TURN_RADIUS; // ~2.906
const LEFT_TURN_RADIUS = INTERSECTION_HALF + LANE_OFFSET; // 4.95
const LEFT_ARC_LEN = (Math.PI / 2) * LEFT_TURN_RADIUS; // ~7.775
const STRAIGHT_LEN = INTERSECTION_HALF * 2; // 6.8

export const APPROACH_LABELS: Record<ApproachId, ApproachName> = {
  N: "North",
  S: "South",
  E: "East",
  W: "West",
};

export const APPROACH_IDS: ApproachId[] = ["N", "S", "E", "W"];

export const VEHICLE_SPECS: Record<VehicleCategory, VehicleDimensionsSpec> = {
  sedan: { length: 2.55, width: 1.14, maxSpeed: 4.6, accel: 3.1, decel: 5.8 },
  hatchback: { length: 2.25, width: 1.1, maxSpeed: 4.7, accel: 3.3, decel: 6.0 },
  suv: { length: 2.75, width: 1.24, maxSpeed: 4.4, accel: 2.9, decel: 5.4 },
  delivery_truck: { length: 3.4, width: 1.32, maxSpeed: 3.4, accel: 2.1, decel: 4.5 },
  cargo_truck: { length: 4.25, width: 1.4, maxSpeed: 2.9, accel: 1.7, decel: 4.0 },
  bus: { length: 4.65, width: 1.42, maxSpeed: 3.1, accel: 1.9, decel: 4.2 },
  motorcycle: { length: 1.4, width: 0.48, maxSpeed: 5.1, accel: 3.9, decel: 6.6 },
  scooter: { length: 1.28, width: 0.48, maxSpeed: 4.3, accel: 3.5, decel: 6.2 },
};

const APPROACH_ROTATIONS: Record<ApproachId, number> = {
  N: 0, // Enters at (-1.55, -20), travels +Z (Southbound)
  W: Math.PI / 2, // Enters at (-20, +1.55), travels +X (Eastbound)
  S: Math.PI, // Enters at (+1.55, +20), travels -Z (Northbound)
  E: -Math.PI / 2, // Enters at (+20, -1.55), travels -X (Westbound)
};

export function getRouteIntersectionLength(intent: TurnIntent): number {
  if (intent === "straight") return STRAIGHT_LEN;
  if (intent === "right") return RIGHT_ARC_LEN;
  return LEFT_ARC_LEN;
}

export function getRouteExitStartS(intent: TurnIntent): number {
  return ENTRY_LEN + getRouteIntersectionLength(intent);
}

export function getRouteTotalLength(intent: TurnIntent): number {
  return ENTRY_LEN + getRouteIntersectionLength(intent) + ENTRY_LEN;
}

/**
 * Maps each (approach, intent) movement to the exact conflict-zone quadrants
 * and outgoing exit lane so opposing or intersecting trajectories never collide.
 */
export const ROUTE_CONFLICT_ZONES: Record<ApproachId, Record<TurnIntent, ConflictZoneId[]>> = {
  N: { straight: ["NW", "SW"], right: ["NW"], left: ["NW", "SW", "SE"] },
  W: { straight: ["SW", "SE"], right: ["SW"], left: ["SW", "SE", "NE"] },
  S: { straight: ["SE", "NE"], right: ["SE"], left: ["SE", "NE", "NW"] },
  E: { straight: ["NE", "NW"], right: ["NE"], left: ["NE", "NW", "SW"] },
};

export const ROUTE_EXIT_LANE: Record<ApproachId, Record<TurnIntent, ExitLaneId>> = {
  N: { straight: "S_out", right: "W_out", left: "E_out" },
  W: { straight: "E_out", right: "S_out", left: "N_out" },
  S: { straight: "N_out", right: "E_out", left: "W_out" },
  E: { straight: "W_out", right: "N_out", left: "S_out" },
};

export function sampleRoutePose(
  approach: ApproachId,
  intent: TurnIntent,
  s: number
): { x: number; z: number; heading: number } {
  let lx = -LANE_OFFSET;
  let lz = -ROAD_HALF_EXTENT;
  let ldx = 0;
  let ldz = 1;

  if (s <= ENTRY_LEN) {
    lx = -LANE_OFFSET;
    lz = -ROAD_HALF_EXTENT + s;
    ldx = 0;
    ldz = 1;
  } else if (intent === "straight") {
    const u = s - ENTRY_LEN;
    lx = -LANE_OFFSET;
    lz = -INTERSECTION_HALF + u;
    ldx = 0;
    ldz = 1;
  } else if (intent === "right") {
    const u = s - ENTRY_LEN;
    if (u <= RIGHT_ARC_LEN) {
      const theta = u / RIGHT_TURN_RADIUS;
      lx = -INTERSECTION_HALF + RIGHT_TURN_RADIUS * Math.cos(theta);
      lz = -INTERSECTION_HALF + RIGHT_TURN_RADIUS * Math.sin(theta);
      ldx = -Math.sin(theta);
      ldz = Math.cos(theta);
    } else {
      const v = u - RIGHT_ARC_LEN;
      lx = -INTERSECTION_HALF - v;
      lz = -LANE_OFFSET;
      ldx = -1;
      ldz = 0;
    }
  } else {
    const u = s - ENTRY_LEN;
    if (u <= LEFT_ARC_LEN) {
      const theta = u / LEFT_TURN_RADIUS;
      lx = INTERSECTION_HALF - LEFT_TURN_RADIUS * Math.cos(theta);
      lz = -INTERSECTION_HALF + LEFT_TURN_RADIUS * Math.sin(theta);
      ldx = Math.sin(theta);
      ldz = Math.cos(theta);
    } else {
      const v = u - LEFT_ARC_LEN;
      lx = INTERSECTION_HALF + v;
      lz = LANE_OFFSET;
      ldx = 1;
      ldz = 0;
    }
  }

  const alpha = APPROACH_ROTATIONS[approach];
  const cosA = Math.cos(alpha);
  const sinA = Math.sin(alpha);

  const x = lx * cosA + lz * sinA;
  const z = -lx * sinA + lz * cosA;
  const dx = ldx * cosA + ldz * sinA;
  const dz = -ldx * sinA + ldz * cosA;

  return {
    x,
    z,
    heading: Math.atan2(dx, dz),
  };
}
