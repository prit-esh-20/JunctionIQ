export type ApproachId = "N" | "S" | "E" | "W";
export type ApproachName = "North" | "South" | "East" | "West";
export type ExitLaneId = "N_out" | "S_out" | "E_out" | "W_out";
export type TurnIntent = "straight" | "right" | "left";
export type ConflictZoneId = "NW" | "NE" | "SW" | "SE";
export type SignalLightColor = "green" | "amber" | "red";

export type VehicleCategory =
  | "sedan"
  | "hatchback"
  | "suv"
  | "delivery_truck"
  | "cargo_truck"
  | "bus"
  | "motorcycle"
  | "scooter";

export type SimulationScenarioId =
  | "balanced"
  | "heavy_north"
  | "heavy_south"
  | "heavy_east"
  | "heavy_west"
  | "all_high"
  | "dynamic_shift"
  | "blocked_exit";

export type SignalPhaseType = "NS_GREEN" | "EW_GREEN" | "PEDESTRIAN_ALL";
export type SignalTransitionStage = "GREEN" | "AMBER" | "ALL_RED_CLEARANCE";

export interface VehicleDimensionsSpec {
  length: number;
  width: number;
  maxSpeed: number;
  accel: number;
  decel: number;
}

export interface SimulationVehicle {
  id: number;
  type: VehicleCategory;
  paintIndex: number;
  approach: ApproachId;
  intent: TurnIntent;
  s: number;
  speed: number;
  braking: boolean;
  x: number;
  z: number;
  heading: number;
  waitTimeSec: number;
  reservedZones: ConflictZoneId[];
}

export interface ApproachTelemetry {
  id: ApproachId;
  name: ApproachName;
  vehicleCount: number;
  queuedCount: number;
  queueLengthM: number;
  densityPct: number;
  avgWaitSec: number;
  maxWaitSec: number;
  arrivalRatePerMin: number;
  pedestrianCount: number;
  exitBlocked: boolean;
  demandScore: number;
  signalColor: SignalLightColor;
}

export interface AdaptiveTimingConfig {
  minGreenSec: number;
  maxGreenSec: number;
  amberSec: number;
  allRedSec: number;
  maxPermissibleWaitSec: number;
  weights: {
    queue: number;
    density: number;
    wait: number;
    arrival: number;
    pedestrian: number;
  };
}

export interface SignalControllerSnapshot {
  currentPhase: SignalPhaseType;
  stage: SignalTransitionStage;
  allocatedGreenSec: number;
  elapsedInStageSec: number;
  remainingInStageSec: number;
  nextPhase: SignalPhaseType;
  drivingApproach: ApproachName | "Pedestrians";
  decisionReason: string;
  pedestrianActive: boolean;
  signals: Record<ApproachId, SignalLightColor>;
  axisDemand: {
    ns: number;
    ew: number;
    pedestrian: number;
  };
}

export interface ScenarioDefinition {
  id: SimulationScenarioId;
  label: string;
  shortDesc: string;
  arrivalRatesPerMin: Record<ApproachId, number>;
  initialQueueCounts: Record<ApproachId, number>;
  pedestrianRates: Record<ApproachId, number>;
  blockedExits: Partial<Record<ExitLaneId, boolean>>;
  shiftAfterSec?: number;
  shiftedArrivalRatesPerMin?: Record<ApproachId, number>;
}

export interface SimulationSnapshot {
  scenarioId: SimulationScenarioId;
  scenarioLabel: string;
  scenarioDescription: string;
  elapsedSimSec: number;
  paused: boolean;
  speedMultiplier: number;
  vehicles: SimulationVehicle[];
  approaches: Record<ApproachId, ApproachTelemetry>;
  controller: SignalControllerSnapshot;
  occupiedZones: Record<ConflictZoneId, number[]>;
  blockedExits: Record<ExitLaneId, boolean>;
  servedTotal: number;
  shiftTriggered: boolean;
}
