"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SimulationEngine } from "@/simulation/engine";
import type { SimulationScenarioId, SimulationSnapshot } from "@/simulation/types";

export function useSimulationEngine(
  initialScenario: SimulationScenarioId = "heavy_north",
  reducedMotion = false
) {
  const engineRef = useRef<SimulationEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new SimulationEngine(initialScenario);
  }

  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(() =>
    engineRef.current!.getSnapshot()
  );

  useEffect(() => {
    const engine = engineRef.current!;
    const unsubscribe = engine.subscribe(setSnapshot);

    let frameId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      if (!reducedMotion) {
        engine.step(dt);
      }
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frameId);
      unsubscribe();
    };
  }, [reducedMotion]);

  const setScenario = useCallback((id: SimulationScenarioId) => {
    engineRef.current?.loadScenario(id);
  }, []);

  const togglePaused = useCallback(() => {
    engineRef.current?.togglePaused();
  }, []);

  const restart = useCallback(() => {
    engineRef.current?.restart();
  }, []);

  const setSpeedMultiplier = useCallback((speed: number) => {
    engineRef.current?.setSpeedMultiplier(speed);
  }, []);

  return {
    engine: engineRef.current,
    snapshot,
    setScenario,
    togglePaused,
    restart,
    setSpeedMultiplier,
  };
}
