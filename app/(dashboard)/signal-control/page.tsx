"use client";

import React, { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Lock, ShieldAlert, ShieldCheck, Timer, TrafficCone } from "lucide-react";
import { Junction2DMap } from "@/components/maps/junction-2d-map";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/demo-notice-banner";
import { useToast } from "@/hooks/use-toast";
import { formatPhaseLabel, getPhaseSafetySummary, validateNonConflictingPhase } from "@/lib/utils";
import { signalService } from "@/services/signal-service";
import type { SignalPhaseId } from "@/types";

const ALLOWED_PHASES: {
  id: Exclude<SignalPhaseId, "AMBER_CLEARANCE">;
  label: string;
  desc: string;
  isEmergency?: boolean;
}[] = [
  { id: "NS_THROUGH", label: "North–South Green", desc: "Releases North & South through lanes; East/West held red." },
  { id: "EW_THROUGH", label: "East–West Green", desc: "Releases East & West through lanes; North/South held red." },
  { id: "PEDESTRIAN_ALL", label: "All-Way Pedestrian", desc: "Locks all vehicle approaches red for safe crosswalk clearance." },
  { id: "EMERGENCY_NORTH", label: "Manual Emergency (North)", desc: "Operator-triggered priority corridor for North approach.", isEmergency: true },
  { id: "EMERGENCY_EAST", label: "Manual Emergency (East)", desc: "Operator-triggered priority corridor for East approach.", isEmergency: true },
];

