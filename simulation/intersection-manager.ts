import {
  ENTRY_LEN,
  ROUTE_CONFLICT_ZONES,
  ROUTE_EXIT_LANE,
  STOP_LINE_S,
  VEHICLE_SPECS,
  getRouteExitStartS,
} from "@/simulation/routes";
import type {
  ApproachId,
  ConflictZoneId,
  ExitLaneId,
  SimulationVehicle,
  TurnIntent,
} from "@/simulation/types";

interface ZoneReservation {
  vehicleId: number;
  approach: ApproachId;
  intent: TurnIntent;
}

export class IntersectionManager {
  private zoneReservations: Record<ConflictZoneId, Map<number, ZoneReservation>> = {
    NW: new Map(),
    NE: new Map(),
    SW: new Map(),
    SE: new Map(),
  };

  private blockedExits: Record<ExitLaneId, boolean> = {
    N_out: false,
    S_out: false,
    E_out: false,
    W_out: false,
  };

  reset(blockedExits?: Partial<Record<ExitLaneId, boolean>>): void {
    (Object.keys(this.zoneReservations) as ConflictZoneId[]).forEach((z) => {
      this.zoneReservations[z].clear();
    });
    this.blockedExits = {
      N_out: Boolean(blockedExits?.N_out),
      S_out: Boolean(blockedExits?.S_out),
      E_out: Boolean(blockedExits?.E_out),
      W_out: Boolean(blockedExits?.W_out),
    };
  }

  setBlockedExits(blockedExits: Partial<Record<ExitLaneId, boolean>>): void {
    this.blockedExits = {
      N_out: Boolean(blockedExits.N_out),
      S_out: Boolean(blockedExits.S_out),
      E_out: Boolean(blockedExits.E_out),
      W_out: Boolean(blockedExits.W_out),
    };
  }

  getBlockedExits(): Record<ExitLaneId, boolean> {
    return { ...this.blockedExits };
  }

  isExitBlocked(exitLane: ExitLaneId): boolean {
    return this.blockedExits[exitLane];
  }

  hasExitSpace(vehicle: SimulationVehicle, fleet: SimulationVehicle[]): boolean {
    const exitLane = ROUTE_EXIT_LANE[vehicle.approach][vehicle.intent];
    if (this.blockedExits[exitLane]) {
      return false;
    }

    const spec = VEHICLE_SPECS[vehicle.type];
    const neededExitDepth = spec.length + 1.8;

    for (const other of fleet) {
      if (other.id === vehicle.id) continue;
      const otherExit = ROUTE_EXIT_LANE[other.approach][other.intent];
      if (otherExit !== exitLane) continue;

      const exitStartS = getRouteExitStartS(other.intent);
      const otherDistIntoExit = other.s - exitStartS;
      if (otherDistIntoExit >= -0.6 && otherDistIntoExit < neededExitDepth) {
        // Exit throat is still occupied; avoid stranding inside the intersection
        if (other.speed < 1.8 || otherDistIntoExit < spec.length + 0.9) {
          return false;
        }
      }
    }

    return true;
  }

  canReserveAndEnter(vehicle: SimulationVehicle, fleet: SimulationVehicle[]): boolean {
    if (!this.hasExitSpace(vehicle, fleet)) {
      return false;
    }

    const requiredZones = ROUTE_CONFLICT_ZONES[vehicle.approach][vehicle.intent];
    for (const zone of requiredZones) {
      const holders = this.zoneReservations[zone];
      for (const holder of holders.values()) {
        if (holder.vehicleId === vehicle.id) continue;
        // Same approach & same movement may follow in platoon using headway control
        if (holder.approach === vehicle.approach && holder.intent === vehicle.intent) {
          continue;
        }
        return false;
      }
    }

    return true;
  }

  updateVehicleReservation(vehicle: SimulationVehicle): void {
    const spec = VEHICLE_SPECS[vehicle.type];
    const halfLen = spec.length * 0.5;
    const exitStartS = getRouteExitStartS(vehicle.intent);

    const insideBox =
      vehicle.s + halfLen >= STOP_LINE_S + 0.25 && vehicle.s - halfLen <= exitStartS + 0.25;

    if (insideBox && vehicle.s >= ENTRY_LEN - 1.2) {
      const zones = ROUTE_CONFLICT_ZONES[vehicle.approach][vehicle.intent];
      vehicle.reservedZones = zones;
      for (const z of zones) {
        this.zoneReservations[z].set(vehicle.id, {
          vehicleId: vehicle.id,
          approach: vehicle.approach,
          intent: vehicle.intent,
        });
      }
    } else if (vehicle.s - halfLen > exitStartS + 0.25 || vehicle.s < STOP_LINE_S) {
      this.releaseVehicle(vehicle);
    }
  }

  releaseVehicle(vehicle: SimulationVehicle): void {
    (Object.keys(this.zoneReservations) as ConflictZoneId[]).forEach((z) => {
      this.zoneReservations[z].delete(vehicle.id);
    });
    vehicle.reservedZones = [];
  }

  isIntersectionClear(): boolean {
    return (Object.keys(this.zoneReservations) as ConflictZoneId[]).every(
      (z) => this.zoneReservations[z].size === 0
    );
  }

  getOccupiedZonesSnapshot(): Record<ConflictZoneId, number[]> {
    return {
      NW: Array.from(this.zoneReservations.NW.keys()),
      NE: Array.from(this.zoneReservations.NE.keys()),
      SW: Array.from(this.zoneReservations.SW.keys()),
      SE: Array.from(this.zoneReservations.SE.keys()),
    };
  }
}
