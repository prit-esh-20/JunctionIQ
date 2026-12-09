"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntersectionManager = void 0;
const routes_1 = require("@/simulation/routes");
class IntersectionManager {
    constructor() {
        this.zoneReservations = {
            NW: new Map(),
            NE: new Map(),
            SW: new Map(),
            SE: new Map(),
        };
        this.blockedExits = {
            N_out: false,
            S_out: false,
            E_out: false,
            W_out: false,
        };
    }
    reset(blockedExits) {
        Object.keys(this.zoneReservations).forEach((z) => {
            this.zoneReservations[z].clear();
        });
        this.blockedExits = {
            N_out: Boolean(blockedExits?.N_out),
            S_out: Boolean(blockedExits?.S_out),
            E_out: Boolean(blockedExits?.E_out),
            W_out: Boolean(blockedExits?.W_out),
        };
    }
    setBlockedExits(blockedExits) {
        this.blockedExits = {
            N_out: Boolean(blockedExits.N_out),
            S_out: Boolean(blockedExits.S_out),
            E_out: Boolean(blockedExits.E_out),
            W_out: Boolean(blockedExits.W_out),
        };
    }
    getBlockedExits() {
        return { ...this.blockedExits };
    }
    isExitBlocked(exitLane) {
        return this.blockedExits[exitLane];
    }
    hasExitSpace(vehicle, fleet) {
        const exitLane = routes_1.ROUTE_EXIT_LANE[vehicle.approach][vehicle.intent];
        if (this.blockedExits[exitLane]) {
            return false;
        }
        const spec = routes_1.VEHICLE_SPECS[vehicle.type];
        const neededExitDepth = spec.length + 1.8;
        for (const other of fleet) {
            if (other.id === vehicle.id)
                continue;
            const otherExit = routes_1.ROUTE_EXIT_LANE[other.approach][other.intent];
            if (otherExit !== exitLane)
                continue;
            const exitStartS = (0, routes_1.getRouteExitStartS)(other.intent);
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
    canReserveAndEnter(vehicle, fleet) {
        if (!this.hasExitSpace(vehicle, fleet)) {
            return false;
        }
        const requiredZones = routes_1.ROUTE_CONFLICT_ZONES[vehicle.approach][vehicle.intent];
        for (const zone of requiredZones) {
            const holders = this.zoneReservations[zone];
            for (const holder of holders.values()) {
                if (holder.vehicleId === vehicle.id)
                    continue;
                // Same approach & same movement may follow in platoon using headway control
                if (holder.approach === vehicle.approach && holder.intent === vehicle.intent) {
                    continue;
                }
                return false;
            }
        }
        return true;
    }
    updateVehicleReservation(vehicle) {
        const spec = routes_1.VEHICLE_SPECS[vehicle.type];
        const halfLen = spec.length * 0.5;
        const exitStartS = (0, routes_1.getRouteExitStartS)(vehicle.intent);
        const insideBox = vehicle.s + halfLen >= routes_1.STOP_LINE_S + 0.25 && vehicle.s - halfLen <= exitStartS + 0.25;
        if (insideBox && vehicle.s >= routes_1.ENTRY_LEN - 1.2) {
            const zones = routes_1.ROUTE_CONFLICT_ZONES[vehicle.approach][vehicle.intent];
            vehicle.reservedZones = zones;
            for (const z of zones) {
                this.zoneReservations[z].set(vehicle.id, {
                    vehicleId: vehicle.id,
                    approach: vehicle.approach,
                    intent: vehicle.intent,
                });
            }
        }
        else if (vehicle.s - halfLen > exitStartS + 0.25 || vehicle.s < routes_1.STOP_LINE_S) {
            this.releaseVehicle(vehicle);
        }
    }
    releaseVehicle(vehicle) {
        Object.keys(this.zoneReservations).forEach((z) => {
            this.zoneReservations[z].delete(vehicle.id);
        });
        vehicle.reservedZones = [];
    }
    isIntersectionClear() {
        return Object.keys(this.zoneReservations).every((z) => this.zoneReservations[z].size === 0);
    }
    getOccupiedZonesSnapshot() {
        return {
            NW: Array.from(this.zoneReservations.NW.keys()),
            NE: Array.from(this.zoneReservations.NE.keys()),
            SW: Array.from(this.zoneReservations.SW.keys()),
            SE: Array.from(this.zoneReservations.SE.keys()),
        };
    }
}
exports.IntersectionManager = IntersectionManager;
