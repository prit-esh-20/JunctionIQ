"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdaptiveSignalController = exports.DEFAULT_TIMING_CONFIG = void 0;
exports.computeApproachDemandScore = computeApproachDemandScore;
const routes_1 = require("@/simulation/routes");
exports.DEFAULT_TIMING_CONFIG = {
    minGreenSec: 7,
    maxGreenSec: 22,
    amberSec: 2.4,
    allRedSec: 1.2,
    maxPermissibleWaitSec: 26,
    weights: {
        queue: 0.38,
        density: 0.24,
        wait: 0.24,
        arrival: 0.14,
        pedestrian: 0.14,
    },
};
function computeApproachDemandScore(params, config = exports.DEFAULT_TIMING_CONFIG) {
    const normQueue = Math.min(1, params.queueLengthM / 42);
    const normDensity = Math.min(1, params.densityPct / 100);
    const normWait = Math.min(1, params.avgWaitSec / config.maxPermissibleWaitSec);
    const normArrival = Math.min(1, params.arrivalRatePerMin / 32);
    const normPed = Math.min(1, params.pedestrianCount / 10);
    let raw = 100 *
        (config.weights.queue * normQueue +
            config.weights.density * normDensity +
            config.weights.wait * normWait +
            config.weights.arrival * normArrival +
            config.weights.pedestrian * normPed * 0.45);
    if (params.queuedCount === 0 && params.pedestrianCount === 0) {
        raw *= 0.25;
    }
    // Strongly discount an approach whose exit is blocked so unblocked legs get served first
    if (params.exitBlocked) {
        raw *= 0.28;
    }
    return Math.round(Math.max(0, Math.min(100, raw)));
}
class AdaptiveSignalController {
    constructor(config = exports.DEFAULT_TIMING_CONFIG) {
        this.currentPhase = "NS_GREEN";
        this.stage = "GREEN";
        this.allocatedGreenSec = 12;
        this.elapsedInStageSec = 0;
        this.nextPhase = "EW_GREEN";
        this.drivingApproach = "North";
        this.decisionReason = "Initializing adaptive demand evaluation.";
        this.cyclesSincePedestrian = 0;
        this.config = config;
    }
    reset(initialApproaches) {
        this.stage = "GREEN";
        this.elapsedInStageSec = 0;
        this.cyclesSincePedestrian = 0;
        const initial = this.pickNextGreenPhase(initialApproaches, null);
        this.currentPhase = initial.phase;
        this.allocatedGreenSec = initial.greenSec;
        this.drivingApproach = initial.drivingApproach;
        this.decisionReason = initial.reason;
        this.nextPhase = initial.phase === "NS_GREEN" ? "EW_GREEN" : "NS_GREEN";
    }
    calculateAxisDemand(a, b) {
        const leader = a.demandScore >= b.demandScore ? a : b;
        const follower = a.demandScore >= b.demandScore ? b : a;
        const score = Math.round(leader.demandScore * 0.72 + follower.demandScore * 0.28);
        return {
            score,
            leader,
            maxWait: Math.max(a.maxWaitSec, b.maxWaitSec),
            totalQueued: a.queuedCount + b.queuedCount,
        };
    }
    computeAllocatedGreen(axisScore) {
        const span = this.config.maxGreenSec - this.config.minGreenSec;
        const allocated = Math.round(this.config.minGreenSec + (axisScore / 100) * span);
        return Math.max(this.config.minGreenSec, Math.min(this.config.maxGreenSec, allocated));
    }
    pickNextGreenPhase(approaches, lastPhase) {
        const ns = this.calculateAxisDemand(approaches.N, approaches.S);
        const ew = this.calculateAxisDemand(approaches.E, approaches.W);
        const totalPeds = approaches.N.pedestrianCount +
            approaches.S.pedestrianCount +
            approaches.E.pedestrianCount +
            approaches.W.pedestrianCount;
        // Protected all-way pedestrian interval when pedestrian queue builds up
        if (lastPhase !== "PEDESTRIAN_ALL" && totalPeds >= 9 && this.cyclesSincePedestrian >= 2) {
            this.cyclesSincePedestrian = 0;
            return {
                phase: "PEDESTRIAN_ALL",
                greenSec: 7,
                drivingApproach: "Pedestrians",
                reason: `Pedestrian demand reached ${totalPeds} waiting; activating protected all-way crossing.`,
            };
        }
        // Starvation prevention: check if either waiting axis exceeded maxPermissibleWaitSec
        if (lastPhase === "NS_GREEN" && ew.maxWait >= this.config.maxPermissibleWaitSec && ew.totalQueued > 0) {
            const greenSec = this.computeAllocatedGreen(ew.score);
            return {
                phase: "EW_GREEN",
                greenSec,
                drivingApproach: ew.leader.name,
                reason: `${ew.leader.name} selected: waiting time (${Math.round(ew.maxWait)}s) exceeded fairness threshold.`,
            };
        }
        if (lastPhase === "EW_GREEN" && ns.maxWait >= this.config.maxPermissibleWaitSec && ns.totalQueued > 0) {
            const greenSec = this.computeAllocatedGreen(ns.score);
            return {
                phase: "NS_GREEN",
                greenSec,
                drivingApproach: ns.leader.name,
                reason: `${ns.leader.name} selected: waiting time (${Math.round(ns.maxWait)}s) exceeded fairness threshold.`,
            };
        }
        // Standard alternating fairness with demand-proportional duration
        let chosen;
        if (lastPhase === "NS_GREEN") {
            chosen = ew.totalQueued > 0 || ns.totalQueued === 0 ? "EW_GREEN" : "NS_GREEN";
        }
        else if (lastPhase === "EW_GREEN") {
            chosen = ns.totalQueued > 0 || ew.totalQueued === 0 ? "NS_GREEN" : "EW_GREEN";
        }
        else {
            chosen = ns.score >= ew.score ? "NS_GREEN" : "EW_GREEN";
        }
        const picked = chosen === "NS_GREEN" ? ns : ew;
        const other = chosen === "NS_GREEN" ? ew : ns;
        const greenSec = this.computeAllocatedGreen(picked.score);
        let reason = `${picked.leader.name} selected: highest queue & density demand (score ${picked.score}).`;
        if (picked.leader.exitBlocked && chosen === "NS_GREEN") {
            reason = `Exit lane obstructed on ${picked.leader.name}; holding unserved vehicles safely behind stop line.`;
        }
        else if (Math.abs(ns.score - ew.score) <= 10) {
            reason = `Balanced demand across approaches; allocating ${greenSec}s to ${picked.leader.name} corridor.`;
        }
        else if (picked.score < other.score && lastPhase) {
            reason = `${picked.leader.name} queued ${Math.round(picked.maxWait)}s; rotating service for corridor fairness.`;
        }
        else {
            reason = `${picked.leader.name} selected: highest demand score (${picked.score}/100, ${picked.leader.queuedCount} queued) -> ${greenSec}s green.`;
        }
        this.cyclesSincePedestrian += 1;
        return {
            phase: chosen,
            greenSec,
            drivingApproach: picked.leader.name,
            reason,
        };
    }
    step(dt, approaches, intersectionClear) {
        this.elapsedInStageSec += dt;
        const ns = this.calculateAxisDemand(approaches.N, approaches.S);
        const ew = this.calculateAxisDemand(approaches.E, approaches.W);
        if (this.stage === "GREEN") {
            const activeAxis = this.currentPhase === "NS_GREEN" ? ns : ew;
            const waitingAxis = this.currentPhase === "NS_GREEN" ? ew : ns;
            // Dynamic demand re-evaluation while green is active
            if (this.currentPhase !== "PEDESTRIAN_ALL") {
                // Early gap-out when active axis has emptied after minGreenSec and waiting traffic exists
                const activeCleared = activeAxis.totalQueued === 0 &&
                    (this.currentPhase === "NS_GREEN"
                        ? approaches.N.vehicleCount + approaches.S.vehicleCount === 0
                        : approaches.E.vehicleCount + approaches.W.vehicleCount === 0);
                const activeExitsAllBlocked = this.currentPhase === "NS_GREEN"
                    ? approaches.N.exitBlocked && approaches.S.exitBlocked
                    : approaches.E.exitBlocked && approaches.W.exitBlocked;
                if (this.elapsedInStageSec >= this.config.minGreenSec &&
                    ((activeCleared && waitingAxis.totalQueued > 0) ||
                        (activeExitsAllBlocked && waitingAxis.totalQueued > 0))) {
                    this.decisionReason = activeExitsAllBlocked
                        ? `Blocked exit prevents movement; transitioning early to ${waitingAxis.leader.name} corridor.`
                        : `${routes_1.APPROACH_LABELS[activeAxis.leader.id]} cleared early; shifting green to waiting ${waitingAxis.leader.name} traffic.`;
                    this.beginAmber(approaches);
                    return;
                }
                // Dynamic extension or reduction within [minGreenSec, maxGreenSec] as new traffic arrives
                const dynamicTarget = this.computeAllocatedGreen(activeAxis.score);
                if (dynamicTarget > this.allocatedGreenSec && this.elapsedInStageSec < this.config.maxGreenSec - 1) {
                    this.allocatedGreenSec = Math.min(this.config.maxGreenSec, dynamicTarget);
                    this.decisionReason = `${activeAxis.leader.name} green extended to ${this.allocatedGreenSec}s due to rising demand (score ${activeAxis.score}).`;
                }
            }
            // Compute preview of next phase for UI clarity
            const nextPreview = this.previewNextPhase(approaches);
            this.nextPhase = nextPreview;
            if (this.elapsedInStageSec >= this.allocatedGreenSec) {
                if (this.currentPhase === "PEDESTRIAN_ALL") {
                    this.stage = "ALL_RED_CLEARANCE";
                    this.elapsedInStageSec = 0;
                    this.decisionReason = "Pedestrian clearance buffer active before releasing vehicles.";
                }
                else {
                    this.beginAmber(approaches);
                }
            }
            return;
        }
        if (this.stage === "AMBER") {
            if (this.elapsedInStageSec >= this.config.amberSec) {
                this.stage = "ALL_RED_CLEARANCE";
                this.elapsedInStageSec = 0;
                this.decisionReason = "All-red clearance interval ensuring intersection box empties safely.";
            }
            return;
        }
        // ALL_RED_CLEARANCE: require both minimum clearance time AND physical empty conflict zones
        if (this.elapsedInStageSec >= this.config.allRedSec && intersectionClear) {
            const chosen = this.pickNextGreenPhase(approaches, this.currentPhase);
            this.currentPhase = chosen.phase;
            this.stage = "GREEN";
            this.allocatedGreenSec = chosen.greenSec;
            this.elapsedInStageSec = 0;
            this.drivingApproach = chosen.drivingApproach;
            this.decisionReason = chosen.reason;
            this.nextPhase = this.previewNextPhase(approaches);
        }
    }
    beginAmber(approaches) {
        this.stage = "AMBER";
        this.elapsedInStageSec = 0;
        this.nextPhase = this.previewNextPhase(approaches);
        this.decisionReason = `Ending ${this.currentPhase === "NS_GREEN" ? "North–South" : "East–West"} phase via mandatory ${this.config.amberSec}s amber warning.`;
    }
    previewNextPhase(approaches) {
        const totalPeds = approaches.N.pedestrianCount +
            approaches.S.pedestrianCount +
            approaches.E.pedestrianCount +
            approaches.W.pedestrianCount;
        if (this.currentPhase !== "PEDESTRIAN_ALL" && totalPeds >= 9 && this.cyclesSincePedestrian >= 2) {
            return "PEDESTRIAN_ALL";
        }
        return this.currentPhase === "NS_GREEN" ? "EW_GREEN" : "NS_GREEN";
    }
    getSignals(approaches) {
        if (this.stage === "ALL_RED_CLEARANCE" || this.currentPhase === "PEDESTRIAN_ALL") {
            return { N: "red", S: "red", E: "red", W: "red" };
        }
        const activeColor = this.stage === "AMBER" ? "amber" : "green";
        if (this.currentPhase === "NS_GREEN") {
            return {
                N: approaches.N.exitBlocked && this.stage === "GREEN" ? "red" : activeColor,
                S: approaches.S.exitBlocked && this.stage === "GREEN" ? "red" : activeColor,
                E: "red",
                W: "red",
            };
        }
        return {
            N: "red",
            S: "red",
            E: approaches.E.exitBlocked && this.stage === "GREEN" ? "red" : activeColor,
            W: approaches.W.exitBlocked && this.stage === "GREEN" ? "red" : activeColor,
        };
    }
    getSnapshot(approaches) {
        const ns = this.calculateAxisDemand(approaches.N, approaches.S);
        const ew = this.calculateAxisDemand(approaches.E, approaches.W);
        const totalPeds = approaches.N.pedestrianCount +
            approaches.S.pedestrianCount +
            approaches.E.pedestrianCount +
            approaches.W.pedestrianCount;
        const stageDuration = this.stage === "GREEN"
            ? this.allocatedGreenSec
            : this.stage === "AMBER"
                ? this.config.amberSec
                : this.config.allRedSec;
        return {
            currentPhase: this.currentPhase,
            stage: this.stage,
            allocatedGreenSec: this.allocatedGreenSec,
            elapsedInStageSec: Number(this.elapsedInStageSec.toFixed(1)),
            remainingInStageSec: Number(Math.max(0, stageDuration - this.elapsedInStageSec).toFixed(1)),
            nextPhase: this.nextPhase,
            drivingApproach: this.drivingApproach,
            decisionReason: this.decisionReason,
            pedestrianActive: this.currentPhase === "PEDESTRIAN_ALL" && this.stage === "GREEN",
            signals: this.getSignals(approaches),
            axisDemand: {
                ns: ns.score,
                ew: ew.score,
                pedestrian: Math.min(100, totalPeds * 10),
            },
        };
    }
}
exports.AdaptiveSignalController = AdaptiveSignalController;
