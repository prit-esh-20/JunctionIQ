import {
  AdaptiveSignalController,
  DEFAULT_TIMING_CONFIG,
  computeApproachDemandScore,
} from "@/simulation/adaptive-controller";
import { IntersectionManager } from "@/simulation/intersection-manager";
import {
  APPROACH_IDS,
  APPROACH_LABELS,
  ENTRY_LEN,
  STOP_LINE_S,
  VEHICLE_SPECS,
  getRouteTotalLength,
  sampleRoutePose,
} from "@/simulation/routes";
import { SIMULATION_SCENARIOS } from "@/simulation/scenarios";
import type {
  ApproachId,
  ApproachTelemetry,
  SimulationScenarioId,
  SimulationSnapshot,
  SimulationVehicle,
  TurnIntent,
  VehicleCategory,
} from "@/simulation/types";

const VEHICLE_MIX: VehicleCategory[] = [
  "sedan",
  "hatchback",
  "suv",
  "motorcycle",
  "delivery_truck",
  "sedan",
  "scooter",
  "bus",
  "suv",
  "cargo_truck",
  "hatchback",
  "sedan",
];

const INTENT_CYCLE: TurnIntent[] = ["straight", "straight", "right", "left", "straight"];

export class SimulationEngine {
  private scenarioId: SimulationScenarioId = "heavy_north";
  private paused = false;
  private speedMultiplier = 1;
  private elapsedSimSec = 0;
  private shiftTriggered = false;
  private nextVehicleId = 1;
  private servedTotal = 0;

  private vehicles: SimulationVehicle[] = [];
  private spawnTimers: Record<ApproachId, number> = { N: 0, S: 0, E: 0, W: 0 };
  private pedCounts: Record<ApproachId, number> = { N: 2, S: 2, E: 2, W: 2 };
  private pedTimers: Record<ApproachId, number> = { N: 0, S: 0, E: 0, W: 0 };
  private vehicleMixCursor = 0;
  private intentCursor = 0;

  private intersectionManager = new IntersectionManager();
  private controller = new AdaptiveSignalController(DEFAULT_TIMING_CONFIG);
  private approaches: Record<ApproachId, ApproachTelemetry>;

  private listeners = new Set<(snapshot: SimulationSnapshot) => void>();
  private notifyAccumulator = 0;

  constructor(initialScenario: SimulationScenarioId = "heavy_north") {
    this.approaches = this.buildInitialApproaches(initialScenario);
    this.loadScenario(initialScenario);
  }

  private buildInitialApproaches(scenarioId: SimulationScenarioId): Record<ApproachId, ApproachTelemetry> {
    const def = SIMULATION_SCENARIOS[scenarioId];
    const result = {} as Record<ApproachId, ApproachTelemetry>;
    for (const id of APPROACH_IDS) {
      result[id] = {
        id,
        name: APPROACH_LABELS[id],
        vehicleCount: def.initialQueueCounts[id],
        queuedCount: def.initialQueueCounts[id],
        queueLengthM: def.initialQueueCounts[id] * 4.6,
        densityPct: Math.min(95, def.initialQueueCounts[id] * 12),
        avgWaitSec: def.initialQueueCounts[id] * 1.4,
        maxWaitSec: def.initialQueueCounts[id] * 2.1,
        arrivalRatePerMin: def.arrivalRatesPerMin[id],
        pedestrianCount: def.pedestrianRates[id],
        exitBlocked: this.isApproachExitBlocked(id, def.blockedExits),
        demandScore: 40,
        signalColor: "red",
      };
    }
    return result;
  }

  private isApproachExitBlocked(
    approach: ApproachId,
    blocked: Partial<Record<"N_out" | "S_out" | "E_out" | "W_out", boolean>>
  ): boolean {
    if (approach === "N") return Boolean(blocked.S_out);
    if (approach === "S") return Boolean(blocked.N_out);
    if (approach === "E") return Boolean(blocked.W_out);
    return Boolean(blocked.E_out);
  }