export default function SignalControlPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const signalQuery = useQuery({
    queryKey: ["signal-state"],
    queryFn: () => signalService.getState("demo-j1"),
  });

  const signalState = signalQuery.data?.data;
  const controllerConnected = signalState?.controller_connected ?? false;

  const [simulationTestMode, setSimulationTestMode] = useState(false);
  const [selectedPhase, setSelectedPhase] = useState<Exclude<SignalPhaseId, "AMBER_CLEARANCE">>("NS_THROUGH");
  const [reason, setReason] = useState("Manual operator verification in simulation");
  const [countdown, setCountdown] = useState(18);
  const [submitting, setSubmitting] = useState(false);

  // Interactive conflict-check test state
  const [testNs, setTestNs] = useState(true);
  const [testEw, setTestEw] = useState(false);
  const [testPed, setTestPed] = useState(false);
  const conflictCheck = validateNonConflictingPhase(testNs, testEw, testPed);

  useEffect(() => {
    if (signalState?.junction.active_phase) {
      const phase = signalState.junction.active_phase;
      if (phase !== "AMBER_CLEARANCE") {
        setSelectedPhase(phase as Exclude<SignalPhaseId, "AMBER_CLEARANCE">);
      }
    }
    if (signalState?.remaining_green_sec) {
      setCountdown(signalState.remaining_green_sec);
    }
  }, [signalState]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 22 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const canExecute = controllerConnected || simulationTestMode;

  const handleApplyPhase = async () => {
    if (!canExecute) return;
    if (reason.trim().length < 3) {
      pushToast({
        variant: "warning",
        title: "Reason required",
        description: "Enter a brief audit reason before applying a phase transition.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await signalService.sendControlCommand({
        junction_id: "demo-j1",
        requested_phase: selectedPhase,
        reason: reason.trim(),
        simulation_only: true,
      });
      pushToast({
        variant: "success",
        title: `Phase updated to ${formatPhaseLabel(res.active_phase)}`,
        description: res.message,
      });
      queryClient.invalidateQueries({ queryKey: ["signal-state"] });
      queryClient.invalidateQueries({ queryKey: ["traffic-overview"] });
    } catch {
      pushToast({
        variant: "danger",
        title: "Command blocked",
        description: "Physical controller is not connected and live hardware actuation is disabled.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const approaches = signalState?.junction.approaches ?? [];
  const activePhase = signalState?.junction.active_phase ?? selectedPhase;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold tracking-tight text-[#25283A]">
          Signal Control &amp; Safety Validation
        </h1>
        <p className="mt-1 text-sm text-[#686B7D]">
          Inspect active phase timing, interlock bounds, and safety-validated manual emergency priority.
        </p>
      </div>

      <DemoNoticeBanner
        source={signalQuery.data?.source ?? "demo"}
        controllerConnected={controllerConnected}
        label="Hardware Guard: Physical ESP32/MQTT signal controller is not connected. Live field execution is disabled unless you explicitly enable Software Simulation Test Mode below."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Current State & Countdown */}
        <div className="space-y-6 lg:col-span-6">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Active Signal State</CardTitle>
                  <CardDescription>{signalState?.junction.name || "Demo Junction 01"}</CardDescription>
                </div>
                <Badge variant="blue">{formatPhaseLabel(activePhase)}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#DADBE8] bg-[#F4F4FA] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#686B7D]">
                    <Timer className="h-4 w-4 text-[#719DD6]" />
                    Remaining Green
                  </p>
                  <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#25283A]">
                    {countdown}s
                  </p>
                </div>
                <div className="rounded-2xl border border-[#DADBE8] bg-[#F4F4FA] p-4">
                  <p className="text-xs font-semibold text-[#686B7D]">Amber Interval</p>
                  <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#D99A42]">
                    {signalState?.safety_interlocks.amber_sec ?? 3}s
                  </p>
                </div>
                <div className="rounded-2xl border border-[#DADBE8] bg-[#F4F4FA] p-4 col-span-2 sm:col-span-1">
                  <p className="text-xs font-semibold text-[#686B7D]">Clearance Buffer</p>
                  <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#25283A]">
                    {signalState?.safety_interlocks.clearance_sec ?? 2}s
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#DADBE8] bg-white p-4">
                <p className="text-xs font-bold tracking-wider text-[#686B7D] uppercase">
                  Configured Phase Sequence
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {(signalState?.sequence || ["NS_THROUGH", "AMBER_CLEARANCE", "EW_THROUGH", "PEDESTRIAN_ALL"]).map(
                    (step, i) => (
                      <Badge key={`${step}-${i}`} variant={step === activePhase ? "blue" : "neutral"}>
                        {formatPhaseLabel(step)}
                      </Badge>
                    )
                  )}
                </div>
              </div>

              <Junction2DMap
                approaches={approaches}
                activePhase={activePhase}
                compact
                title="Live Phase Geometry"
              />
            </CardContent>
          </Card>
        </div>

        {/* Manual Control + Safety Interlock */}
        <div className="space-y-6 lg:col-span-6">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <TrafficCone className="h-5 w-5 text-[#719DD6]" />
                    Manual Phase &amp; Emergency Control
                  </CardTitle>
                  <CardDescription>
                    Protected by hardware connection checks and conflict-matrix validation.
                  </CardDescription>
                </div>
                <Badge variant={controllerConnected ? "success" : "warning"}>
                  {controllerConnected ? "Hardware Connected" : "Controller Disconnected"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {!controllerConnected && (
                <div className="rounded-2xl border border-[#D99A42]/45 bg-[#D99A42]/10 p-4 text-xs leading-relaxed text-[#25283A]">
                  <p className="font-bold">Physical Controller Not Connected</p>
                  <p className="mt-1 text-[#686B7D]">
                    Hardware execution is disabled because no ESP32 / MQTT signal cabinet is online. To test phase transitions in software simulation, toggle simulation test mode below.
                  </p>
                  <label className="mt-3 inline-flex cursor-pointer items-center gap-2 font-semibold text-[#25283A]">
                    <input
                      type="checkbox"
                      checked={simulationTestMode}
                      onChange={(e) => setSimulationTestMode(e.target.checked)}
                      className="h-4 w-4 accent-[#719DD6]"
                    />
                    Enable Software Simulation Test Mode
                  </label>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-xs font-bold tracking-wider text-[#686B7D] uppercase">
                  Select Safe Target Phase
                </p>
                <div className="grid gap-2.5">
                  {ALLOWED_PHASES.map((phase) => {
                    const active = selectedPhase === phase.id;
                    return (
                      <button
                        key={phase.id}
                        type="button"
                        onClick={() => setSelectedPhase(phase.id)}
                        className={`flex cursor-pointer items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                          active
                            ? "border-[#719DD6] bg-[#8DB9F0]/18"
                            : "border-[#DADBE8] bg-[#F4F4FA]/60 hover:bg-white"
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#25283A]">{phase.label}</span>
                            {phase.isEmergency && <Badge variant="peach">Manual Priority</Badge>}
                          </div>
                          <p className="mt-0.5 text-xs text-[#686B7D]">{phase.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-[#DADBE8] bg-[#F4F4FA] p-3 text-xs text-[#25283A]">
                <span className="font-semibold">Safety Lock Check:</span> {getPhaseSafetySummary(selectedPhase)}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="override-reason" className="text-xs font-semibold text-[#25283A]">
                  Operator Audit Reason
                </label>
                <input
                  id="override-reason"
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="h-11 rounded-xl border border-[#DADBE8] bg-white px-3.5 text-sm text-[#25283A]"
                />
              </div>

              <Button
                type="button"
                variant={selectedPhase.startsWith("EMERGENCY") ? "peach" : "primary"}
                size="lg"
                className="w-full"
                disabled={!canExecute}
                isLoading={submitting}
                onClick={handleApplyPhase}
              >
                {canExecute
                  ? "Apply Simulated Phase Transition"
                  : "Execution Disabled (Controller Not Connected)"}
              </Button>
            </CardContent>
          </Card>

          {/* Interactive Conflict Matrix Guard Verification */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Lock className="h-4 w-4 text-[#719DD6]" />
                Conflict-Matrix Safety Guard Check
              </CardTitle>
              <CardDescription>
                Verify that JunctionIQ rejects conflicting green movements simultaneously.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-3 text-xs font-semibold">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DADBE8] bg-[#F4F4FA] px-3 py-2">
                  <input type="checkbox" checked={testNs} onChange={(e) => setTestNs(e.target.checked)} className="accent-[#719DD6]" />
                  NS Green
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DADBE8] bg-[#F4F4FA] px-3 py-2">
                  <input type="checkbox" checked={testEw} onChange={(e) => setTestEw(e.target.checked)} className="accent-[#719DD6]" />
                  EW Green
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DADBE8] bg-[#F4F4FA] px-3 py-2">
                  <input type="checkbox" checked={testPed} onChange={(e) => setTestPed(e.target.checked)} className="accent-[#719DD6]" />
                  Pedestrian Walk
                </label>
              </div>
              <div
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs font-medium ${
                  conflictCheck.valid
                    ? "border-[#3C9B75]/40 bg-[#3C9B75]/10 text-[#276B50]"
                    : "border-[#D85C65]/40 bg-[#D85C65]/10 text-[#942C34]"
                }`}
              >
                {conflictCheck.valid ? (
                  <>
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>Valid non-conflicting phase combination.</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{conflictCheck.reason}</span>
                  </>
                )}
              </div>
              <p className="flex items-center gap-1.5 text-[11px] text-[#686B7D]">
                <AlertTriangle className="h-3.5 w-3.5 text-[#D99A42]" />
                Automatic emergency vehicle detection is future scope; emergency priority is manual only.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
