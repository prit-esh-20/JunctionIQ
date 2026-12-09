"use client";

import * as THREE from "three";

export type VehicleType =
  | "sedan"
  | "hatchback"
  | "suv"
  | "delivery_truck"
  | "cargo_truck"
  | "bus"
  | "motorcycle"
  | "scooter";

export interface VehicleDimensions {
  length: number;
  width: number;
  maxSpeed: number;
  accel: number;
  decel: number;
}

export const VEHICLE_SPECS: Record<VehicleType, VehicleDimensions> = {
  sedan: { length: 2.55, width: 1.14, maxSpeed: 4.5, accel: 3.0, decel: 5.5 },
  hatchback: { length: 2.25, width: 1.1, maxSpeed: 4.6, accel: 3.2, decel: 5.8 },
  suv: { length: 2.75, width: 1.24, maxSpeed: 4.3, accel: 2.8, decel: 5.2 },
  delivery_truck: { length: 3.4, width: 1.32, maxSpeed: 3.3, accel: 2.0, decel: 4.2 },
  cargo_truck: { length: 4.25, width: 1.4, maxSpeed: 2.8, accel: 1.6, decel: 3.8 },
  bus: { length: 4.65, width: 1.42, maxSpeed: 3.0, accel: 1.8, decel: 4.0 },
  motorcycle: { length: 1.4, width: 0.48, maxSpeed: 5.0, accel: 3.8, decel: 6.4 },
  scooter: { length: 1.28, width: 0.48, maxSpeed: 4.2, accel: 3.4, decel: 6.0 },
};

export interface SharedVehicleAssets {
  tireMat: THREE.MeshStandardMaterial;
  rimMat: THREE.MeshStandardMaterial;
  glassMat: THREE.MeshStandardMaterial;
  darkTrimMat: THREE.MeshStandardMaterial;
  cargoWhiteMat: THREE.MeshStandardMaterial;
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
  amberLightMat: THREE.MeshStandardMaterial;
  chromeMat: THREE.MeshStandardMaterial;
  paintMaterials: THREE.MeshStandardMaterial[];
  geometriesToDispose: THREE.BufferGeometry[];
  wheelParts: {
    carTire: THREE.CylinderGeometry;
    carRim: THREE.CylinderGeometry;
    suvTire: THREE.CylinderGeometry;
    suvRim: THREE.CylinderGeometry;
    truckTire: THREE.CylinderGeometry;
    truckRim: THREE.CylinderGeometry;
    motoTire: THREE.CylinderGeometry;
    motoRim: THREE.CylinderGeometry;
    scooterTire: THREE.CylinderGeometry;
    scooterRim: THREE.CylinderGeometry;
  };
  bodyShapes: {
    sedanBody: THREE.ExtrudeGeometry;
    sedanGlass: THREE.ExtrudeGeometry;
    hatchBody: THREE.ExtrudeGeometry;
    hatchGlass: THREE.ExtrudeGeometry;
    suvBody: THREE.ExtrudeGeometry;
    suvGlass: THREE.ExtrudeGeometry;
    deliveryCab: THREE.ExtrudeGeometry;
    deliveryCabGlass: THREE.ExtrudeGeometry;
    cargoCab: THREE.ExtrudeGeometry;
    cargoCabGlass: THREE.ExtrudeGeometry;
    busBody: THREE.ExtrudeGeometry;
    busGlass: THREE.ExtrudeGeometry;
  };
}

/**
 * Creates a smooth extruded silhouette along the vehicle's X width, centered at X=0,
 * with +Z pointing forward and Y=0 at the bottom reference.
 */
function createSideExtrusion(
  points: [number, number][],
  width: number,
  bevelThickness = 0.04,
  bevelSize = 0.035
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const innerDepth = Math.max(0.05, width - bevelThickness * 2);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: innerDepth,
    bevelEnabled: bevelThickness > 0,
    bevelThickness,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 8,
  });

  // ExtrudeGeometry extrudes along +Z from 2D (X, Y).
  // Rotate -90 deg around Y so original X (front-to-back) maps to +Z (forward),
  // and extrusion depth maps along X; then center X at 0.
  geom.rotateY(-Math.PI / 2);
  geom.computeBoundingBox();
  if (geom.boundingBox) {
    const centerX = (geom.boundingBox.min.x + geom.boundingBox.max.x) / 2;
    geom.translate(-centerX, 0, 0);
  }
  geom.computeVertexNormals();
  return geom;
}