  loadScenario(scenarioId: SimulationScenarioId): void {
    this.scenarioId = scenarioId;
    this.elapsedSimSec = 0;
    this.shiftTriggered = false;
    this.servedTotal = 0;
    this.vehicles = [];
    this.spawnTimers = { N: 0, S: 0, E: 0, W: 0 };
    this.pedTimers = { N: 0, S: 0, E: 0, W: 0 };

    const scenario = SIMULATION_SCENARIOS[scenarioId];
    this.intersectionManager.reset(scenario.blockedExits);

    for (const id of APPROACH_IDS) {
      this.pedCounts[id] = scenario.pedestrianRates[id];
      const count = scenario.initialQueueCounts[id];
      let cursorS = STOP_LINE_S - 0.5;

      for (let k = 0; k < count; k++) {
        const type = this.nextVehicleCategory();
        const spec = VEHICLE_SPECS[type];
        const halfLen = spec.length * 0.5;
        const vehicleS = cursorS - halfLen;
        if (vehicleS < 1.2) break;

        const intent = this.nextIntent();
        const pose = sampleRoutePose(id, intent, vehicleS);
        this.vehicles.push({
          id: this.nextVehicleId++,
          type,
          paintIndex: (this.nextVehicleId * 3 + k) % 7,
          approach: id,
          intent,
          s: vehicleS,
          speed: 0,
          braking: true,
          x: pose.x,
          z: pose.z,
          heading: pose.heading,
          waitTimeSec: (count - k) * (count >= 5 ? 2.4 : 1.1),
          reservedZones: [],
        });

        cursorS = vehicleS - halfLen - 0.55;
      }
    }

    this.recomputeApproachTelemetry(scenario.arrivalRatesPerMin);
    this.controller.reset(this.approaches);
    this.syncSignalColors();
    this.emitSnapshot();
  }

  restart(): void {
    this.loadScenario(this.scenarioId);
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    this.emitSnapshot();
  }

  togglePaused(): void {
    this.setPaused(!this.paused);
  }

  setSpeedMultiplier(speed: number): void {
    this.speedMultiplier = speed;
    this.emitSnapshot();
  }

