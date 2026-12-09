"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { SimulationEngine } from "@/simulation/engine";
import type { SignalLightColor } from "@/simulation/types";
import {
  buildVehicleMeshGroup,
  createSharedVehicleAssets,
  disposeSharedVehicleAssets,
} from "@/components/three/vehicle-models";

export interface JunctionSceneProps {
  engine: SimulationEngine;
  reducedMotion?: boolean;
  interactiveOrbit?: boolean;
  lockedPhase?: string;
}

const SIGNAL_COLORS = {
  green: "#3C9B75",
  amber: "#D99A42",
  red: "#D85C65",
  off: "#2B2F44",
} as const;

function IntersectionGeometry({
  engine,
  reducedMotion,
  lockedPhase,
}: {
  engine: SimulationEngine;
  reducedMotion: boolean;
  lockedPhase?: string;
}) {
  const vehicleAssets = useMemo(() => createSharedVehicleAssets(), []);
  const vehiclesContainerRef = useRef<THREE.Group>(null);
  const mountedVehiclesRef = useRef<Map<number, THREE.Group>>(new Map());
  const blockedBarrierRef = useRef<THREE.Group>(null);
  const beaconRefs = useRef<(THREE.Mesh | null)[]>([]);

  const signalMats = useMemo(
    () => ({
      nsRed: new THREE.MeshStandardMaterial({ color: SIGNAL_COLORS.off }),
      nsAmber: new THREE.MeshStandardMaterial({ color: SIGNAL_COLORS.off }),
      nsGreen: new THREE.MeshStandardMaterial({
        color: SIGNAL_COLORS.green,
        emissive: SIGNAL_COLORS.green,
        emissiveIntensity: 0.85,
      }),
      ewRed: new THREE.MeshStandardMaterial({
        color: SIGNAL_COLORS.red,
        emissive: SIGNAL_COLORS.red,
        emissiveIntensity: 0.85,
      }),
      ewAmber: new THREE.MeshStandardMaterial({ color: SIGNAL_COLORS.off }),
      ewGreen: new THREE.MeshStandardMaterial({ color: SIGNAL_COLORS.off }),
    }),
    []
  );
  const crosswalkMatsRef = useRef<THREE.MeshStandardMaterial[]>([]);

  useEffect(() => {
    const mounted = mountedVehiclesRef.current;
    return () => {
      mounted.clear();
      disposeSharedVehicleAssets(vehicleAssets);
      Object.values(signalMats).forEach((m) => m.dispose());
    };
  }, [vehicleAssets, signalMats]);

  const applySignalMaterials = (
    ns: SignalLightColor,
    ew: SignalLightColor,
    pedActive: boolean
  ) => {
    const updateLamp = (mat: THREE.MeshStandardMaterial, active: boolean, hex: string) => {
      mat.color.set(active ? hex : SIGNAL_COLORS.off);
      mat.emissive.set(active ? hex : "#000000");
      mat.emissiveIntensity = active ? 0.85 : 0;
    };

    updateLamp(signalMats.nsRed, ns === "red", SIGNAL_COLORS.red);
    updateLamp(signalMats.nsAmber, ns === "amber", SIGNAL_COLORS.amber);
    updateLamp(signalMats.nsGreen, ns === "green", SIGNAL_COLORS.green);

    updateLamp(signalMats.ewRed, ew === "red", SIGNAL_COLORS.red);
    updateLamp(signalMats.ewAmber, ew === "amber", SIGNAL_COLORS.amber);
    updateLamp(signalMats.ewGreen, ew === "green", SIGNAL_COLORS.green);

    crosswalkMatsRef.current.forEach((mat) => {
      if (mat) mat.color.set(pedActive ? "#F5B69E" : "#FFFFFF");
    });
  };

  useFrame(() => {
    const container = vehiclesContainerRef.current;
    const vehicles = engine.getMutableVehicles();
    const ctrl = engine.getMutableControllerSnapshot();
    const blocked = engine.getMutableBlockedExits();

    let nsSignal = ctrl.signals.N;
    let ewSignal = ctrl.signals.E;
    let pedActive = ctrl.pedestrianActive;

    if (lockedPhase) {
      nsSignal = lockedPhase === "NS_THROUGH" || lockedPhase === "EMERGENCY_NORTH" ? "green" : "red";
      ewSignal = lockedPhase === "EW_THROUGH" || lockedPhase === "EMERGENCY_EAST" ? "green" : "red";
      pedActive = lockedPhase === "PEDESTRIAN_ALL";
    }

    applySignalMaterials(nsSignal, ewSignal, pedActive);

    if (blockedBarrierRef.current) {
      blockedBarrierRef.current.visible = Boolean(blocked.S_out);
    }

    if (container) {
      const activeIds = new Set<number>();
      for (const v of vehicles) {
        activeIds.add(v.id);
        let group = mountedVehiclesRef.current.get(v.id);
        if (!group) {
          group = buildVehicleMeshGroup(v.type, v.paintIndex, vehicleAssets);
          mountedVehiclesRef.current.set(v.id, group);
          container.add(group);
        }
        group.position.set(v.x, 0.04, v.z);
        group.rotation.set(0, v.heading, 0);
      }

      for (const [id, group] of mountedVehiclesRef.current.entries()) {
        if (!activeIds.has(id)) {
          container.remove(group);
          mountedVehiclesRef.current.delete(id);
        }
      }
    }

    if (!reducedMotion) {
      const pulse = 1 + Math.sin(performance.now() * 0.0025) * 0.06;
      beaconRefs.current.forEach((mesh) => {
        if (mesh) mesh.scale.set(1, pulse, 1);
      });
    }
  });

  const beaconPositions: [number, number, number][] = [
    [-4.3, 0.08, -7.8],
    [4.3, 0.08, 7.8],
    [7.8, 0.08, -4.3],
    [-7.8, 0.08, 4.3],
  ];

  return (
    <group>
      {/* Lavender base plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial color="#E9E8F8" roughness={0.95} />
      </mesh>

      {/* Four raised sidewalk quadrants keeping clear of the 6.8-wide road */}
      {[
        [-11.9, -11.9],
        [11.9, -11.9],
        [-11.9, 11.9],
        [11.9, 11.9],
      ].map(([qx, qz], idx) => (
        <mesh key={idx} position={[qx, 0.03, qz]} receiveShadow>
          <boxGeometry args={[17.0, 0.08, 17.0]} />
          <meshStandardMaterial color="#DCDDF0" roughness={0.9} />
        </mesh>
      ))}

      {/* Subtle architectural blocks set back cleanly on sidewalks */}
      {[
        { pos: [-10.4, 0.55, -10.4] as [number, number, number], size: [6.8, 1.1, 6.8] as [number, number, number] },
        { pos: [10.4, 0.85, -10.4] as [number, number, number], size: [6.8, 1.7, 6.8] as [number, number, number] },
        { pos: [-10.4, 0.7, 10.4] as [number, number, number], size: [6.8, 1.4, 6.8] as [number, number, number] },
        { pos: [10.4, 0.5, 10.4] as [number, number, number], size: [6.8, 1.0, 6.8] as [number, number, number] },
      ].map((b, idx) => (
        <mesh key={idx} position={b.pos} castShadow receiveShadow>
          <boxGeometry args={b.size} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
        </mesh>
      ))}

      {/* Road surfaces (NS and EW, 6.8 wide, spanning -21 to +21) */}
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[6.8, 0.04, 42]} />
        <meshStandardMaterial color="#25283A" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.012, 0]} receiveShadow>
        <boxGeometry args={[42, 0.04, 6.8]} />
        <meshStandardMaterial color="#25283A" roughness={0.88} />
      </mesh>

      {/* Center intersection asphalt plate */}
      <mesh position={[0, 0.018, 0]} receiveShadow>
        <boxGeometry args={[6.82, 0.03, 6.82]} />
        <meshStandardMaterial color="#2C3046" roughness={0.86} />
      </mesh>

      {/* Center dashed lane dividers */}
      {[-17, -14, -11, -8, 8, 11, 14, 17].map((pos, idx) => (
        <group key={idx}>
          <mesh position={[0, 0.036, pos]}>
            <boxGeometry args={[0.1, 0.008, 1.5]} />
            <meshStandardMaterial color="#DADBE8" />
          </mesh>
          <mesh position={[pos, 0.036, 0]}>
            <boxGeometry args={[1.5, 0.008, 0.1]} />
            <meshStandardMaterial color="#DADBE8" />
          </mesh>
        </group>
      ))}

      {/* Stop lines just outside crosswalks (at ±5.05) */}
      <mesh position={[-1.65, 0.038, -5.05]}>
        <boxGeometry args={[2.9, 0.01, 0.18]} />
        <meshStandardMaterial color="#F5B69E" />
      </mesh>
      <mesh position={[1.65, 0.038, 5.05]}>
        <boxGeometry args={[2.9, 0.01, 0.18]} />
        <meshStandardMaterial color="#F5B69E" />
      </mesh>
      <mesh position={[5.05, 0.038, -1.65]}>
        <boxGeometry args={[0.18, 0.01, 2.9]} />
        <meshStandardMaterial color="#F5B69E" />
      </mesh>
      <mesh position={[-5.05, 0.038, 1.65]}>
        <boxGeometry args={[0.18, 0.01, 2.9]} />
        <meshStandardMaterial color="#F5B69E" />
      </mesh>

      {/* Crosswalk zebra stripes */}
      {[-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4].map((offset, idx) => (
        <group key={idx}>
          {[
            [offset, -4.1, 0.38, 0.9],
            [offset, 4.1, 0.38, 0.9],
            [-4.1, offset, 0.9, 0.38],
            [4.1, offset, 0.9, 0.38],
          ].map(([cx, cz, cw, cd], subIdx) => (
            <mesh key={subIdx} position={[cx, 0.038, cz]}>
              <boxGeometry args={[cw, 0.01, cd]} />
              <meshStandardMaterial
                ref={(el) => {
                  if (el) crosswalkMatsRef.current[idx * 4 + subIdx] = el;
                }}
                color="#FFFFFF"
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Southbound Exit Lane Obstruction Barrier (visible in Blocked Exit scenario) */}
      <group ref={blockedBarrierRef} visible={false} position={[-1.55, 0.04, 7.2]}>
        {[-0.85, 0, 0.85].map((cx, i) => (
          <mesh key={i} position={[cx, 0.32, 0]} castShadow>
            <coneGeometry args={[0.22, 0.64, 12]} />
            <meshStandardMaterial color="#D85C65" roughness={0.45} />
          </mesh>
        ))}
        <mesh position={[0, 0.38, 0]}>
          <boxGeometry args={[2.3, 0.14, 0.12]} />
          <meshStandardMaterial color="#F5B69E" />
        </mesh>
      </group>

      {/* Four 3-aspect Traffic Signal Poles */}
      {[
        { pos: [-3.95, 0.07, -3.95] as [number, number, number], axis: "NS" as const },
        { pos: [3.95, 0.07, 3.95] as [number, number, number], axis: "NS" as const },
        { pos: [3.95, 0.07, -3.95] as [number, number, number], axis: "EW" as const },
        { pos: [-3.95, 0.07, 3.95] as [number, number, number], axis: "EW" as const },
      ].map((pole, idx) => {
        const redMat = pole.axis === "NS" ? signalMats.nsRed : signalMats.ewRed;
        const amberMat = pole.axis === "NS" ? signalMats.nsAmber : signalMats.ewAmber;
        const greenMat = pole.axis === "NS" ? signalMats.nsGreen : signalMats.ewGreen;
        return (
          <group key={idx} position={pole.pos}>
            <mesh position={[0, 1.35, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.1, 2.7, 12]} />
              <meshStandardMaterial color="#686B7D" metalness={0.3} roughness={0.45} />
            </mesh>
            <mesh position={[0, 2.78, 0]} castShadow>
              <boxGeometry args={[0.38, 0.92, 0.38]} />
              <meshStandardMaterial color="#25283A" roughness={0.6} />
            </mesh>
            <mesh position={[0, 3.04, 0]} material={redMat}>
              <sphereGeometry args={[0.13, 12, 12]} />
            </mesh>
            <mesh position={[0, 2.78, 0]} material={amberMat}>
              <sphereGeometry args={[0.13, 12, 12]} />
            </mesh>
            <mesh position={[0, 2.52, 0]} material={greenMat}>
              <sphereGeometry args={[0.13, 12, 12]} />
            </mesh>
          </group>
        );
      })}

      {/* Traffic density indicator columns */}
      {beaconPositions.map(([x, y, z], idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            beaconRefs.current[idx] = el;
          }}
          position={[x, y + 0.65, z]}
        >
          <cylinderGeometry args={[0.24, 0.24, 1.3, 16]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? "#8DB9F0" : "#F5B69E"}
            transparent
            opacity={0.82}
            roughness={0.32}
          />
        </mesh>
      ))}

      {/* Dynamically Synchronized 3D Vehicles */}
      <group ref={vehiclesContainerRef} />
    </group>
  );
}

export function JunctionScene({
  engine,
  reducedMotion = false,
  interactiveOrbit = true,
  lockedPhase,
}: JunctionSceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [13.5, 11.0, 13.5], fov: 39, near: 0.1, far: 95 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <color attach="background" args={["#E9E8F8"]} />
      <fog attach="fog" args={["#E9E8F8", 22, 46]} />
      <ambientLight intensity={0.92} />
      <hemisphereLight args={["#FFFFFF", "#E9E8F8", 0.55]} />
      <directionalLight
        position={[12, 20, 10]}
        intensity={1.25}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
      />
      <IntersectionGeometry
        engine={engine}
        reducedMotion={reducedMotion}
        lockedPhase={lockedPhase}
      />
      {interactiveOrbit && (
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          autoRotate={!reducedMotion}
          autoRotateSpeed={0.32}
          minPolarAngle={Math.PI / 4.3}
          maxPolarAngle={Math.PI / 2.35}
        />
      )}
    </Canvas>
  );
}