function createWheelPair(radius: number, width: number) {
  const tire = new THREE.CylinderGeometry(radius, radius, width, 20);
  tire.rotateZ(Math.PI / 2);
  const rim = new THREE.CylinderGeometry(radius * 0.58, radius * 0.58, width + 0.015, 14);
  rim.rotateZ(Math.PI / 2);
  return { tire, rim };
}

export function createSharedVehicleAssets(): SharedVehicleAssets {
  const tireMat = new THREE.MeshStandardMaterial({ color: "#222536", roughness: 0.85, metalness: 0.08 });
  const rimMat = new THREE.MeshStandardMaterial({ color: "#DADBE8", roughness: 0.3, metalness: 0.65 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: "#2C354D",
    roughness: 0.14,
    metalness: 0.45,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({ color: "#2B2F44", roughness: 0.72, metalness: 0.15 });
  const cargoWhiteMat = new THREE.MeshStandardMaterial({ color: "#F8F9FD", roughness: 0.42, metalness: 0.08 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: "#FFF9E2",
    emissive: "#FFF3C4",
    emissiveIntensity: 0.75,
    roughness: 0.2,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: "#D85C65",
    emissive: "#D85C65",
    emissiveIntensity: 0.55,
    roughness: 0.25,
  });
  const amberLightMat = new THREE.MeshStandardMaterial({
    color: "#D99A42",
    emissive: "#D99A42",
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const chromeMat = new THREE.MeshStandardMaterial({ color: "#E9E8F8", roughness: 0.22, metalness: 0.75 });

  // Curated JunctionIQ-harmonious vehicle paints
  const paintHexes = [
    "#8DB9F0", // Powder Blue
    "#F5B69E", // Warm Sunset Peach
    "#F7F8FC", // Pearl White
    "#B9C2D4", // Cool Silver Slate
    "#6886AD", // Steel Blue
    "#3B425B", // Deep Slate Ink
    "#8097AE", // Muted Harbor Slate
  ];
  const paintMaterials = paintHexes.map(
    (hex) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.34,
        metalness: 0.24,
      })
  );

  const carW = createWheelPair(0.22, 0.14);
  const suvW = createWheelPair(0.26, 0.17);
  const truckW = createWheelPair(0.28, 0.19);
  const motoW = createWheelPair(0.2, 0.09);
  const scooterW = createWheelPair(0.15, 0.08);

  // Sedan side profile (+X in 2D shape becomes +Z forward)
  const sedanBody = createSideExtrusion(
    [
      [-1.22, 0.18],
      [1.2, 0.18],
      [1.24, 0.34],
      [1.14, 0.48],
      [0.56, 0.56],
      [0.2, 0.86],
      [-0.56, 0.86],
      [-0.92, 0.58],
      [-1.2, 0.54],
      [-1.24, 0.34],
    ],
    1.1,
    0.045,
    0.035
  );
  const sedanGlass = createSideExtrusion(
    [
      [-0.86, 0.57],
      [0.5, 0.57],
      [0.18, 0.82],
      [-0.52, 0.82],
    ],
    0.96,
    0.02,
    0.015
  );

  // Hatchback side profile
  const hatchBody = createSideExtrusion(
    [
      [-1.06, 0.18],
      [1.06, 0.18],
      [1.1, 0.35],
      [1.0, 0.49],
      [0.48, 0.56],
      [0.14, 0.87],
      [-0.78, 0.86],
      [-1.02, 0.54],
      [-1.08, 0.32],
    ],
    1.06,
    0.045,
    0.035
  );
  const hatchGlass = createSideExtrusion(
    [
      [-0.93, 0.56],
      [0.42, 0.56],
      [0.12, 0.83],
      [-0.72, 0.82],
    ],
    0.93,
    0.02,
    0.015
  );

  // SUV side profile
  const suvBody = createSideExtrusion(
    [
      [-1.32, 0.23],
      [1.3, 0.23],
      [1.35, 0.42],
      [1.26, 0.62],
      [0.64, 0.68],
      [0.34, 1.04],
      [-1.04, 1.04],
      [-1.26, 0.7],
      [-1.33, 0.42],
    ],
    1.2,
    0.05,
    0.04
  );
  const suvGlass = createSideExtrusion(
    [
      [-1.18, 0.67],
      [0.58, 0.67],
      [0.32, 0.99],
      [-0.98, 0.99],
    ],
    1.06,
    0.02,
    0.015
  );

  // Delivery truck cab (front section)
  const deliveryCab = createSideExtrusion(
    [
      [0.44, 0.25],
      [1.62, 0.25],
      [1.66, 0.56],
      [1.56, 0.78],
      [1.18, 1.24],
      [0.46, 1.24],
    ],
    1.24,
    0.04,
    0.03
  );
  const deliveryCabGlass = createSideExtrusion(
    [
      [0.64, 0.78],
      [1.5, 0.78],
      [1.18, 1.18],
      [0.64, 1.18],
    ],
    1.14,
    0.02,
    0.012
  );

  // Heavy Cargo truck cab (front section with wind deflector)
  const cargoCab = createSideExtrusion(
    [
      [0.68, 0.27],
      [1.98, 0.27],
      [2.04, 0.64],
      [1.94, 0.92],
      [1.64, 1.42],
      [0.72, 1.56],
      [0.68, 1.38],
    ],
    1.32,
    0.045,
    0.035
  );
  const cargoCabGlass = createSideExtrusion(
    [
      [0.92, 0.9],
      [1.9, 0.9],
      [1.64, 1.34],
      [0.92, 1.34],
    ],
    1.2,
    0.02,
    0.012
  );

  // Transit Bus body
  const busBody = createSideExtrusion(
    [
      [-2.24, 0.25],
      [2.2, 0.25],
      [2.26, 0.5],
      [2.2, 1.38],
      [2.04, 1.52],
      [-2.14, 1.52],
      [-2.26, 1.36],
      [-2.26, 0.45],
    ],
    1.36,
    0.05,
    0.04
  );
  const busGlass = createSideExtrusion(
    [
      [-2.08, 0.78],
      [2.16, 0.78],
      [2.12, 1.32],
      [-2.08, 1.32],
    ],
    1.28,
    0.02,
    0.012
  );

  const geometriesToDispose: THREE.BufferGeometry[] = [
    carW.tire,
    carW.rim,
    suvW.tire,
    suvW.rim,
    truckW.tire,
    truckW.rim,
    motoW.tire,
    motoW.rim,
    scooterW.tire,
    scooterW.rim,
    sedanBody,
    sedanGlass,
    hatchBody,
    hatchGlass,
    suvBody,
    suvGlass,
    deliveryCab,
    deliveryCabGlass,
    cargoCab,
    cargoCabGlass,
    busBody,
    busGlass,
  ];

  return {
    tireMat,
    rimMat,
    glassMat,
    darkTrimMat,
    cargoWhiteMat,
    headlightMat,
    taillightMat,
    amberLightMat,
    chromeMat,
    paintMaterials,
    geometriesToDispose,
    wheelParts: {
      carTire: carW.tire,
      carRim: carW.rim,
      suvTire: suvW.tire,
      suvRim: suvW.rim,
      truckTire: truckW.tire,
      truckRim: truckW.rim,
      motoTire: motoW.tire,
      motoRim: motoW.rim,
      scooterTire: scooterW.tire,
      scooterRim: scooterW.rim,
    },
    bodyShapes: {
      sedanBody,
      sedanGlass,
      hatchBody,
      hatchGlass,
      suvBody,
      suvGlass,
      deliveryCab,
      deliveryCabGlass,
      cargoCab,
      cargoCabGlass,
      busBody,
      busGlass,
    },
  };
}

export function disposeSharedVehicleAssets(assets: SharedVehicleAssets): void {
  assets.geometriesToDispose.forEach((g) => g.dispose());
  assets.tireMat.dispose();
  assets.rimMat.dispose();
  assets.glassMat.dispose();
  assets.darkTrimMat.dispose();
  assets.cargoWhiteMat.dispose();
  assets.headlightMat.dispose();
  assets.taillightMat.dispose();
  assets.amberLightMat.dispose();
  assets.chromeMat.dispose();
  assets.paintMaterials.forEach((m) => m.dispose());
}

/**
 * Builds a complete, recognizable 3D vehicle Three.js Group aligned with +Z forward
 * and wheels resting directly on Y=0.
 */
export function buildVehicleMeshGroup(
  type: VehicleType,
  paintIndex: number,
  assets: SharedVehicleAssets
): THREE.Group {
  const group = new THREE.Group();
  const paintMat = assets.paintMaterials[paintIndex % assets.paintMaterials.length];

  const addWheel = (
    x: number,
    y: number,
    z: number,
    tireGeo: THREE.CylinderGeometry,
    rimGeo: THREE.CylinderGeometry
  ) => {
    const tire = new THREE.Mesh(tireGeo, assets.tireMat);
    tire.position.set(x, y, z);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, assets.rimMat);
    rim.position.set(x, y, z);
    group.add(tire, rim);
  };

  const addLampPair = (xOffset: number, y: number, z: number, width: number, height: number, isRear: boolean) => {
    const geo = new THREE.BoxGeometry(width, height, 0.05);
    const mat = isRear ? assets.taillightMat : assets.headlightMat;
    const left = new THREE.Mesh(geo, mat);
    left.position.set(-xOffset, y, z);
    const right = new THREE.Mesh(geo, mat);
    right.position.set(xOffset, y, z);
    group.add(left, right);
  };

  if (type === "sedan" || type === "hatchback" || type === "suv") {
    const isSuv = type === "suv";
    const isHatch = type === "hatchback";
    const bodyGeo = isSuv
      ? assets.bodyShapes.suvBody
      : isHatch
        ? assets.bodyShapes.hatchBody
        : assets.bodyShapes.sedanBody;
    const glassGeo = isSuv
      ? assets.bodyShapes.suvGlass
      : isHatch
        ? assets.bodyShapes.hatchGlass
        : assets.bodyShapes.sedanGlass;

    const body = new THREE.Mesh(bodyGeo, paintMat);
    body.castShadow = true;
    body.receiveShadow = true;
    const glass = new THREE.Mesh(glassGeo, assets.glassMat);
    group.add(body, glass);

    // Bumpers & grille
    const frontZ = isSuv ? 1.35 : isHatch ? 1.1 : 1.24;
    const rearZ = isSuv ? -1.33 : isHatch ? -1.08 : -1.24;
    const widthHalf = isSuv ? 0.44 : 0.39;
    const lampY = isSuv ? 0.5 : 0.4;

    const grille = new THREE.Mesh(
      new THREE.BoxGeometry(isSuv ? 0.62 : 0.52, isSuv ? 0.2 : 0.14, 0.04),
      assets.darkTrimMat
    );
    grille.position.set(0, lampY - 0.03, frontZ + 0.01);
    group.add(grille);

    addLampPair(widthHalf, lampY, frontZ + 0.01, 0.18, 0.09, false);
    addLampPair(widthHalf, lampY + 0.03, rearZ - 0.01, 0.2, 0.09, true);

    // Side mirrors
    const mirrorGeo = new THREE.BoxGeometry(0.11, 0.06, 0.08);
    const mirrorL = new THREE.Mesh(mirrorGeo, paintMat);
    mirrorL.position.set(-(isSuv ? 0.65 : 0.58), isSuv ? 0.72 : 0.6, isSuv ? 0.44 : 0.32);
    const mirrorR = new THREE.Mesh(mirrorGeo, paintMat);
    mirrorR.position.set(isSuv ? 0.65 : 0.58, isSuv ? 0.72 : 0.6, isSuv ? 0.44 : 0.32);
    group.add(mirrorL, mirrorR);

    // SUV roof rails
    if (isSuv) {
      const railGeo = new THREE.BoxGeometry(0.05, 0.04, 1.15);
      const railL = new THREE.Mesh(railGeo, assets.chromeMat);
      railL.position.set(-0.42, 1.09, -0.34);
      const railR = new THREE.Mesh(railGeo, assets.chromeMat);
      railR.position.set(0.42, 1.09, -0.34);
      group.add(railL, railR);
    }

    // 4 wheels resting at y=0
    const wheelR = isSuv ? 0.26 : 0.22;
    const wheelX = isSuv ? 0.58 : 0.52;
    const frontWheelZ = isSuv ? 0.82 : isHatch ? 0.68 : 0.76;
    const rearWheelZ = isSuv ? -0.82 : isHatch ? -0.68 : -0.76;
    const tireGeo = isSuv ? assets.wheelParts.suvTire : assets.wheelParts.carTire;
    const rimGeo = isSuv ? assets.wheelParts.suvRim : assets.wheelParts.carRim;

    addWheel(-wheelX, wheelR, frontWheelZ, tireGeo, rimGeo);
    addWheel(wheelX, wheelR, frontWheelZ, tireGeo, rimGeo);
    addWheel(-wheelX, wheelR, rearWheelZ, tireGeo, rimGeo);
    addWheel(wheelX, wheelR, rearWheelZ, tireGeo, rimGeo);
    return group;
  }

  if (type === "delivery_truck") {
    const cab = new THREE.Mesh(assets.bodyShapes.deliveryCab, paintMat);
    cab.castShadow = true;
    const cabGlass = new THREE.Mesh(assets.bodyShapes.deliveryCabGlass, assets.glassMat);

    // Cargo container box with chamfered trim
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.15, 2.02), assets.cargoWhiteMat);
    cargo.position.set(0, 0.9, -0.64);
    cargo.castShadow = true;
    cargo.receiveShadow = true;

    const accentStripe = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.12, 1.98), paintMat);
    accentStripe.position.set(0, 0.92, -0.64);

    // Chassis rail
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.14, 3.15), assets.darkTrimMat);
    chassis.position.set(0, 0.3, -0.05);

    group.add(cab, cabGlass, cargo, accentStripe, chassis);

    // Grille & Lamps
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.26, 0.04), assets.darkTrimMat);
    grille.position.set(0, 0.54, 1.66);
    group.add(grille);
    addLampPair(0.48, 0.44, 1.66, 0.18, 0.1, false);
    addLampPair(0.48, 0.44, -1.66, 0.22, 0.1, true);

    // 4 heavy wheels
    addWheel(-0.62, 0.28, 1.15, assets.wheelParts.truckTire, assets.wheelParts.truckRim);
    addWheel(0.62, 0.28, 1.15, assets.wheelParts.truckTire, assets.wheelParts.truckRim);
    addWheel(-0.62, 0.28, -1.02, assets.wheelParts.truckTire, assets.wheelParts.truckRim);
    addWheel(0.62, 0.28, -1.02, assets.wheelParts.truckTire, assets.wheelParts.truckRim);
    return group;
  }

  if (type === "cargo_truck") {
    const cab = new THREE.Mesh(assets.bodyShapes.cargoCab, paintMat);
    cab.castShadow = true;
    const cabGlass = new THREE.Mesh(assets.bodyShapes.cargoCabGlass, assets.glassMat);

    // Long cargo box
    const trailer = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.38, 2.74), assets.cargoWhiteMat);
    trailer.position.set(0, 1.04, -0.74);
    trailer.castShadow = true;
    trailer.receiveShadow = true;

    const trailerBand = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 2.7), paintMat);
    trailerBand.position.set(0, 1.48, -0.74);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.16, 4.02), assets.darkTrimMat);
    chassis.position.set(0, 0.31, -0.02);

    group.add(cab, cabGlass, trailer, trailerBand, chassis);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.36, 0.05), assets.chromeMat);
    grille.position.set(0, 0.58, 2.05);
    group.add(grille);
    addLampPair(0.52, 0.46, 2.05, 0.2, 0.11, false);
    addLampPair(0.52, 0.44, -2.12, 0.24, 0.11, true);

    // 6 wheels (front steer + dual rear tandem axles)
    const wheelPositionsZ = [1.46, -0.95, -1.62];
    for (const wz of wheelPositionsZ) {
      addWheel(-0.66, 0.28, wz, assets.wheelParts.truckTire, assets.wheelParts.truckRim);
      addWheel(0.66, 0.28, wz, assets.wheelParts.truckTire, assets.wheelParts.truckRim);
    }
    return group;
  }

  if (type === "bus") {
    const body = new THREE.Mesh(assets.bodyShapes.busBody, paintMat);
    body.castShadow = true;
    body.receiveShadow = true;
    const glass = new THREE.Mesh(assets.bodyShapes.busGlass, assets.glassMat);

    // Roof HVAC unit
    const hvac = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 1.4), assets.cargoWhiteMat);
    hvac.position.set(0, 1.6, -0.15);

    // Destination display strip
    const header = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.05), assets.darkTrimMat);
    header.position.set(0, 1.4, 2.24);

    // Lower skirt band
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 4.25), assets.cargoWhiteMat);
    skirt.position.set(0, 0.52, -0.02);

    group.add(body, glass, hvac, header, skirt);

    addLampPair(0.5, 0.42, 2.27, 0.2, 0.1, false);
    addLampPair(0.5, 0.44, -2.27, 0.22, 0.11, true);

    addWheel(-0.66, 0.28, 1.4, assets.wheelParts.truckTire, assets.wheelParts.truckRim);
    addWheel(0.66, 0.28, 1.4, assets.wheelParts.truckTire, assets.wheelParts.truckRim);
    addWheel(-0.66, 0.28, -1.36, assets.wheelParts.truckTire, assets.wheelParts.truckRim);
    addWheel(0.66, 0.28, -1.36, assets.wheelParts.truckTire, assets.wheelParts.truckRim);
    return group;
  }

  if (type === "motorcycle") {
    // Two inline wheels at y = 0.20
    addWheel(0, 0.2, 0.46, assets.wheelParts.motoTire, assets.wheelParts.motoRim);
    addWheel(0, 0.2, -0.46, assets.wheelParts.motoTire, assets.wheelParts.motoRim);

    // Engine & frame core
    const engine = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.42), assets.darkTrimMat);
    engine.position.set(0, 0.34, 0.02);

    // Sculpted tank
    const tank = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.26, 6, 12), paintMat);
    tank.rotation.x = Math.PI / 2;
    tank.position.set(0, 0.56, 0.12);
    tank.castShadow = true;

    // Seat
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.42), assets.darkTrimMat);
    seat.position.set(0, 0.52, -0.24);

    // Front forks & handlebars
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.54, 10), assets.chromeMat);
    fork.rotation.x = -0.34;
    fork.position.set(0, 0.44, 0.37);

    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.46, 8), assets.darkTrimMat);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 0.69, 0.27);

    // Headlight & Taillight
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), assets.headlightMat);
    head.position.set(0, 0.58, 0.45);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.04), assets.taillightMat);
    tail.position.set(0, 0.52, -0.5);

    group.add(engine, tank, seat, fork, handlebar, head, tail);
    return group;
  }

  // Scooter
  addWheel(0, 0.15, 0.42, assets.wheelParts.scooterTire, assets.wheelParts.scooterRim);
  addWheel(0, 0.15, -0.4, assets.wheelParts.scooterTire, assets.wheelParts.scooterRim);

  const floorboard = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.56), assets.darkTrimMat);
  floorboard.position.set(0, 0.22, 0.0);

  const rearBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.34, 6, 12), paintMat);
  rearBody.rotation.x = Math.PI / 2;
  rearBody.position.set(0, 0.38, -0.24);
  rearBody.castShadow = true;

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.38), assets.darkTrimMat);
  seat.position.set(0, 0.51, -0.2);

  const frontShield = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.46, 0.12), paintMat);
  frontShield.rotation.x = -0.18;
  frontShield.position.set(0, 0.46, 0.34);
  frontShield.castShadow = true;

  const windscreen = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.03), assets.glassMat);
  windscreen.rotation.x = -0.22;
  windscreen.position.set(0, 0.76, 0.31);

  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.4, 8), assets.darkTrimMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 0.72, 0.27);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), assets.headlightMat);
  head.position.set(0, 0.62, 0.41);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.04), assets.taillightMat);
  tail.position.set(0, 0.45, -0.5);

  group.add(floorboard, rearBody, seat, frontShield, windscreen, handlebar, head, tail);
  return group;
}
