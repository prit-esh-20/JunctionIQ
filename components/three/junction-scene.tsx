"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

export interface JunctionSceneProps {
  activePhase?: "NS_THROUGH" | "EW_THROUGH" | "PEDESTRIAN_ALL" | string;
  densityScores?: { north: number; south: number; east: number; west: number };
  reducedMotion?: boolean;
  interactiveOrbit?: boolean;
}

interface VehicleAgent {
  axis: "NS" | "EW";
  dir: 1 | -1;
  offset: number;
  speed: number;
  laneOffset: number;
  isAccent: boolean;
}

const SIGNAL_COLORS = {
  green: "#3C9B75",
  amber: "#D99A42",
  red: "#D85C65",
} as const;

function IntersectionGeometry({
  activePhase,
  densityScores,
  reducedMotion,
}: {
  activePhase: string;
  densityScores: { north: number; south: number; east: number; west: number };
  reducedMotion: boolean;
}) {
  const nsGreen = activePhase === "NS_THROUGH" || activePhase === "EMERGENCY_NORTH";
  const ewGreen = activePhase === "EW_THROUGH" || activePhase === "EMERGENCY_EAST";
  const pedActive = activePhase === "PEDESTRIAN_ALL";

  const nsColor = nsGreen ? SIGNAL_COLORS.green : SIGNAL_COLORS.red;
  const ewColor = ewGreen ? SIGNAL_COLORS.green : SIGNAL_COLORS.red;

  const vehicleMeshRef = useRef<THREE.InstancedMesh>(null);
  const accentMeshRef = useRef<THREE.InstancedMesh>(null);
  const beaconRefs = useRef<(THREE.Mesh | null)[]>([]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const vehicles = useMemo<VehicleAgent[]>(() => {
    const list: VehicleAgent[] = [];
    // 10 NS vehicles, 10 EW vehicles
    for (let i = 0; i < 10; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      list.push({
        axis: "NS",
        dir,
        offset: -11 + (i * 2.3),
        speed: 3.1 + (i % 3) * 0.45,
        laneOffset: dir === 1 ? -1.05 : 1.05,
        isAccent: i % 4 === 0,
      });
    }
    for (let i = 0; i < 10; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      list.push({
        axis: "EW",
        dir,
        offset: -11 + (i * 2.3),
        speed: 2.9 + (i % 3) * 0.45,
        laneOffset: dir === 1 ? 1.05 : -1.05,
        isAccent: i % 4 === 1,
      });
    }
    return list;
  }, []);

  const positionsRef = useRef<number[]>(vehicles.map((v) => v.offset));

  useEffect(() => {
    return () => {
      dummy.matrix.identity();
    };
  }, [dummy]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    let primaryIdx = 0;
    let accentIdx = 0;

    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      const canMove = !reducedMotion && ((v.axis === "NS" && nsGreen) || (v.axis === "EW" && ewGreen));
      let pos = positionsRef.current[i];

      if (!reducedMotion) {
        // Stop politely near stop-line (-3.4 or +3.4) if red
        const approachingStop =
          v.dir === 1 ? pos > -5.5 && pos < -3.0 : pos < 5.5 && pos > 3.0;
        if (canMove || !approachingStop) {
          pos += v.dir * v.speed * dt;
          if (pos > 12) pos = -12;
          if (pos < -12) pos = 12;
          positionsRef.current[i] = pos;
        }
      }

      if (v.axis === "NS") {
        dummy.position.set(v.laneOffset, 0.36, pos);
        dummy.rotation.set(0, 0, 0);
      } else {
        dummy.position.set(pos, 0.36, v.laneOffset);
        dummy.rotation.set(0, Math.PI / 2, 0);
      }
      dummy.scale.set(0.88, 0.48, 1.55);
      dummy.updateMatrix();

      if (v.isAccent && accentMeshRef.current) {
        accentMeshRef.current.setMatrixAt(accentIdx++, dummy.matrix);
      } else if (vehicleMeshRef.current) {
        vehicleMeshRef.current.setMatrixAt(primaryIdx++, dummy.matrix);
      }
    }

    if (vehicleMeshRef.current) {
      vehicleMeshRef.current.count = primaryIdx;
      vehicleMeshRef.current.instanceMatrix.needsUpdate = true;
    }
    if (accentMeshRef.current) {
      accentMeshRef.current.count = accentIdx;
      accentMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (!reducedMotion) {
      const pulse = 1 + Math.sin(performance.now() * 0.003) * 0.08;
      beaconRefs.current.forEach((mesh) => {
        if (mesh) mesh.scale.set(1, pulse, 1);
      });
    }
  });

  const densityHeights = [
    Math.max(0.4, (densityScores.north / 100) * 2.1),
    Math.max(0.4, (densityScores.south / 100) * 2.1),
    Math.max(0.4, (densityScores.east / 100) * 2.1),
    Math.max(0.4, (densityScores.west / 100) * 2.1),
  ];

  const beaconPositions: [number, number, number][] = [
    [-3.6, 0, -6.2],
    [3.6, 0, 6.2],
    [6.2, 0, -3.6],
    [-6.2, 0, 3.6],
  ];

  return (
    <group>
      {/* Lavender base plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[32, 32]} />
        <meshStandardMaterial color="#E9E8F8" roughness={0.95} />
      </mesh>

      {/* Subtle architectural blocks in quadrants */}
      {[
        [-7.5, 0.45, -7.5],
        [7.5, 0.65, -7.5],
        [-7.5, 0.55, 7.5],
        [7.5, 0.4, 7.5],
      ].map(([x, h, z], idx) => (
        <mesh key={idx} position={[x, h / 2, z]} castShadow receiveShadow>
          <boxGeometry args={[6.4, h, 6.4]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
        </mesh>
      ))}

      {/* Road surfaces (NS and EW) */}
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.04, 26]} />
        <meshStandardMaterial color="#25283A" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.012, 0]} receiveShadow>
        <boxGeometry args={[26, 0.04, 4.4]} />
        <meshStandardMaterial color="#25283A" roughness={0.88} />
      </mesh>

      {/* Center junction highlight plate */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[4.42, 0.03, 4.42]} />
        <meshStandardMaterial color="#30354D" roughness={0.85} />
      </mesh>

      {/* Crosswalk stripes */}
      {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((offset, idx) => (
        <group key={idx}>
          <mesh position={[offset, 0.04, -2.6]}>
            <boxGeometry args={[0.32, 0.01, 0.65]} />
            <meshStandardMaterial color={pedActive ? "#F5B69E" : "#FFFFFF"} />
          </mesh>
          <mesh position={[offset, 0.04, 2.6]}>
            <boxGeometry args={[0.32, 0.01, 0.65]} />
            <meshStandardMaterial color={pedActive ? "#F5B69E" : "#FFFFFF"} />
          </mesh>
          <mesh position={[-2.6, 0.04, offset]}>
            <boxGeometry args={[0.65, 0.01, 0.32]} />
            <meshStandardMaterial color={pedActive ? "#F5B69E" : "#FFFFFF"} />
          </mesh>
          <mesh position={[2.6, 0.04, offset]}>
            <boxGeometry args={[0.65, 0.01, 0.32]} />
            <meshStandardMaterial color={pedActive ? "#F5B69E" : "#FFFFFF"} />
          </mesh>
        </group>
      ))}

      {/* Four traffic signal poles */}
      {[
        { pos: [-2.65, 0, -2.65] as [number, number, number], color: nsColor },
        { pos: [2.65, 0, 2.65] as [number, number, number], color: nsColor },
        { pos: [2.65, 0, -2.65] as [number, number, number], color: ewColor },
        { pos: [-2.65, 0, 2.65] as [number, number, number], color: ewColor },
      ].map((pole, idx) => (
        <group key={idx} position={pole.pos}>
          <mesh position={[0, 1.15, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.09, 2.3, 12]} />
            <meshStandardMaterial color="#686B7D" metalness={0.25} roughness={0.5} />
          </mesh>
          <mesh position={[0, 2.32, 0]}>
            <boxGeometry args={[0.32, 0.56, 0.32]} />
            <meshStandardMaterial color="#25283A" />
          </mesh>
          <mesh position={[0, 2.34, 0]}>
            <sphereGeometry args={[0.17, 16, 16]} />
            <meshStandardMaterial color={pole.color} emissive={pole.color} emissiveIntensity={0.65} />
          </mesh>
        </group>
      ))}

      {/* Traffic density indicator columns */}
      {beaconPositions.map(([x, , z], idx) => {
        const h = densityHeights[idx];
        return (
          <mesh
            key={idx}
            ref={(el) => {
              beaconRefs.current[idx] = el;
            }}
            position={[x, h / 2, z]}
          >
            <cylinderGeometry args={[0.24, 0.24, h, 16]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? "#8DB9F0" : "#F5B69E"}
              transparent
              opacity={0.82}
              roughness={0.35}
            />
          </mesh>
        );
      })}

      {/* Instanced vehicles (Powder Blue fleet + Warm Sunset Peach priority/sample vehicles) */}
      <instancedMesh ref={vehicleMeshRef} args={[undefined, undefined, 20]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#8DB9F0" roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={accentMeshRef} args={[undefined, undefined, 10]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#F5B69E" roughness={0.35} />
      </instancedMesh>
    </group>
  );
}

export function JunctionScene({
  activePhase = "NS_THROUGH",
  densityScores = { north: 64, south: 48, east: 44, west: 38 },
  reducedMotion = false,
  interactiveOrbit = true,
}: JunctionSceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [9.5, 8.2, 9.5], fov: 38, near: 0.1, far: 80 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <color attach="background" args={["#E9E8F8"]} />
      <fog attach="fog" args={["#E9E8F8", 16, 34]} />
      <ambientLight intensity={0.95} />
      <directionalLight
        position={[10, 16, 8]}
        intensity={1.15}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <IntersectionGeometry
        activePhase={activePhase}
        densityScores={densityScores}
        reducedMotion={reducedMotion}
      />
      {interactiveOrbit && (
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          autoRotate={!reducedMotion}
          autoRotateSpeed={0.45}
          minPolarAngle={Math.PI / 4.2}
          maxPolarAngle={Math.PI / 2.4}
        />
      )}
    </Canvas>
  );
}