  subscribe(listener: (snapshot: SimulationSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitSnapshot(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  private nextVehicleCategory(): VehicleCategory {
    const cat = VEHICLE_MIX[this.vehicleMixCursor % VEHICLE_MIX.length];
    this.vehicleMixCursor += 1;
    return cat;
  }

  private nextIntent(): TurnIntent {
    const intent = INTENT_CYCLE[this.intentCursor % INTENT_CYCLE.length];
    this.intentCursor += 1;
    return intent;
  }

  private getCurrentArrivalRates(): Record<ApproachId, number> {
    const scenario = SIMULATION_SCENARIOS[this.scenarioId];
    if (
      scenario.shiftAfterSec &&
      scenario.shiftedArrivalRatesPerMin &&
      this.elapsedSimSec >= scenario.shiftAfterSec
    ) {
      this.shiftTriggered = true;
      return scenario.shiftedArrivalRatesPerMin;
    }
    return scenario.arrivalRatesPerMin;
  }

  step(rawDt: number): void {
    if (this.paused) return;
    const dt = Math.min(rawDt, 0.05) * this.speedMultiplier;
    if (dt <= 0) return;

    this.elapsedSimSec += dt;
    const arrivalRates = this.getCurrentArrivalRates();

    // 1. Spawn incoming vehicles per arrival rate if spawn throat is clear
    this.spawnVehicles(dt, arrivalRates);

    // 2. Update pedestrian arrivals / clear during PEDESTRIAN_ALL
    this.updatePedestrians(dt);

    // 3. Evaluate telemetry & step adaptive signal controller
    this.recomputeApproachTelemetry(arrivalRates);
    this.controller.step(dt, this.approaches, this.intersectionManager.isIntersectionClear());
    this.syncSignalColors();

    // 4. Advance vehicles obeying signals, conflict zones, exit availability, and safe spacing
    this.stepVehicles(dt);

    // 5. Refresh telemetry after vehicle step & throttle React subscriber notifications (~12 Hz)
    this.recomputeApproachTelemetry(arrivalRates);
    this.syncSignalColors();

    this.notifyAccumulator += rawDt;
    if (this.notifyAccumulator >= 0.08) {
      this.notifyAccumulator = 0;
      this.emitSnapshot();
    }
  }

  private spawnVehicles(dt: number, rates: Record<ApproachId, number>): void {
    const scenario = SIMULATION_SCENARIOS[this.scenarioId];
    for (const id of APPROACH_IDS) {
      const ratePerSec = rates[id] / 60;
      if (ratePerSec <= 0) continue;

      this.spawnTimers[id] += dt * ratePerSec;
      if (this.spawnTimers[id] < 1) continue;

      // Cap approach queue so road length (-20 to -5) never overflows offscreen
      const approachingCount = this.vehicles.filter(
        (v) => v.approach === id && v.s < STOP_LINE_S + 0.5
      ).length;
      if (approachingCount >= 7) {
        this.spawnTimers[id] = 0.7;
        continue;
      }

      const nextType = this.nextVehicleCategory();
      const spec = VEHICLE_SPECS[nextType];
      const spawnS = 0.5 + spec.length * 0.5;
      const throatClear = this.vehicles.every((v) => {
        if (v.approach !== id) return true;
        const vHalf = VEHICLE_SPECS[v.type].length * 0.5;
        return v.s - vHalf > spawnS + spec.length * 0.5 + 1.1;
      });

      if (throatClear) {
        this.spawnTimers[id] = 0;
        let intent = this.nextIntent();
        // Avoid spawning impossible blocked-exit turns constantly if blocked_exit scenario wants clear straight demo
        if (scenario.blockedExits.S_out && id === "N" && Math.random() < 0.7) {
          intent = "straight";
        }
        const pose = sampleRoutePose(id, intent, spawnS);
        this.vehicles.push({
          id: this.nextVehicleId++,
          type: nextType,
          paintIndex: (this.nextVehicleId * 5) % 7,
          approach: id,
          intent,
          s: spawnS,
          speed: spec.maxSpeed * 0.85,
          braking: false,
          x: pose.x,
          z: pose.z,
          heading: pose.heading,
          waitTimeSec: 0,
          reservedZones: [],
        });
      }
    }
  }

  private updatePedestrians(dt: number): void {
    const scenario = SIMULATION_SCENARIOS[this.scenarioId];
    const ctrlSnap = this.controller.getSnapshot(this.approaches);

    for (const id of APPROACH_IDS) {
      if (ctrlSnap.pedestrianActive) {
        this.pedCounts[id] = Math.max(0, this.pedCounts[id] - dt * 1.4);
      } else {
        const ratePerSec = scenario.pedestrianRates[id] / 28;
        this.pedTimers[id] += dt * ratePerSec;
        if (this.pedTimers[id] >= 1 && this.pedCounts[id] < 6) {
          this.pedTimers[id] = 0;
          this.pedCounts[id] += 1;
        }
      }
    }
  }

  private stepVehicles(dt: number): void {
    const signals = this.controller.getSignals(this.approaches);
    const survivors: SimulationVehicle[] = [];

    for (let i = 0; i < this.vehicles.length; i++) {
      const v = this.vehicles[i];
      const spec = VEHICLE_SPECS[v.type];
      const halfLen = spec.length * 0.5;
      const frontS = v.s + halfLen;
      const signal = signals[v.approach];

      let targetSpeed = spec.maxSpeed;
      const distToStopLine = STOP_LINE_S - frontS;
      const hasNotEnteredBox = v.s + halfLen <= ENTRY_LEN - 0.1;

      // 1. Signal & Intersection Reservation Gate before crossing stop line
      if (hasNotEnteredBox && distToStopLine > -0.35 && distToStopLine < 7.8) {
        const signalAllows =
          signal === "green" || (signal === "amber" && distToStopLine <= 1.2);
        const reservationAllows =
          signalAllows &&
          (distToStopLine > 2.2 || this.intersectionManager.canReserveAndEnter(v, this.vehicles));

        if (!signalAllows || !reservationAllows) {
          if (distToStopLine <= 0.32) {
            targetSpeed = 0;
          } else {
            const slowFactor = Math.min(1, Math.max(0, (distToStopLine - 0.25) / 4.4));
            targetSpeed = Math.min(targetSpeed, spec.maxSpeed * slowFactor);
          }
        }
      }

      // 2. Exit lane blockage check for vehicles inside or approaching exit
      if (v.s >= ENTRY_LEN - 0.5 && !this.intersectionManager.hasExitSpace(v, this.vehicles)) {
        // Keep moving if already past intersection, else hold before entry
        if (v.s < ENTRY_LEN + 0.5) {
          targetSpeed = 0;
        }
      }

      // 3. Longitudinal & lateral car-following headway
      const fx = Math.sin(v.heading);
      const fz = Math.cos(v.heading);

      for (let j = 0; j < this.vehicles.length; j++) {
        if (i === j) continue;
        const other = this.vehicles[j];
        const dx = other.x - v.x;
        const dz = other.z - v.z;
        const forwardDist = dx * fx + dz * fz;
        if (forwardDist <= 0 || forwardDist > 9.5) continue;

        const lateralDist = Math.abs(-dx * fz + dz * fx);
        const otherSpec = VEHICLE_SPECS[other.type];
        const safeLateral = (spec.width + otherSpec.width) * 0.5 + 0.42;

        if (lateralDist < safeLateral) {
          const bumperGap = forwardDist - (halfLen + otherSpec.length * 0.5);
          if (bumperGap <= 0.92) {
            targetSpeed = 0;
          } else if (bumperGap < 5.0) {
            const factor = (bumperGap - 0.92) / (5.0 - 0.92);
            targetSpeed = Math.min(targetSpeed, Math.max(other.speed * 0.95, spec.maxSpeed * factor));
          }
        }
      }

      // 4. Smooth acceleration / braking
      const prevSpeed = v.speed;
      if (v.speed < targetSpeed) {
        v.speed = Math.min(targetSpeed, v.speed + spec.accel * dt);
        v.braking = false;
      } else if (v.speed > targetSpeed) {
        v.speed = Math.max(targetSpeed, v.speed - spec.decel * dt);
        v.braking = v.speed < prevSpeed - 0.02 || v.speed < 0.25;
      } else {
        v.braking = v.speed < 0.25;
      }

      // Track waiting time while queued on approach
      if (v.s < STOP_LINE_S + 0.4 && v.speed < 0.85) {
        v.waitTimeSec += dt;
      }

      v.s += v.speed * dt;
      const totalLen = getRouteTotalLength(v.intent);
      if (v.s >= totalLen) {
        this.intersectionManager.releaseVehicle(v);
        this.servedTotal += 1;
        continue;
      }

      const pose = sampleRoutePose(v.approach, v.intent, v.s);
      v.x = pose.x;
      v.z = pose.z;
      v.heading = pose.heading;
      this.intersectionManager.updateVehicleReservation(v);
      survivors.push(v);
    }

    this.vehicles = survivors;
  }

  private recomputeApproachTelemetry(arrivalRates: Record<ApproachId, number>): void {
    const blocked = this.intersectionManager.getBlockedExits();
    const signals = this.controller.getSignals(this.approaches);

    for (const id of APPROACH_IDS) {
      const incoming = this.vehicles.filter((v) => v.approach === id && v.s <= STOP_LINE_S + 0.6);
      const queued = incoming.filter((v) => v.speed < 1.1 || v.s > STOP_LINE_S - 11.0);
      const queueLengthM = Number(
        queued.reduce((sum, v) => sum + VEHICLE_SPECS[v.type].length * 1.45 + 1.1, 0).toFixed(1)
      );
      const avgWaitSec =
        incoming.length > 0
          ? Number(
              (incoming.reduce((sum, v) => sum + v.waitTimeSec, 0) / incoming.length).toFixed(1)
            )
          : 0;
      const maxWaitSec =
        incoming.length > 0
          ? Number(Math.max(...incoming.map((v) => v.waitTimeSec)).toFixed(1))
          : 0;
      const densityPct = Math.min(100, Math.round((incoming.length / 7) * 100));
      const pedCount = Math.round(this.pedCounts[id]);
      const exitBlocked = this.isApproachExitBlocked(id, blocked);

      const demandScore = computeApproachDemandScore({
        queuedCount: queued.length,
        queueLengthM,
        densityPct,
        avgWaitSec,
        arrivalRatePerMin: arrivalRates[id],
        pedestrianCount: pedCount,
        exitBlocked,
      });

      this.approaches[id] = {
        id,
        name: APPROACH_LABELS[id],
        vehicleCount: incoming.length,
        queuedCount: queued.length,
        queueLengthM,
        densityPct,
        avgWaitSec,
        maxWaitSec,
        arrivalRatePerMin: arrivalRates[id],
        pedestrianCount: pedCount,
        exitBlocked,
        demandScore,
        signalColor: signals[id] ?? "red",
      };
    }
  }

  private syncSignalColors(): void {
    const signals = this.controller.getSignals(this.approaches);
    for (const id of APPROACH_IDS) {
      this.approaches[id].signalColor = signals[id];
    }
  }

  getMutableVehicles(): SimulationVehicle[] {
    return this.vehicles;
  }

  getMutableControllerSnapshot() {
    return this.controller.getSnapshot(this.approaches);
  }

  getMutableBlockedExits() {
    return this.intersectionManager.getBlockedExits();
  }

  getSnapshot(): SimulationSnapshot {
    const scenario = SIMULATION_SCENARIOS[this.scenarioId];
    return {
      scenarioId: this.scenarioId,
      scenarioLabel: scenario.label,
      scenarioDescription: scenario.shortDesc,
      elapsedSimSec: Number(this.elapsedSimSec.toFixed(1)),
      paused: this.paused,
      speedMultiplier: this.speedMultiplier,
      vehicles: this.vehicles.map((v) => ({ ...v, reservedZones: [...v.reservedZones] })),
      approaches: {
        N: { ...this.approaches.N },
        S: { ...this.approaches.S },
        E: { ...this.approaches.E },
        W: { ...this.approaches.W },
      },
      controller: this.controller.getSnapshot(this.approaches),
      occupiedZones: this.intersectionManager.getOccupiedZonesSnapshot(),
      blockedExits: this.intersectionManager.getBlockedExits(),
      servedTotal: this.servedTotal,
      shiftTriggered: this.shiftTriggered,
    };
  }
}
