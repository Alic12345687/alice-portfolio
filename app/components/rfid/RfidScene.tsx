"use client";

import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RFID_COMPONENTS, type AnnotationBindings, type CameraCommand, type CameraPreset, type RfidAnnotationId, type RfidCard, type RfidComponentId, type RfidView, type ViewerMode } from "./rfidComponents";
import type { RfidComponentMetadata } from "./rfidComponentRegistry";
import { RFID_PORTFOLIO_ANNOTATIONS } from "./rfidPortfolioAnnotations";

type Metrics = { fps: number; frameTime: number; drawCalls: number; triangles: number };
type ExplosionCommand = { id: number; progress: number; animate: boolean };
type Props = {
  mode: ViewerMode;
  cameraCommand: CameraCommand;
  componentFocus: { id: number; componentId: RfidComponentId | null };
  doorOpen: boolean;
  lcdLines: [string, string];
  activeLed: "off" | "green" | "red";
  showComponents: boolean;
  highlightedAnnotation: RfidAnnotationId | null;
  annotations: AnnotationBindings;
  resetKey: number;
  reducedMotion: boolean;
  canInteract: boolean;
  explosionCommand: ExplosionCommand;
  scanCommand?: { id: number; card: RfidCard };
  webglFallbackText?: string;
  onWebglFallback?: () => void;
  onExplosionProgress: (id: number, progress: number) => void;
  onExplosionComplete: (id: number, progress: number) => void;
  onCardScan: (card: RfidCard) => void;
  onCardSelect: (card: RfidCard) => void;
  onCardDrag: (dragging: boolean) => void;
  onComponentSelect: (id: RfidComponentId) => void;
  onComponentHover: (id: RfidComponentId | null) => void;
  onReaderApproach: (near: boolean) => void;
  onCanvasMissed?: () => void;
  onDoorSettled: (open: boolean) => void;
  onReady: () => void;
  onMetrics?: (metrics: Metrics) => void;
};

type CardBounds = { center: THREE.Vector3; size: THREE.Vector3 };
type FocusMaterialEntry = { mesh: THREE.Mesh; original: THREE.Material | THREE.Material[]; muted: THREE.Material | THREE.Material[]; componentIds: Set<RfidComponentId> };
type SceneModel = {
  scene: THREE.Group;
  targets: Record<RfidComponentId, THREE.Object3D[]>;
  focusMaterials: FocusMaterialEntry[];
  doorPivot: THREE.Object3D | null;
  cards: Record<RfidCard, THREE.Object3D | null>;
  cardOrigins: Record<RfidCard, THREE.Vector3>;
  cardOrientations: Record<RfidCard, THREE.Quaternion>;
  cardCenterOffsets: Record<RfidCard, THREE.Vector3>;
  cardFaceNormals: Record<RfidCard, THREE.Vector3>;
  cardDimensions: Record<RfidCard, { thickness: number; width: number; height: number }>;
  cardBounds: Record<RfidCard, CardBounds>;
  reader: THREE.Object3D | null;
  wallColliders: THREE.Mesh[];
  occluders: THREE.Object3D[];
  ownedMaterials: THREE.Material[];
  greenEmitter: THREE.Object3D | null;
  redEmitter: THREE.Object3D | null;
  registryApplied: boolean;
};
type DragSession = {
  card: RfidCard;
  pointerId: number;
  target: EventTarget;
  plane: THREE.Plane;
  offset: THREE.Vector3;
  targetPosition: THREE.Vector3;
  targetQuaternion: THREE.Quaternion;
  baseQuaternion: THREE.Quaternion;
  pointerType: string;
  startClientX: number;
  startClientY: number;
  didMove: boolean;
};
type CardAnimation = {
  start: number;
  delay: number;
  duration: number;
  from: THREE.Vector3;
  to: THREE.Vector3;
  fromQuaternion: THREE.Quaternion;
  toQuaternion: THREE.Quaternion;
  phase?: "scan" | "return";
};
type LedChannel = {
  color: number;
  idleColor: THREE.Color;
  activeColor: THREE.Color;
  light: THREE.PointLight | null;
  glow: THREE.Sprite | null;
  glowMaterial: THREE.SpriteMaterial | null;
  materials: THREE.MeshStandardMaterial[];
  value: number;
  target: number;
};
type LedChannels = { green: LedChannel; red: LedChannel };
type ExplosionEntry = { object: THREE.Object3D; origin: THREE.Vector3; orientation: THREE.Quaternion; scale: THREE.Vector3; offset: THREE.Vector3; layer: "structure" | "electronics" };
type OpacitySnapshot = { material: THREE.Material; opacity: number; transparent: boolean; depthWrite: boolean; fading: boolean };
type ExplosionPlan = { entries: ExplosionEntry[]; wireMaterials: OpacitySnapshot[] };
type ExplosionTween = { id: number; from: number; to: number; elapsed: number; duration: number };
type ExplosionCameraSnapshot = { position: THREE.Vector3; target: THREE.Vector3 };
type ExplosionCameraPath = { fromProgress: number; toProgress: number; fromPosition: THREE.Vector3; toPosition: THREE.Vector3; fromTarget: THREE.Vector3; toTarget: THREE.Vector3 };
type CameraTween = { fromPosition: THREE.Vector3; toPosition: THREE.Vector3; fromTarget: THREE.Vector3; toTarget: THREE.Vector3; elapsed: number; duration: number; clearFocusSnapshot?: boolean; restoreMinDistance?: number };
type CaptureTarget = EventTarget & {
  setPointerCapture?: (pointerId: number) => void;
  releasePointerCapture?: (pointerId: number) => void;
};

const CAMERA_PRESETS: Record<CameraPreset, { position: [number, number, number]; target: [number, number, number] }> = {
  front: { position: [2.7, 6.4, 12.1], target: [0, 1.48, 0] },
  rear: { position: [-1.9, 6.5, -12.3], target: [0, 1.42, -0.12] },
  top: { position: [0.1, 13.4, 0.15], target: [0, 0.3, 0] },
  circuit: { position: [3.1, 7.8, -8.3], target: [0, 1.32, -1.05] },
  reset: { position: [4.25, 6.7, 11.35], target: [0, 1.42, 0] },
};
const CIRCUIT_CAMERA_POSITION = new THREE.Vector3(...CAMERA_PRESETS.circuit.position);
const CIRCUIT_CAMERA_TARGET = new THREE.Vector3(...CAMERA_PRESETS.circuit.target);

function isWithin(object: THREE.Object3D, ancestor: THREE.Object3D | null) {
  if (!ancestor) return false;
  let current: THREE.Object3D | null = object;
  while (current) {
    if (current === ancestor) return true;
    current = current.parent;
  }
  return false;
}

function setOverlayDataFlag(target: HTMLElement | SVGElement | null | undefined, key: "visible" | "highlighted" | "entering" | "entered", value: string) {
  if (!target || target.dataset[key] === value) return;
  target.dataset[key] = value;
}

function setBoundsFromObjects(objects: readonly THREE.Object3D[], output: THREE.Box3, scratch: THREE.Box3) {
  output.makeEmpty();
  for (const object of objects) output.union(scratch.setFromObject(object));
  return output;
}

function selectVisibleFocusDirection(
  preferred: THREE.Vector3,
  center: THREE.Vector3,
  distance: number,
  targets: readonly THREE.Object3D[],
  occluders: THREE.Object3D[],
  raycaster: THREE.Raycaster,
) {
  const directions = [
    preferred,
    preferred.clone().negate(),
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(0, 0, -1),
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(-1, 0, 0),
    new THREE.Vector3(1, 0.32, 1).normalize(),
    new THREE.Vector3(-1, 0.32, 1).normalize(),
    new THREE.Vector3(1, 0.32, -1).normalize(),
    new THREE.Vector3(-1, 0.32, -1).normalize(),
    new THREE.Vector3(0.08, 1, 0.08).normalize(),
  ];
  const origin = new THREE.Vector3();
  const rayDirection = new THREE.Vector3();
  const hits: THREE.Intersection[] = [];
  let bestDirection = preferred;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const candidate of directions) {
    origin.copy(center).addScaledVector(candidate, distance);
    rayDirection.copy(center).sub(origin).normalize();
    raycaster.set(origin, rayDirection);
    raycaster.near = 0.02;
    raycaster.far = distance - 0.04;
    hits.length = 0;
    raycaster.intersectObjects(occluders, false, hits);
    const targetHit = hits.find((hit) => targets.some((target) => isWithin(hit.object, target)));
    const blocker = hits.find((hit) => !targets.some((target) => isWithin(hit.object, target))
      && (!targetHit || hit.distance < targetHit.distance - 0.015));
    const preferencePenalty = (1 - THREE.MathUtils.clamp(candidate.dot(preferred), -1, 1)) * 0.24;
    const score = blocker ? 3 + (distance - blocker.distance) / distance + preferencePenalty : preferencePenalty;
    if (score < bestScore) {
      bestScore = score;
      bestDirection = candidate;
      if (!blocker) break;
    }
  }

  return bestDirection;
}

function applyFocusMaterials(model: SceneModel, focusedId: RfidComponentId | null) {
  for (const entry of model.focusMaterials) {
    if (!focusedId || entry.componentIds.has(focusedId)) {
      entry.mesh.material = entry.original;
      continue;
    }
    const sourceMaterials = Array.isArray(entry.original) ? entry.original : [entry.original];
    const mutedMaterials = Array.isArray(entry.muted) ? entry.muted : [entry.muted];
    for (let index = 0; index < sourceMaterials.length; index++) {
      const source = sourceMaterials[index] as THREE.Material & { color?: THREE.Color };
      const muted = mutedMaterials[index] as THREE.Material & { color?: THREE.Color };
      if (source.color && muted.color) muted.color.copy(source.color).multiplyScalar(0.42);
    }
    entry.mesh.material = entry.muted;
  }
}

function lcdCells(value: string) {
  const cells: string[] = [];
  for (const codePoint of Array.from(value.trim())) {
    if (/^\p{Mark}$/u.test(codePoint) && cells.length > 0) cells[cells.length - 1] += codePoint;
    else cells.push(codePoint);
    if (cells.length === 16) break;
  }
  return cells;
}

function createLedChannel(color: number, idleColor: number): LedChannel {
  return {
    color,
    idleColor: new THREE.Color(idleColor),
    activeColor: new THREE.Color(color),
    light: null,
    glow: null,
    glowMaterial: null,
    materials: [],
    value: 0,
    target: 0,
  };
}

function createLedChannels(): LedChannels {
  return {
    green: createLedChannel(0x08ff3b, 0x041208),
    red: createLedChannel(0xff2038, 0x170608),
  };
}

function updateLedChannel(channel: LedChannel, delta: number) {
  channel.value = THREE.MathUtils.damp(channel.value, channel.target, 26, delta);
  if (Math.abs(channel.target - channel.value) < 0.003) channel.value = channel.target;
  const emissiveIntensity = channel.value * 5.2;
  for (let index = 0; index < channel.materials.length; index++) {
    channel.materials[index].color.lerpColors(channel.idleColor, channel.activeColor, channel.value);
    channel.materials[index].emissiveIntensity = emissiveIntensity;
  }
  if (channel.light) channel.light.intensity = channel.value * 4.8;
  if (channel.glowMaterial) channel.glowMaterial.opacity = channel.value * 0.9;
  return channel.value !== channel.target;
}

function drawLcdMatrix(texture: THREE.CanvasTexture, rasterCanvas: HTMLCanvasElement, lines: [string, string]) {
  const canvas = texture.image as HTMLCanvasElement;
  const context = canvas.getContext("2d");
  const raster = rasterCanvas.getContext("2d", { willReadFrequently: true });
  if (!context || !raster) return;

  const { width, height } = canvas;
  const cellWidth = width / 16;
  const rowCenters = [height * 0.25, height * 0.75];
  raster.clearRect(0, 0, width, height);
  raster.fillStyle = "#ffffff";
  raster.textAlign = "center";
  raster.textBaseline = "middle";
  raster.font = `700 ${Math.round(height * 0.28125)}px "Noto Sans Lao", "Noto Sans Mono", "Courier New", monospace`;

  for (let row = 0; row < 2; row++) {
    lcdCells(lines[row]).forEach((cell, column) => {
      raster.fillText(cell, cellWidth * (column + 0.5), rowCenters[row], cellWidth * 0.92);
    });
  }

  const glyphs = raster.getImageData(0, 0, width, height).data;
  const background = context.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, "#061e46");
  background.addColorStop(0.48, "#0a397a");
  background.addColorStop(1, "#072958");
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);
  context.fillStyle = "rgba(125, 190, 255, 0.08)";
  for (let y = 12; y < height; y += 28) context.fillRect(0, y, width, 1);

  const xStep = width * 0.009765625;
  const yStep = height * 0.04296875;
  const radius = Math.min(width, height) * 0.01015625;
  const sampleRadius = Math.max(2, Math.round(width * 0.001953125));
  context.fillStyle = "#f5fcff";
  context.shadowColor = "rgba(206, 237, 255, 0.7)";
  context.shadowBlur = Math.min(width, height) * 0.01171875;

  for (let row = 0; row < 2; row++) {
    for (let column = 0; column < 16; column++) {
      const centerX = cellWidth * (column + 0.5);
      for (let dotY = 0; dotY < 7; dotY++) {
        const sampleY = Math.round(rowCenters[row] + (dotY - 3) * yStep);
        for (let dotX = 0; dotX < 5; dotX++) {
          const sampleX = Math.round(centerX + (dotX - 2) * xStep);
          let lit = false;
          for (let y = -sampleRadius; y <= sampleRadius && !lit; y++) {
            for (let x = -sampleRadius; x <= sampleRadius; x++) {
              const offset = ((sampleY + y) * width + sampleX + x) * 4 + 3;
              if (glyphs[offset] > 56) {
                lit = true;
                break;
              }
            }
          }
          if (!lit) continue;
          context.beginPath();
          context.arc(centerX + (dotX - 2) * xStep, rowCenters[row] + (dotY - 3) * yStep, radius, 0, Math.PI * 2);
          context.fill();
        }
      }
    }
  }
  context.shadowBlur = 0;
  texture.needsUpdate = true;
}

function cloneModel(source: THREE.Group): SceneModel {
  const scene = source.clone(true);
  const materialCopies = new Map<THREE.Material, THREE.Material>();
  const ownedMaterials: THREE.Material[] = [];
  const cloneMaterial = (material: THREE.Material) => {
    let copy = materialCopies.get(material);
    if (!copy) {
      copy = material.clone();
      materialCopies.set(material, copy);
      ownedMaterials.push(copy);
    }
    return copy;
  };

  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.castShadow = false;
    object.receiveShadow = false;
    object.material = Array.isArray(object.material)
      ? object.material.map(cloneMaterial)
      : cloneMaterial(object.material);
  });

  const isolateEmitter = (name: string) => {
    const object = scene.getObjectByName(name);
    if (!(object instanceof THREE.Mesh)) return null;
    const isolate = (material: THREE.Material) => {
      const copy = material.clone();
      ownedMaterials.push(copy);
      return copy;
    };
    object.material = Array.isArray(object.material)
      ? object.material.map(isolate)
      : isolate(object.material);
    return object;
  };

  const cardNodes = {
    authorized: scene.getObjectByName("RFIDCard") ?? null,
    unauthorized: scene.getObjectByName("BlueFob") ?? null,
  };
  scene.updateMatrixWorld(true);
  const cardOrigins = {
    authorized: cardNodes.authorized?.position.clone() ?? new THREE.Vector3(),
    unauthorized: cardNodes.unauthorized?.position.clone() ?? new THREE.Vector3(),
  };
  const cardOrientations = {
    authorized: cardNodes.authorized?.quaternion.clone() ?? new THREE.Quaternion(),
    unauthorized: cardNodes.unauthorized?.quaternion.clone() ?? new THREE.Quaternion(),
  };
  const cardBounds = {} as Record<RfidCard, CardBounds>;
  const cardCenterOffsets = {} as Record<RfidCard, THREE.Vector3>;
  const cardFaceNormals = {} as Record<RfidCard, THREE.Vector3>;
  const cardDimensions = {} as Record<RfidCard, { thickness: number; width: number; height: number }>;
  for (const card of ["authorized", "unauthorized"] as const) {
    const box = new THREE.Box3();
    const node = cardNodes[card];
    if (node) box.setFromObject(node);
    const center = box.isEmpty() ? cardOrigins[card].clone() : box.getCenter(new THREE.Vector3());
    const size = box.isEmpty() ? new THREE.Vector3(0.9, 0.25, 0.65) : box.getSize(new THREE.Vector3());
    cardBounds[card] = {
      center,
      size,
    };
    cardCenterOffsets[card] = node ? node.worldToLocal(center.clone()) : new THREE.Vector3();
    const dimensions = [size.x, size.y, size.z].sort((a, b) => a - b);
    cardDimensions[card] = { thickness: dimensions[0], width: dimensions[1], height: dimensions[2] };
    const normalAxis = size.x <= size.y && size.x <= size.z
      ? new THREE.Vector3(1, 0, 0)
      : size.y <= size.z
        ? new THREE.Vector3(0, 1, 0)
        : new THREE.Vector3(0, 0, 1);
    cardFaceNormals[card] = node
      ? normalAxis.applyQuaternion(node.getWorldQuaternion(new THREE.Quaternion()).invert()).normalize()
      : normalAxis;
  }

  const targets = {} as Record<RfidComponentId, THREE.Object3D[]>;
  for (const component of RFID_COMPONENTS) targets[component.id] = [];
  const focusMaterials: FocusMaterialEntry[] = [];
  const ignored = [cardNodes.authorized, cardNodes.unauthorized].filter((item): item is THREE.Object3D => item !== null);
  const occluders: THREE.Object3D[] = [];
  const wallColliders: THREE.Mesh[] = [];
  const shell = scene.getObjectByName("Shell") ?? null;
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    if (ignored.some((card) => isWithin(object, card))) return;
    occluders.push(object);
    if (isWithin(object, shell)) wallColliders.push(object);
  });

  return {
    scene,
    targets,
    focusMaterials,
    doorPivot: scene.getObjectByName("DoorPivot") ?? null,
    cards: cardNodes,
    cardOrigins,
    cardOrientations,
    cardCenterOffsets,
    cardFaceNormals,
    cardDimensions,
    cardBounds,
    reader: scene.getObjectByName("RFIDReader") ?? null,
    wallColliders,
    occluders,
    ownedMaterials,
    greenEmitter: isolateEmitter("Detail073"),
    redEmitter: isolateEmitter("Detail074"),
    registryApplied: false,
  };
}

function applyComponentRegistry(model: SceneModel, registry: readonly RfidComponentMetadata[]) {
  if (model.registryApplied) return;
  for (const component of RFID_COMPONENTS) {
    const metadata = registry.find((entry) => entry.id === component.registryId);
    model.targets[component.id] = metadata?.runtimeTransformTargets
      .map((name) => model.scene.getObjectByName(name))
      .filter((object): object is THREE.Object3D => object !== undefined) ?? [];
  }
  const focusMeshes = new Map<THREE.Mesh, FocusMaterialEntry>();
  const mutedMaterialsBySource = new Map<THREE.Material, THREE.Material>();
  const mutedMaterialSets = new Map<string, THREE.Material[]>();
  const getMutedMaterial = (sourceMaterial: THREE.Material) => {
    let muted = mutedMaterialsBySource.get(sourceMaterial);
    if (!muted) {
      muted = sourceMaterial.clone();
      mutedMaterialsBySource.set(sourceMaterial, muted);
      model.ownedMaterials.push(muted);
    }
    return muted;
  };
  for (const component of RFID_COMPONENTS) {
    if (component.id === "lcd" || component.id === "green-led" || component.id === "red-led") continue;
    for (const target of model.targets[component.id]) {
      target.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        const existing = focusMeshes.get(object);
        if (existing) {
          existing.componentIds.add(component.id);
          return;
        }
        const original = object.material;
        let muted: THREE.Material | THREE.Material[];
        if (Array.isArray(original)) {
          const setKey = original.map((material) => material.uuid).join("|");
          let sharedSet = mutedMaterialSets.get(setKey);
          if (!sharedSet) {
            sharedSet = original.map(getMutedMaterial);
            mutedMaterialSets.set(setKey, sharedSet);
          }
          muted = sharedSet;
        } else {
          muted = getMutedMaterial(original);
        }
        focusMeshes.set(object, { mesh: object, original, muted, componentIds: new Set([component.id]) });
      });
    }
  }
  model.focusMaterials.push(...focusMeshes.values());
  model.registryApplied = true;
}

const STATIC_EXPLOSION_COMPONENTS = new Set([
  "resistors",
  "jumper-wires",
  "grass-base",
  "fence",
  "decorative-tree-right",
  "decorative-tree-left",
]);

function smoothStage(progress: number, start: number, end: number) {
  const value = THREE.MathUtils.clamp((progress - start) / (end - start), 0, 1);
  return value * value * (3 - 2 * value);
}

function createExplosionPlan(model: SceneModel, registry: readonly RfidComponentMetadata[]): ExplosionPlan {
  const entries: ExplosionEntry[] = [];
  const roots: THREE.Object3D[] = [];

  for (const component of registry) {
    if (STATIC_EXPLOSION_COMPONENTS.has(component.id)) continue;
    const proposal = new THREE.Vector3(...component.proposedExplodedOffset);
    if (proposal.lengthSq() < 1e-6) continue;
    for (const runtimeName of component.runtimeRootNodeNames) {
      const object = model.scene.getObjectByName(runtimeName);
      if (!object || roots.some((root) => isWithin(object, root))) continue;
      object.updateWorldMatrix(true, false);
      const parent = object.parent;
      const parentQuaternion = parent?.getWorldQuaternion(new THREE.Quaternion()) ?? new THREE.Quaternion();
      const parentScale = parent?.getWorldScale(new THREE.Vector3()) ?? new THREE.Vector3(1, 1, 1);
      const bounds = component.boundingBox.size;
      const projectedSpan = Math.abs(proposal.x / proposal.length()) * bounds[0]
        + Math.abs(proposal.y / proposal.length()) * bounds[1]
        + Math.abs(proposal.z / proposal.length()) * bounds[2];
      const distance = Math.max(proposal.length() * 1.65, Math.min(projectedSpan * 0.16, 1.15));
      const localOffset = proposal.setLength(distance)
        .applyQuaternion(parentQuaternion.invert())
        .divide(parentScale);
      entries.push({
        object,
        origin: object.position.clone(),
        orientation: object.quaternion.clone(),
        scale: object.scale.clone(),
        offset: localOffset,
        layer: ["guardhouse", "entrance-trim", "door-hinge", "window", "decorative-figure"].includes(component.id)
          ? "structure"
          : "electronics",
      });
      roots.push(object);
    }
  }

  const wireMaterials: OpacitySnapshot[] = [];
  const wireComponent = registry.find((component) => component.id === "jumper-wires");
  const seenWireMeshes = new Set<THREE.Mesh>();
  for (const runtimeName of wireComponent?.runtimeMeshNames ?? []) {
    const object = model.scene.getObjectByName(runtimeName);
    if (!(object instanceof THREE.Mesh) || seenWireMeshes.has(object)) continue;
    seenWireMeshes.add(object);
    const clone = (material: THREE.Material) => {
      const copy = material.clone();
      model.ownedMaterials.push(copy);
      wireMaterials.push({ material: copy, opacity: copy.opacity, transparent: copy.transparent, depthWrite: copy.depthWrite, fading: false });
      return copy;
    };
    object.material = Array.isArray(object.material) ? object.material.map(clone) : clone(object.material);
  }

  return { entries, wireMaterials };
}

function applyWireFade(materials: OpacitySnapshot[], fade: number) {
  for (const snapshot of materials) {
    const material = snapshot.material;
    const shouldFade = fade > 0.001;
    if (shouldFade !== snapshot.fading) {
      snapshot.fading = shouldFade;
      material.transparent = shouldFade ? true : snapshot.transparent;
      material.depthWrite = shouldFade ? false : snapshot.depthWrite;
      material.needsUpdate = true;
    }
    material.opacity = shouldFade ? snapshot.opacity * (1 - fade * 0.94) : snapshot.opacity;
  }
}

function fitPortfolioCamera(camera: THREE.Camera, scene: THREE.Group, width: number, height: number, target: THREE.Vector3) {
  if (!(camera instanceof THREE.PerspectiveCamera) || width <= 0 || height <= 0) return null;
  scene.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(scene);
  if (bounds.isEmpty()) return null;
  const center = bounds.getCenter(new THREE.Vector3());
  const direction = camera.position.clone().sub(target);
  if (direction.lengthSq() < 1e-5) direction.set(4.25, 5.28, 11.35);
  direction.normalize();
  camera.aspect = width / height;
  camera.fov = 38;
  camera.position.copy(center).addScaledVector(direction, 1);
  camera.lookAt(center);
  camera.updateMatrixWorld(true);

  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).normalize();
  const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1).normalize();
  let halfWidth = 0;
  let halfHeight = 0;
  let halfDepth = 0;
  const corner = new THREE.Vector3();
  const relative = new THREE.Vector3();
  for (let index = 0; index < 8; index++) {
    corner.set(
      index & 1 ? bounds.max.x : bounds.min.x,
      index & 2 ? bounds.max.y : bounds.min.y,
      index & 4 ? bounds.max.z : bounds.min.z,
    );
    relative.copy(corner).sub(center);
    halfWidth = Math.max(halfWidth, Math.abs(relative.dot(right)));
    halfHeight = Math.max(halfHeight, Math.abs(relative.dot(up)));
    halfDepth = Math.max(halfDepth, Math.abs(relative.dot(direction)));
  }

  const verticalFov = THREE.MathUtils.degToRad(camera.fov);
  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov * 0.5) * camera.aspect);
  const narrowMobile = width <= 600;
  const widthFill = narrowMobile ? 0.84 : width < 900 ? 0.82 : 0.91;
  const heightFill = narrowMobile || height <= 520 ? 0.76 : width < 900 ? 0.86 : 0.89;
  const distanceForWidth = halfDepth + halfWidth / Math.max(0.01, Math.tan(horizontalFov * 0.5) * widthFill);
  const distanceForHeight = halfDepth + halfHeight / Math.max(0.01, Math.tan(verticalFov * 0.5) * heightFill);
  const fittedDistance = Math.max(distanceForWidth, distanceForHeight, halfDepth + 0.75, 1.5) * 1.02;
  const distance = narrowMobile
    ? fittedDistance * 0.72
    : width >= 1200
      ? fittedDistance * 0.82
      : width >= 900
        ? fittedDistance * 1.06
      : fittedDistance;

  camera.position.copy(center).addScaledVector(direction, distance);
  camera.lookAt(center);
  camera.updateProjectionMatrix();
  target.copy(center);
  return distance;
}

function RfidWorld(props: Props) {
  const {
    activeLed,
    annotations,
    canInteract,
    cameraCommand,
    componentFocus,
    doorOpen,
    highlightedAnnotation,
    lcdLines,
    mode,
    onCardDrag,
    onCardScan,
    onCardSelect,
    onDoorSettled,
    onComponentSelect,
    onComponentHover,
    onExplosionComplete,
    onExplosionProgress,
    onMetrics,
    onReaderApproach,
    onReady,
    resetKey,
    scanCommand,
    showComponents,
    explosionCommand,
    reducedMotion,
  } = props;
  const gltf = useLoader(GLTFLoader, "/models/rfid/RFID-v2.glb");
  const { camera, clock, gl, invalidate, scene, size } = useThree();
  const model = useMemo(() => cloneModel(gltf.scene), [gltf]);
  const portfolioTargets = useMemo(() => {
    const targets: Partial<Record<RfidAnnotationId, THREE.Object3D[]>> = {};
    for (const annotation of RFID_PORTFOLIO_ANNOTATIONS) {
      targets[annotation.id] = annotation.nodeNames
        .map((name) => model.scene.getObjectByName(name))
        .filter((object): object is THREE.Object3D => object !== undefined);
    }
    return targets;
  }, [model]);
  const [componentRegistry, setComponentRegistry] = useState<readonly RfidComponentMetadata[] | null>(null);
  useEffect(() => {
    if (mode !== "lab") return;
    let active = true;
    void import("./rfidComponentRegistry").then(({ RFID_COMPONENT_REGISTRY }) => {
      if (active) setComponentRegistry(RFID_COMPONENT_REGISTRY);
    }).catch(() => {
      if (active) setComponentRegistry([]);
    });
    return () => { active = false; };
  }, [mode]);
  useEffect(() => {
    if (mode === "lab" && componentRegistry?.length) applyComponentRegistry(model, componentRegistry);
  }, [componentRegistry, mode, model]);
  const explosionPlan = useMemo(() => createExplosionPlan(model, mode === "lab" ? componentRegistry ?? [] : []), [componentRegistry, mode, model]);
  const modelRef = useRef(model);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraTweenRef = useRef<CameraTween | null>(null);
  const focusRaycasterRef = useRef(new THREE.Raycaster());
  const explosionProgressRef = useRef(0);
  const explosionTweenRef = useRef<ExplosionTween | null>(null);
  const explosionCameraSnapshotRef = useRef<ExplosionCameraSnapshot | null>(null);
  const focusOverviewSnapshotRef = useRef<ExplosionCameraSnapshot | null>(null);
  const lastComponentFocusCommandRef = useRef(0);
  const explosionCameraPathRef = useRef<ExplosionCameraPath | null>(null);
  const explosionDirtyRef = useRef(false);
  const directExplosionCommandRef = useRef(0);
  const lastExplosionCommandRef = useRef(0);
  const explosionNotifyElapsedRef = useRef(0);
  const doorTargetRef = useRef(0);
  const doorSettledRef = useRef<boolean | null>(null);
  const dragRef = useRef<DragSession | null>(null);
  const scanAnimationActiveRef = useRef(false);
  const lastScanCommandRef = useRef(0);
  const proxyRefs = useRef<Partial<Record<RfidCard, THREE.Mesh>>>({});
  const componentProxyRefs = useRef<Partial<Record<RfidComponentId, THREE.Mesh>>>({});
  const cardAnimationsRef = useRef<Partial<Record<RfidCard, CardAnimation>>>({});
  const readerHitboxRef = useRef<THREE.Mesh | null>(null);
  const readerHighlightRef = useRef<THREE.BoxHelper | null>(null);
  const selectedHighlightRef = useRef<THREE.Box3Helper | null>(null);
  const highlightedBoundsRef = useRef(new THREE.Box3());
  const boundsScratchRef = useRef(new THREE.Box3());
  const componentCenterRef = useRef(new THREE.Vector3());
  const componentSizeRef = useRef(new THREE.Vector3());
  const highlightOpacityRef = useRef(0);
  const screenTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 512;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy());
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = true;
    return texture;
  }, [gl]);
  const lcdRasterCanvas = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 512;
    return canvas;
  }, []);
  const screenTextureRef = useRef<THREE.CanvasTexture | null>(null);
  const screenMeshRef = useRef<THREE.Mesh | null>(null);
  const ledChannelsRef = useRef<LedChannels>(createLedChannels());
  const readerNearRef = useRef(false);
  const pointerRaycasterRef = useRef(new THREE.Raycaster());
  const annotationRaycasterRef = useRef(new THREE.Raycaster());
  const pointerHitsRef = useRef<THREE.Intersection[]>([]);
  const annotationHitsRef = useRef<THREE.Intersection[]>([]);
  const pointRef = useRef(new THREE.Vector3());
  const localPointRef = useRef(new THREE.Vector3());
  const readerCenterRef = useRef(new THREE.Vector3());
  const readerNormalRef = useRef(new THREE.Vector3(1, 0, 0));
  const readerWorldQuaternionRef = useRef(new THREE.Quaternion());
  const parentWorldQuaternionRef = useRef(new THREE.Quaternion());
  const dragNormalParentRef = useRef(new THREE.Vector3());
  const readerCenterParentRef = useRef(new THREE.Vector3());
  const dragCenterParentRef = useRef(new THREE.Vector3());
  const dragFaceNormalRef = useRef(new THREE.Vector3());
  const dragAlignmentRef = useRef(new THREE.Quaternion());
  const dragRotationRef = useRef(new THREE.Quaternion());
  const collisionRaycasterRef = useRef(new THREE.Raycaster());
  const collisionHitsRef = useRef<THREE.Intersection[]>([]);
  const collisionStartWorldRef = useRef(new THREE.Vector3());
  const collisionTargetWorldRef = useRef(new THREE.Vector3());
  const collisionDirectionRef = useRef(new THREE.Vector3());
  const collisionNormalRef = useRef(new THREE.Vector3());
  const collisionFaceNormalRef = useRef(new THREE.Vector3());
  const collisionWorldQuaternionRef = useRef(new THREE.Quaternion());
  const collisionNormalMatrixRef = useRef(new THREE.Matrix3());
  const readerHalfExtentRef = useRef(0.04);
  const pointerNdcRef = useRef(new THREE.Vector2());
  const projectionRef = useRef(new THREE.Vector3());
  const boxRef = useRef(new THREE.Box3());
  const cameraDirectionRef = useRef(new THREE.Vector3());
  const annotationElapsedRef = useRef(0);
  const annotationDirtyRef = useRef(true);
  const annotationSideRef = useRef<Partial<Record<RfidAnnotationId, "left" | "right">>>({});
  const activeSampleRef = useRef({ elapsed: 0, frames: 0, frameMs: 0 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const annotationsRef = useRef(annotations);
  const lastCommandRef = useRef(0);

  useEffect(() => { annotationsRef.current = annotations; }, [annotations]);
  useEffect(() => {
    annotationDirtyRef.current = true;
    invalidate();
  }, [invalidate, showComponents]);

  useEffect(() => {
    screenTextureRef.current = screenTexture;
    const text1 = model.scene.getObjectByName("LCDText");
    const text2 = model.scene.getObjectByName("LCDText001");
    if (text1) text1.visible = false;
    if (text2) text2.visible = false;

    let screenMesh: THREE.Mesh | null = null;
    const lcdScreen = model.scene.getObjectByName("LCDScreen");
    if (lcdScreen) {
      boxRef.current.setFromObject(lcdScreen);
      const center = boxRef.current.getCenter(new THREE.Vector3());
      const localSize = new THREE.Vector3(2.35, 0.54, 0.03);
      if (lcdScreen instanceof THREE.Mesh) {
        lcdScreen.geometry.computeBoundingBox();
        lcdScreen.geometry.boundingBox?.getSize(localSize);
      }
      const objectScale = lcdScreen.getWorldScale(new THREE.Vector3());
      const sceneScale = model.scene.getWorldScale(new THREE.Vector3());
      const planeWidth = (localSize.x * objectScale.x) / Math.max(0.001, sceneScale.x);
      const planeHeight = (localSize.y * objectScale.y) / Math.max(0.001, sceneScale.y);
      const planeDepth = localSize.z * objectScale.z;
      const worldQuaternion = lcdScreen.getWorldQuaternion(new THREE.Quaternion());
      const parentQuaternion = model.scene.getWorldQuaternion(new THREE.Quaternion()).invert();
      const faceNormal = new THREE.Vector3(0, 0, 1).applyQuaternion(worldQuaternion).normalize();
      center.addScaledVector(faceNormal, planeDepth * 0.5 + 0.004);
      model.scene.worldToLocal(center);
      const geometry = new THREE.PlaneGeometry(Math.max(0.1, planeWidth * 0.94), Math.max(0.1, planeHeight * 0.88));
      const material = new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false, depthTest: false, depthWrite: false });
      screenMesh = new THREE.Mesh(geometry, material);
      screenMesh.name = "RFID_Lab_Dynamic_LCD";
      screenMesh.renderOrder = 20;
      screenMesh.position.copy(center);
      screenMesh.quaternion.copy(parentQuaternion.multiply(worldQuaternion));
      const lcdAssembly = model.scene.getObjectByName("LCD16x2");
      model.scene.add(screenMesh);
      if (lcdAssembly) lcdAssembly.attach(screenMesh);
      screenMeshRef.current = screenMesh;
    }

    let readerHitbox: THREE.Mesh | null = null;
    if (model.reader) {
      boxRef.current.setFromObject(model.reader);
      const center = boxRef.current.getCenter(new THREE.Vector3());
      const size = boxRef.current.getSize(new THREE.Vector3());
      readerCenterRef.current.copy(center);
      model.reader.getWorldQuaternion(readerWorldQuaternionRef.current);
      readerNormalRef.current.set(1, 0, 0).applyQuaternion(readerWorldQuaternionRef.current).normalize();
      const authorizedOrigin = model.cards.authorized?.getWorldPosition(new THREE.Vector3()) ?? center;
      if (readerNormalRef.current.dot(authorizedOrigin.sub(center)) < 0) readerNormalRef.current.negate();
      readerHalfExtentRef.current = (
        Math.abs(readerNormalRef.current.x) * size.x
        + Math.abs(readerNormalRef.current.y) * size.y
        + Math.abs(readerNormalRef.current.z) * size.z
      ) * 0.5;
      const geometry = new THREE.BoxGeometry(
        Math.max(0.32, size.x + 0.18),
        Math.max(0.7, size.y + 0.16),
        Math.max(0.52, size.z + 0.16),
      );
      readerHitbox = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 }));
      readerHitbox.name = "RFIDReader_Scan_Hitbox";
      readerHitbox.position.copy(center);
      scene.add(readerHitbox);
      model.reader.attach(readerHitbox);
      readerHitboxRef.current = readerHitbox;
      const outline = new THREE.BoxHelper(model.reader, 0x42e4c0);
      outline.visible = false;
      scene.add(outline);
      readerHighlightRef.current = outline;
    }

    let selectedOutline: THREE.Box3Helper | null = null;
    if (mode === "lab" || mode === "portfolio") {
      selectedOutline = new THREE.Box3Helper(new THREE.Box3(), 0x6cf0d0);
      selectedOutline.visible = false;
      const outlineMaterial = selectedOutline.material as THREE.LineBasicMaterial;
      outlineMaterial.transparent = true;
      outlineMaterial.opacity = 0;
      outlineMaterial.depthWrite = false;
      outlineMaterial.toneMapped = false;
      scene.add(selectedOutline);
    }
    selectedHighlightRef.current = selectedOutline;
    onReady();
    invalidate();

    return () => {
      if (screenMesh) {
        screenMesh.removeFromParent();
        screenMesh.geometry.dispose();
        (screenMesh.material as THREE.Material).dispose();
      }
      if (readerHitbox) {
        readerHitbox.removeFromParent();
        readerHitbox.geometry.dispose();
        (readerHitbox.material as THREE.Material).dispose();
      }
      for (const helper of [readerHighlightRef.current, selectedHighlightRef.current]) {
        if (!helper) continue;
        scene.remove(helper);
        helper.geometry.dispose();
        const helperMaterials = helper.material;
        if (Array.isArray(helperMaterials)) helperMaterials.forEach((material) => material.dispose());
        else helperMaterials.dispose();
      }
      model.ownedMaterials.forEach((material) => material.dispose());
      screenTexture.dispose();
      screenTextureRef.current = null;
      readerHitboxRef.current = null;
      readerHighlightRef.current = null;
      selectedHighlightRef.current = null;
      screenMeshRef.current = null;
    };
  }, [invalidate, mode, model, onReady, scene, screenTexture]);

  useEffect(() => {
    canvasRef.current = gl.domElement;
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enableDamping = !reducedMotion;
    controls.dampingFactor = 0.075;
    controls.enablePan = false;
    controls.minDistance = 8.2;
    controls.maxDistance = 24;
    controls.minPolarAngle = 0.055;
    controls.maxPolarAngle = Math.PI - 0.055;
    controls.target.set(...CAMERA_PRESETS.reset.target);
    camera.position.set(...CAMERA_PRESETS.reset.position);
    camera.lookAt(controls.target);
    const onControlStart = () => {
      const tween = cameraTweenRef.current;
      if (!tween) return;
      cameraTweenRef.current = null;
      if (tween.clearFocusSnapshot) {
        focusOverviewSnapshotRef.current = null;
        controls.minDistance = Math.min(8.2, Math.max(1.3, camera.position.distanceTo(controls.target) * 0.84));
      }
      invalidate();
    };
    const onControlsChange = () => {
      annotationDirtyRef.current = true;
      invalidate();
    };
    controls.addEventListener("start", onControlStart);
    controls.addEventListener("change", onControlsChange);
    controls.update();
    controlsRef.current = controls;
    invalidate();
    return () => {
      controls.removeEventListener("start", onControlStart);
      controls.removeEventListener("change", onControlsChange);
      controls.dispose();
      controlsRef.current = null;
      canvasRef.current = null;
    };
  }, [camera, gl, invalidate, reducedMotion]);

  useEffect(() => {
    if (mode !== "portfolio") return;
    const controls = controlsRef.current;
    if (!controls) return;
    const distance = fitPortfolioCamera(camera, model.scene, size.width, size.height, controls.target);
    if (distance !== null) {
      controls.minDistance = Math.min(8.2, Math.max(2.6, distance * 0.56));
      controls.maxDistance = Math.max(24, distance * 2.15);
      controls.update();
    }
    annotationDirtyRef.current = true;
    invalidate();
  }, [camera, invalidate, mode, model, size.height, size.width]);

  useEffect(() => {
    if (cameraCommand.id === 0 || cameraCommand.id === lastCommandRef.current) return;
    lastCommandRef.current = cameraCommand.id;
    const controls = controlsRef.current;
    if (!controls) return;
    const preset = CAMERA_PRESETS[cameraCommand.preset];
    if (mode === "portfolio" && cameraCommand.preset === "reset") {
      camera.position.set(...preset.position);
      controls.target.set(...preset.target);
      const distance = fitPortfolioCamera(camera, model.scene, size.width, size.height, controls.target);
      if (distance !== null) {
        controls.minDistance = Math.min(8.2, Math.max(2.6, distance * 0.56));
        controls.maxDistance = Math.max(24, distance * 2.15);
      }
      controls.update();
      annotationDirtyRef.current = true;
      invalidate();
      return;
    }
    if (reducedMotion) {
      cameraTweenRef.current = null;
      camera.position.set(...preset.position);
      controls.target.set(...preset.target);
      controls.update();
      invalidate();
      return;
    }
    cameraTweenRef.current = {
      fromPosition: camera.position.clone(),
      toPosition: new THREE.Vector3(...preset.position),
      fromTarget: controls.target.clone(),
      toTarget: new THREE.Vector3(...preset.target),
      elapsed: 0,
      duration: 0.62,
    };
    invalidate();
  }, [camera, cameraCommand, invalidate, mode, model, reducedMotion, size.height, size.width]);

  useEffect(() => {
    if (explosionCommand.id === 0 || explosionCommand.id === lastExplosionCommandRef.current) return;
    lastExplosionCommandRef.current = explosionCommand.id;
    const from = explosionProgressRef.current;
    const to = THREE.MathUtils.clamp(explosionCommand.progress, 0, 1);
    const controls = controlsRef.current;
    cameraTweenRef.current = null;
    if (!explosionCameraSnapshotRef.current && to > 0.0001) {
      explosionCameraSnapshotRef.current = {
        position: camera.position.clone(),
        target: controls?.target.clone() ?? new THREE.Vector3(0, 1.42, 0),
      };
    }

    if (Math.abs(to - from) > 0.0001 && explosionCameraSnapshotRef.current) {
      const snapshot = explosionCameraSnapshotRef.current;
      if (to > from && from < 0.22) {
        const end = Math.min(to, 0.22);
        explosionCameraPathRef.current = {
          fromProgress: from,
          toProgress: end,
          fromPosition: camera.position.clone(),
          toPosition: CIRCUIT_CAMERA_POSITION.clone(),
          fromTarget: controls?.target.clone() ?? new THREE.Vector3(0, 1.42, 0),
          toTarget: CIRCUIT_CAMERA_TARGET.clone(),
        };
      } else if (to < from && to < 0.22) {
        const start = Math.min(from, 0.22);
        explosionCameraPathRef.current = {
          fromProgress: start,
          toProgress: to,
          fromPosition: camera.position.clone(),
          toPosition: snapshot.position.clone(),
          fromTarget: controls?.target.clone() ?? new THREE.Vector3(0, 1.42, 0),
          toTarget: snapshot.target.clone(),
        };
      } else {
        explosionCameraPathRef.current = null;
      }
    }

    if (explosionCommand.animate && Math.abs(to - from) > 0.0001) {
      explosionTweenRef.current = { id: explosionCommand.id, from, to, elapsed: 0, duration: 2.15 };
      directExplosionCommandRef.current = 0;
      if (controls) {
        controls.enabled = false;
        controls.enableDamping = false;
      }
    } else {
      explosionTweenRef.current = null;
      explosionProgressRef.current = to;
      explosionDirtyRef.current = true;
      directExplosionCommandRef.current = explosionCommand.id;
      if (controls) {
        controls.enabled = true;
        controls.enableDamping = true;
      }
    }
    invalidate();
  }, [camera, explosionCommand, invalidate]);

  useEffect(() => {
    if (componentFocus.id === 0 || componentFocus.id === lastComponentFocusCommandRef.current) return;
    lastComponentFocusCommandRef.current = componentFocus.id;
    const controls = controlsRef.current;
    if (!controls) return;

    if (!componentFocus.componentId) {
      applyFocusMaterials(model, null);
      const overview = focusOverviewSnapshotRef.current;
      if (!overview) {
        cameraTweenRef.current = null;
        invalidate();
        return;
      }
      cameraTweenRef.current = {
        fromPosition: camera.position.clone(),
        toPosition: overview.position.clone(),
        fromTarget: controls.target.clone(),
        toTarget: overview.target.clone(),
        elapsed: 0,
        duration: reducedMotion ? 0 : 0.95,
        clearFocusSnapshot: true,
        restoreMinDistance: 8.2,
      };
      if (reducedMotion) {
        camera.position.copy(overview.position);
        controls.target.copy(overview.target);
        controls.minDistance = 8.2;
        controls.update();
        cameraTweenRef.current = null;
        focusOverviewSnapshotRef.current = null;
      }
      invalidate();
      return;
    }

    const objects = model.targets[componentFocus.componentId];
    if (!objects?.length) return;
    model.scene.updateMatrixWorld(true);
    const lcdFace = componentFocus.componentId === "lcd" ? screenMeshRef.current : null;
    const focusObjects = lcdFace ? [lcdFace] : objects;
    const bounds = setBoundsFromObjects(focusObjects, highlightedBoundsRef.current, boundsScratchRef.current);
    if (bounds.isEmpty()) return;
    if (!focusOverviewSnapshotRef.current) {
      focusOverviewSnapshotRef.current = { position: camera.position.clone(), target: controls.target.clone() };
    }

    const component = RFID_COMPONENTS.find((item) => item.id === componentFocus.componentId);
    const direction = lcdFace
      ? lcdFace.getWorldDirection(new THREE.Vector3())
      : component?.focusView === "rear"
      ? new THREE.Vector3(-0.14, 0.38, -0.92)
      : component?.focusView === "right"
        ? new THREE.Vector3(1, 0.24, 0.32)
        : component?.focusView === "left"
          ? new THREE.Vector3(-1, 0.24, 0.32)
          : component?.focusView === "top"
            ? new THREE.Vector3(0.08, 1, 0.08)
            : new THREE.Vector3(0.04, 0.12, 1);
    direction.normalize();
    const size = bounds.getSize(componentSizeRef.current);
    const center = bounds.getCenter(componentCenterRef.current);
    const perspective = camera as THREE.PerspectiveCamera;
    const verticalFov = THREE.MathUtils.degToRad(perspective.fov);
    const horizontalFov = 2 * Math.atan(Math.tan(verticalFov * 0.5) * Math.max(0.4, perspective.aspect));
    const fitDistance = Math.max(
      (size.y * 0.5) / Math.tan(verticalFov * 0.5),
      (size.x * 0.5) / Math.tan(horizontalFov * 0.5),
      size.z * 1.25,
      1.8,
    ) * (lcdFace ? 1.9 : 1.58);
    const safeDistance = THREE.MathUtils.clamp(fitDistance, 2.4, 18);
    const visibleDirection = lcdFace
      ? direction.normalize()
      : selectVisibleFocusDirection(direction, center, safeDistance, objects, model.occluders, focusRaycasterRef.current);
    const focusPosition = center.clone().addScaledVector(visibleDirection, safeDistance);
    applyFocusMaterials(model, componentFocus.componentId);
    cameraTweenRef.current = {
      fromPosition: camera.position.clone(),
      toPosition: focusPosition,
      fromTarget: controls.target.clone(),
      toTarget: center.clone(),
      elapsed: 0,
      duration: reducedMotion ? 0 : 0.95,
    };
    controls.minDistance = Math.min(8.2, Math.max(1.3, safeDistance * 0.52));
    controls.enabled = true;
    controls.enableDamping = true;
    if (reducedMotion) {
      camera.position.copy(focusPosition);
      controls.target.copy(center);
      controls.update();
      cameraTweenRef.current = null;
    }
    invalidate();
  }, [camera, componentFocus, invalidate, model, reducedMotion]);

  useEffect(() => {
    doorTargetRef.current = doorOpen ? -Math.PI / 2 : 0;
    doorSettledRef.current = null;
    invalidate();
  }, [doorOpen, invalidate]);

  useEffect(() => {
    const texture = screenTextureRef.current;
    if (!texture) return;
    drawLcdMatrix(texture, lcdRasterCanvas, lcdLines);
    invalidate();
  }, [invalidate, lcdLines, lcdRasterCanvas, screenTexture]);

  useEffect(() => {
    const currentModel = modelRef.current;
    currentModel.scene.updateMatrixWorld(true);
    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = 128;
    glowCanvas.height = 128;
    const glowContext = glowCanvas.getContext("2d");
    if (glowContext) {
      const gradient = glowContext.createRadialGradient(64, 64, 0, 64, 64, 64);
      gradient.addColorStop(0, "rgba(255,255,255,0.52)");
      gradient.addColorStop(0.16, "rgba(255,255,255,0.38)");
      gradient.addColorStop(0.48, "rgba(255,255,255,0.11)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      glowContext.fillStyle = gradient;
      glowContext.fillRect(0, 0, 128, 128);
    }
    const glowTexture = new THREE.CanvasTexture(glowCanvas);
    glowTexture.colorSpace = THREE.SRGBColorSpace;
    glowTexture.minFilter = THREE.LinearFilter;
    glowTexture.magFilter = THREE.LinearFilter;

    const makeChannel = (object: THREE.Object3D | null, color: number, idleColor: number, name: string): LedChannel => {
      const channel = createLedChannel(color, idleColor);
      if (!(object instanceof THREE.Mesh)) return channel;

      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        if (!(material instanceof THREE.MeshStandardMaterial)) continue;
        material.color.copy(channel.idleColor);
        material.emissive.setHex(color);
        material.emissiveIntensity = 0;
        material.toneMapped = false;
        channel.materials.push(material);
      }

      const bounds = new THREE.Box3().setFromObject(object);
      const lensSize = bounds.getSize(new THREE.Vector3());
      const glowDiameter = Math.max(lensSize.x, lensSize.y) * 4.2;
      const light = new THREE.PointLight(color, 0, 1.25, 2);
      light.name = name;
      light.castShadow = false;
      const worldPosition = bounds.getCenter(new THREE.Vector3());
      worldPosition.add(new THREE.Vector3(0, 0, 0.12));
      light.position.copy(currentModel.scene.worldToLocal(worldPosition));
      currentModel.scene.add(light);
      object.attach(light);

      const glowMaterial = new THREE.SpriteMaterial({
        map: glowTexture,
        color,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthTest: true,
        depthWrite: false,
        toneMapped: false,
      });
      const glow = new THREE.Sprite(glowMaterial);
      glow.name = `${name}_Sprite`;
      light.getWorldPosition(worldPosition);
      glow.position.copy(currentModel.scene.worldToLocal(worldPosition));
      glow.scale.set(glowDiameter, glowDiameter, 1);
      glow.renderOrder = 6;
      currentModel.scene.add(glow);
      object.attach(glow);
      channel.light = light;
      channel.glow = glow;
      channel.glowMaterial = glowMaterial;
      return channel;
    };

    const channels: LedChannels = {
      green: makeChannel(currentModel.greenEmitter, 0x08ff3b, 0x041208, "RFID_Lab_Green_LED_Glow"),
      red: makeChannel(currentModel.redEmitter, 0xff2038, 0x170608, "RFID_Lab_Red_LED_Glow"),
    };
    ledChannelsRef.current = channels;
    invalidate();
    return () => {
      channels.green.light?.removeFromParent();
      channels.red.light?.removeFromParent();
      channels.green.glow?.removeFromParent();
      channels.red.glow?.removeFromParent();
      channels.green.glowMaterial?.dispose();
      channels.red.glowMaterial?.dispose();
      glowTexture.dispose();
      if (ledChannelsRef.current === channels) ledChannelsRef.current = createLedChannels();
    };
  }, [invalidate, model]);

  useEffect(() => {
    ledChannelsRef.current.green.target = activeLed === "green" ? 1 : 0;
    ledChannelsRef.current.red.target = activeLed === "red" ? 1 : 0;
    invalidate();
  }, [activeLed, invalidate, model]);

  useEffect(() => {
    const targets = highlightedAnnotation
      ? mode === "portfolio"
        ? portfolioTargets[highlightedAnnotation] ?? []
        : model.targets[highlightedAnnotation as RfidComponentId]
      : [];
    const bounds = setBoundsFromObjects(targets, highlightedBoundsRef.current, boundsScratchRef.current);
    const helper = selectedHighlightRef.current;
    highlightOpacityRef.current = bounds.isEmpty() ? 0 : 0.86;
    if (helper) {
      if (!bounds.isEmpty()) helper.box.copy(bounds);
      helper.visible = !bounds.isEmpty();
    }
    annotationDirtyRef.current = true;
    invalidate();
  }, [highlightedAnnotation, invalidate, mode, model, portfolioTargets]);

  const notifyReaderNear = useCallback((near: boolean) => {
    if (readerNearRef.current === near) return;
    readerNearRef.current = near;
    if (readerHighlightRef.current) readerHighlightRef.current.visible = near;
    onReaderApproach(near);
    invalidate();
  }, [invalidate, onReaderApproach]);

  const syncProxyToCard = useCallback((card: RfidCard) => {
    const node = model.cards[card];
    const proxy = proxyRefs.current[card];
    if (!node || !proxy) return;
    localPointRef.current.copy(model.cardCenterOffsets[card]).multiply(node.scale).applyQuaternion(node.quaternion);
    proxy.position.copy(node.position).add(localPointRef.current);
    proxy.quaternion.copy(node.quaternion);
  }, [model]);

  const beginCardDrag = useCallback((event: ThreeEvent<PointerEvent>, card: RfidCard) => {
    event.stopPropagation();
    if (!canInteract || dragRef.current) return;
    if (event.pointerType === "touch" && event.nativeEvent.isPrimary === false) return;
    const node = model.cards[card];
    if (!node) return;
    cardAnimationsRef.current[card] = undefined;
    onCardSelect(card);
    const capture = event.target as CaptureTarget;
    try { capture.setPointerCapture?.(event.pointerId); } catch { /* Browser may already have cancelled the pointer. */ }
    camera.getWorldDirection(pointRef.current);
    const worldPosition = node.getWorldPosition(localPointRef.current);
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(pointRef.current, worldPosition);
    const parent = node.parent ?? model.scene;
    const pointerLocal = parent.worldToLocal(event.point.clone());
    const baseQuaternion = node.quaternion.clone();
    dragRef.current = {
      card,
      pointerId: event.pointerId,
      target: event.target ?? gl.domElement,
      plane,
      offset: node.position.clone().sub(pointerLocal),
      targetPosition: node.position.clone(),
      targetQuaternion: baseQuaternion.clone(),
      baseQuaternion,
      pointerType: event.pointerType,
      startClientX: event.nativeEvent.clientX,
      startClientY: event.nativeEvent.clientY,
      didMove: false,
    };
    if (controlsRef.current) controlsRef.current.enabled = false;
    if (canvasRef.current) canvasRef.current.style.touchAction = "none";
    onCardDrag(true);
    invalidate();
  }, [camera, canInteract, gl.domElement, invalidate, model, onCardDrag, onCardSelect]);

  const isVisibleReaderHit = useCallback((ray: THREE.Ray) => {
    const hitbox = readerHitboxRef.current;
    const reader = model.reader;
    if (!hitbox || !reader) return false;
    const raycaster = pointerRaycasterRef.current;
    raycaster.ray.copy(ray);
    const hits = pointerHitsRef.current;
    hits.length = 0;
    const readerHit = raycaster.intersectObject(hitbox, false, hits)[0];
    if (!readerHit) return false;
    hits.length = 0;
    const nearestModelHit = raycaster.intersectObjects(model.occluders, false, hits)[0];
    if (!nearestModelHit) return true;
    if (isWithin(nearestModelHit.object, reader)) return true;
    return nearestModelHit.distance >= readerHit.distance - 0.035;
  }, [model]);

  const moveCard = useCallback((event: ThreeEvent<PointerEvent>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.stopPropagation();
    const pointerDeltaX = event.nativeEvent.clientX - drag.startClientX;
    const pointerDeltaY = event.nativeEvent.clientY - drag.startClientY;
    if (pointerDeltaX * pointerDeltaX + pointerDeltaY * pointerDeltaY > 64) drag.didMove = true;
    const node = model.cards[drag.card];
    if (!node || !event.ray.intersectPlane(drag.plane, pointRef.current)) return;
    const parent = node.parent ?? model.scene;
    const parentQuaternion = parent.getWorldQuaternion(parentWorldQuaternionRef.current);
    const parentQuaternionInverse = dragRotationRef.current.copy(parentQuaternion).invert();
    const normalInParent = dragNormalParentRef.current.copy(readerNormalRef.current).applyQuaternion(parentQuaternionInverse).normalize();
    const readerCenterInParent = readerCenterParentRef.current.copy(readerCenterRef.current);
    parent.worldToLocal(readerCenterInParent);
    const localPointer = parent.worldToLocal(localPointRef.current.copy(pointRef.current));
    drag.targetPosition.copy(localPointer).add(drag.offset);
    drag.targetQuaternion.copy(drag.baseQuaternion);
    const near = isVisibleReaderHit(event.ray);
    notifyReaderNear(near);
    if (near) {
      dragFaceNormalRef.current.copy(model.cardFaceNormals[drag.card]).applyQuaternion(drag.baseQuaternion).normalize();
      dragAlignmentRef.current.setFromUnitVectors(dragFaceNormalRef.current, normalInParent);
      drag.targetQuaternion.copy(dragAlignmentRef.current).multiply(drag.baseQuaternion);
      const dimensions = model.cardDimensions[drag.card];
      const targetCenter = dragCenterParentRef.current.copy(readerCenterInParent)
        .addScaledVector(normalInParent, readerHalfExtentRef.current + dimensions.thickness * 0.5 + 0.018);
      localPointRef.current.copy(model.cardCenterOffsets[drag.card]).multiply(node.scale).applyQuaternion(drag.targetQuaternion);
      drag.targetPosition.copy(targetCenter).sub(localPointRef.current);
    } else {
      const dimensions = model.cardDimensions[drag.card];
      dragFaceNormalRef.current.copy(model.cardFaceNormals[drag.card]).applyQuaternion(drag.baseQuaternion).normalize();
      const alignment = Math.abs(dragFaceNormalRef.current.dot(normalInParent));
      const projectedHalf = dimensions.thickness * 0.5 * alignment
        + Math.max(dimensions.width, dimensions.height) * 0.5 * Math.sqrt(Math.max(0, 1 - alignment * alignment));
      localPointRef.current.copy(model.cardCenterOffsets[drag.card]).multiply(node.scale).applyQuaternion(drag.targetQuaternion);
      dragCenterParentRef.current.copy(drag.targetPosition).add(localPointRef.current);
      const signedDistance = dragCenterParentRef.current.sub(readerCenterInParent).dot(normalInParent);
      const minimumDistance = readerHalfExtentRef.current + projectedHalf + 0.018;
      if (signedDistance < minimumDistance) drag.targetPosition.addScaledVector(normalInParent, minimumDistance - signedDistance);
    }

    if (model.wallColliders.length > 0) {
      localPointRef.current.copy(model.cardCenterOffsets[drag.card]).multiply(node.scale).applyQuaternion(node.quaternion);
      collisionStartWorldRef.current.copy(node.position).add(localPointRef.current);
      parent.localToWorld(collisionStartWorldRef.current);
      localPointRef.current.copy(model.cardCenterOffsets[drag.card]).multiply(node.scale).applyQuaternion(drag.targetQuaternion);
      collisionTargetWorldRef.current.copy(drag.targetPosition).add(localPointRef.current);
      parent.localToWorld(collisionTargetWorldRef.current);
      collisionDirectionRef.current.subVectors(collisionTargetWorldRef.current, collisionStartWorldRef.current);
      const travelDistance = collisionDirectionRef.current.length();
      if (travelDistance > 0.001) {
        collisionDirectionRef.current.multiplyScalar(1 / travelDistance);
        const wallRaycaster = collisionRaycasterRef.current;
        wallRaycaster.set(collisionStartWorldRef.current, collisionDirectionRef.current);
        wallRaycaster.near = 0;
        wallRaycaster.far = travelDistance;
        const wallHits = collisionHitsRef.current;
        wallHits.length = 0;
        wallRaycaster.intersectObjects(model.wallColliders, false, wallHits);
        const wallHit = wallHits[0];
        if (wallHit) {
          collisionWorldQuaternionRef.current.copy(parentQuaternion).multiply(drag.targetQuaternion);
          collisionFaceNormalRef.current.copy(model.cardFaceNormals[drag.card])
            .applyQuaternion(collisionWorldQuaternionRef.current).normalize();
          if (wallHit.face) {
            collisionNormalMatrixRef.current.getNormalMatrix(wallHit.object.matrixWorld);
            collisionNormalRef.current.copy(wallHit.face.normal).applyNormalMatrix(collisionNormalMatrixRef.current).normalize();
          } else {
            collisionNormalRef.current.copy(readerNormalRef.current);
          }
          const faceAlignment = Math.abs(collisionFaceNormalRef.current.dot(collisionNormalRef.current));
          const dimensions = model.cardDimensions[drag.card];
          const clearance = dimensions.thickness * 0.5 * faceAlignment
            + Math.max(dimensions.width, dimensions.height) * 0.5 * Math.sqrt(Math.max(0, 1 - faceAlignment * faceAlignment))
            + 0.016;
          const safeDistance = Math.max(0, wallHit.distance - clearance);
          collisionTargetWorldRef.current.copy(collisionStartWorldRef.current)
            .addScaledVector(collisionDirectionRef.current, safeDistance);
          parent.worldToLocal(collisionTargetWorldRef.current);
          localPointRef.current.copy(model.cardCenterOffsets[drag.card])
            .multiply(node.scale).applyQuaternion(drag.targetQuaternion);
          drag.targetPosition.copy(collisionTargetWorldRef.current).sub(localPointRef.current);
        }
      }
    }
    invalidate();
  }, [invalidate, isVisibleReaderHit, model, notifyReaderNear]);

  const animateCardHome = useCallback((card: RfidCard, delay: number) => {
    const node = model.cards[card];
    if (!node) return;
    cardAnimationsRef.current[card] = {
      start: clock.elapsedTime,
      delay,
      duration: 0.42,
      from: node.position.clone(),
      to: model.cardOrigins[card].clone(),
      fromQuaternion: node.quaternion.clone(),
      toQuaternion: model.cardOrientations[card].clone(),
    };
    invalidate();
  }, [clock, invalidate, model]);

  const animateCardToReader = useCallback((card: RfidCard) => {
    if (!canInteract || dragRef.current || scanAnimationActiveRef.current) return;
    const node = model.cards[card];
    if (!node || !model.reader) return;
    onCardSelect(card);
    if (reducedMotion) {
      node.position.copy(model.cardOrigins[card]);
      node.quaternion.copy(model.cardOrientations[card]);
      syncProxyToCard(card);
      notifyReaderNear(false);
      onCardScan(card);
      invalidate();
      return;
    }

    const parent = node.parent ?? model.scene;
    const parentQuaternionInverse = parent.getWorldQuaternion(parentWorldQuaternionRef.current).invert();
    const normalInParent = dragNormalParentRef.current.copy(readerNormalRef.current).applyQuaternion(parentQuaternionInverse).normalize();
    const readerCenter = readerCenterParentRef.current.copy(readerCenterRef.current);
    parent.worldToLocal(readerCenter);
    const faceNormal = dragFaceNormalRef.current.copy(model.cardFaceNormals[card]).applyQuaternion(node.quaternion).normalize();
    const targetQuaternion = dragAlignmentRef.current.setFromUnitVectors(faceNormal, normalInParent).multiply(node.quaternion);
    const dimensions = model.cardDimensions[card];
    readerCenter.addScaledVector(normalInParent, readerHalfExtentRef.current + dimensions.thickness * 0.5 + 0.018);
    const cardCenterOffset = localPointRef.current.copy(model.cardCenterOffsets[card]).multiply(node.scale).applyQuaternion(targetQuaternion);
    const targetPosition = readerCenter.sub(cardCenterOffset).clone();

    scanAnimationActiveRef.current = true;
    cardAnimationsRef.current[card] = {
      start: clock.elapsedTime,
      delay: 0,
      duration: 0.48,
      from: node.position.clone(),
      to: targetPosition,
      fromQuaternion: node.quaternion.clone(),
      toQuaternion: targetQuaternion.clone(),
      phase: "scan",
    };
    notifyReaderNear(true);
    invalidate();
  }, [canInteract, clock, invalidate, model, notifyReaderNear, onCardScan, onCardSelect, reducedMotion, syncProxyToCard]);

  useEffect(() => {
    if (!scanCommand || scanCommand.id === 0 || scanCommand.id === lastScanCommandRef.current) return;
    lastScanCommandRef.current = scanCommand.id;
    animateCardToReader(scanCommand.card);
  }, [animateCardToReader, scanCommand]);

  const finishCardDrag = useCallback((event: ThreeEvent<PointerEvent>, cancelled = false) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.stopPropagation();
    const finalX = event.nativeEvent.clientX - drag.startClientX;
    const finalY = event.nativeEvent.clientY - drag.startClientY;
    const wasTap = !cancelled && !drag.didMove && finalX * finalX + finalY * finalY <= 64;
    const shouldScan = !cancelled && !wasTap && isVisibleReaderHit(event.ray);
    const capture = drag.target as CaptureTarget;
    dragRef.current = null;
    try { capture.releasePointerCapture?.(drag.pointerId); } catch { /* Capture may have ended already. */ }
    if (canvasRef.current) canvasRef.current.style.touchAction = mode === "portfolio" ? "none" : "pan-y pinch-zoom";
    if (controlsRef.current) controlsRef.current.enabled = true;
    notifyReaderNear(false);
    onCardDrag(false);
    if (shouldScan) {
      onCardScan(drag.card);
      animateCardHome(drag.card, 0.72);
    } else if (wasTap) {
      animateCardToReader(drag.card);
    } else {
      animateCardHome(drag.card, 0);
    }
    invalidate();
  }, [animateCardHome, animateCardToReader, invalidate, isVisibleReaderHit, mode, notifyReaderNear, onCardDrag, onCardScan]);

  const abortActiveDrag = useCallback(() => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    try { (drag.target as CaptureTarget).releasePointerCapture?.(drag.pointerId); } catch { /* The pointer may already be released. */ }
    if (canvasRef.current) canvasRef.current.style.touchAction = mode === "portfolio" ? "none" : "pan-y pinch-zoom";
    if (controlsRef.current) controlsRef.current.enabled = true;
    notifyReaderNear(false);
    onCardDrag(false);
    animateCardHome(drag.card, 0);
    invalidate();
  }, [animateCardHome, invalidate, mode, notifyReaderNear, onCardDrag]);

  useEffect(() => {
    const abort = () => abortActiveDrag();
    const onVisibility = () => { if (document.hidden) abort(); };
    const makePointerEvent = (event: PointerEvent) => {
      const rect = gl.domElement.getBoundingClientRect();
      pointerNdcRef.current.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      pointerRaycasterRef.current.setFromCamera(pointerNdcRef.current, camera);
      return {
        pointerId: event.pointerId,
        pointerType: event.pointerType,
        nativeEvent: event,
        ray: pointerRaycasterRef.current.ray,
        stopPropagation: () => {},
        preventDefault: () => {},
      } as unknown as ThreeEvent<PointerEvent>;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (dragRef.current?.pointerId !== event.pointerId) return;
      event.preventDefault();
      event.stopPropagation();
      moveCard(makePointerEvent(event));
    };
    const onPointerUp = (event: PointerEvent) => {
      if (dragRef.current?.pointerId !== event.pointerId) return;
      event.preventDefault();
      event.stopPropagation();
      finishCardDrag(makePointerEvent(event));
    };
    const onPointerCancel = (event: PointerEvent) => {
      if (dragRef.current?.pointerId !== event.pointerId) return;
      event.preventDefault();
      event.stopPropagation();
      abort();
    };
    const onLostPointerCapture = (event: PointerEvent) => {
      if (dragRef.current?.pointerId !== event.pointerId) return;
      event.preventDefault();
      event.stopPropagation();
      abort();
    };
    const onWindowPointerCancel = (event: PointerEvent) => {
      if (dragRef.current?.pointerId !== event.pointerId) return;
      if (event.cancelable) event.preventDefault();
      event.stopPropagation();
      abort();
    };
    const canvas = gl.domElement;
    window.addEventListener("blur", abort);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointerMove, true);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onWindowPointerCancel, true);
    canvas.addEventListener("pointercancel", onPointerCancel, true);
    canvas.addEventListener("lostpointercapture", onLostPointerCapture, true);
    return () => {
      window.removeEventListener("blur", abort);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove, true);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onWindowPointerCancel, true);
      canvas.removeEventListener("pointercancel", onPointerCancel, true);
      canvas.removeEventListener("lostpointercapture", onLostPointerCapture, true);
    };
  }, [abortActiveDrag, camera, finishCardDrag, gl, moveCard]);

  useEffect(() => {
    abortActiveDrag();
    const currentModel = modelRef.current;
    scanAnimationActiveRef.current = false;
    for (const card of ["authorized", "unauthorized"] as const) {
      const node = currentModel.cards[card];
      if (node) {
        node.position.copy(currentModel.cardOrigins[card]);
        node.quaternion.copy(currentModel.cardOrientations[card]);
      }
      cardAnimationsRef.current[card] = undefined;
      syncProxyToCard(card);
    }
    notifyReaderNear(false);
    invalidate();
  }, [abortActiveDrag, invalidate, model, notifyReaderNear, resetKey, syncProxyToCard]);

  useEffect(() => {
    if (mode === "portfolio") return;
    const canvas = gl.domElement;
    const stopTouchScrollOnCard = (event: TouchEvent) => {
      if (!canInteract || event.touches.length !== 1) return;
      const rect = canvas.getBoundingClientRect();
      const touch = event.touches[0];
      pointerNdcRef.current.set(
        ((touch.clientX - rect.left) / rect.width) * 2 - 1,
        -((touch.clientY - rect.top) / rect.height) * 2 + 1,
      );
      pointerRaycasterRef.current.setFromCamera(pointerNdcRef.current, camera);
      const hitCard = (["authorized", "unauthorized"] as const).some((card) => {
        const proxy = proxyRefs.current[card];
        return Boolean(proxy && pointerRaycasterRef.current.intersectObject(proxy, false).length);
      });
      if (hitCard && event.cancelable) event.preventDefault();
    };
    const stopTouchScrollDuringDrag = (event: TouchEvent) => {
      if (dragRef.current?.pointerType === "touch" && event.cancelable) event.preventDefault();
    };
    canvas.addEventListener("touchstart", stopTouchScrollOnCard, { passive: false });
    canvas.addEventListener("touchmove", stopTouchScrollDuringDrag, { passive: false });
    return () => {
      canvas.removeEventListener("touchstart", stopTouchScrollOnCard);
      canvas.removeEventListener("touchmove", stopTouchScrollDuringDrag);
    };
  }, [camera, canInteract, gl, mode]);

  const syncComponentProxies = useCallback((progress: number) => {
    if (mode !== "lab") return;
    model.scene.updateMatrixWorld(true);
    const selectable = progress >= 0.88;
    for (const component of RFID_COMPONENTS) {
      const proxy = componentProxyRefs.current[component.id];
      const objects = model.targets[component.id];
      if (!proxy || !objects?.length) continue;
      const bounds = setBoundsFromObjects(objects, highlightedBoundsRef.current, boundsScratchRef.current);
      if (bounds.isEmpty()) {
        proxy.visible = false;
        continue;
      }
      proxy.position.copy(bounds.getCenter(componentCenterRef.current));
      proxy.scale.copy(bounds.getSize(componentSizeRef.current));
      proxy.scale.x = Math.max(0.08, proxy.scale.x * 1.16);
      proxy.scale.y = Math.max(0.08, proxy.scale.y * 1.16);
      proxy.scale.z = Math.max(0.08, proxy.scale.z * 1.16);
      proxy.visible = selectable;
    }
  }, [mode, model]);

  useEffect(() => {
    if (mode !== "lab") return;
    syncComponentProxies(explosionProgressRef.current);
    invalidate();
  }, [invalidate, mode, syncComponentProxies]);

  useFrame((frame, rawDelta) => {
    const currentModel = modelRef.current;
    const delta = Math.min(rawDelta, 0.05);
    if (frame.camera instanceof THREE.PerspectiveCamera && size.height > 0) {
      const minimumTouchSize = 48;
      const worldUnitsPerCssPixel =
        (2 * Math.tan(THREE.MathUtils.degToRad(frame.camera.fov) * 0.5)) / size.height;
      for (const card of ["authorized", "unauthorized"] as const) {
        const proxy = proxyRefs.current[card];
        if (!proxy) continue;
        const distance = frame.camera.position.distanceTo(proxy.position);
        const minimumWorldExtent = minimumTouchSize * distance * worldUnitsPerCssPixel;
        const geometry = proxy.geometry as THREE.BoxGeometry;
        const { width, height, depth } = geometry.parameters;
        const scaleX = Math.max(1, minimumWorldExtent / Math.max(width, 0.001));
        const scaleY = Math.max(1, minimumWorldExtent / Math.max(height, 0.001));
        const scaleZ = Math.max(1, minimumWorldExtent / Math.max(depth, 0.001));
        if (
          Math.abs(proxy.scale.x - scaleX) > 0.001 ||
          Math.abs(proxy.scale.y - scaleY) > 0.001 ||
          Math.abs(proxy.scale.z - scaleZ) > 0.001
        ) {
          proxy.scale.set(scaleX, scaleY, scaleZ);
        }
      }
    }
    const greenLedAnimating = updateLedChannel(ledChannelsRef.current.green, delta);
    const redLedAnimating = updateLedChannel(ledChannelsRef.current.red, delta);
    let active = greenLedAnimating || redLedAnimating;
    const highlight = selectedHighlightRef.current;
    if (highlight) {
      const material = highlight.material as THREE.LineBasicMaterial;
      const targetOpacity = highlightOpacityRef.current;
      const currentOpacity = material.opacity;
      const nextOpacity = THREE.MathUtils.damp(currentOpacity, targetOpacity, 12, delta);
      material.opacity = Math.abs(targetOpacity - nextOpacity) < 0.01 ? targetOpacity : nextOpacity;
      highlight.visible = targetOpacity > 0 || material.opacity > 0.015;
      if (Math.abs(targetOpacity - material.opacity) > 0.01) active = true;
    }
    const controls = controlsRef.current;
    if (controls) {
      const tween = cameraTweenRef.current;
      if (tween) {
        tween.elapsed = Math.min(1, tween.elapsed + delta / tween.duration);
        const eased = tween.elapsed * tween.elapsed * (3 - 2 * tween.elapsed);
        frame.camera.position.lerpVectors(tween.fromPosition, tween.toPosition, eased);
        controls.target.lerpVectors(tween.fromTarget, tween.toTarget, eased);
        if (tween.elapsed >= 1 && tween.restoreMinDistance !== undefined) controls.minDistance = tween.restoreMinDistance;
        controls.update();
        if (tween.elapsed >= 1) {
          cameraTweenRef.current = null;
          if (tween.clearFocusSnapshot) focusOverviewSnapshotRef.current = null;
        } else active = true;
      } else if (controls.update()) {
        active = true;
      }
    }

    const explosionTween = explosionTweenRef.current;
    let explosionComplete = false;
    let shouldApplyExplosion = explosionDirtyRef.current;
    if (explosionTween) {
      explosionTween.elapsed = Math.min(explosionTween.duration, explosionTween.elapsed + delta);
      const linear = explosionTween.elapsed / explosionTween.duration;
      const eased = linear * linear * (3 - 2 * linear);
      explosionProgressRef.current = THREE.MathUtils.lerp(explosionTween.from, explosionTween.to, eased);
      shouldApplyExplosion = true;
      explosionComplete = linear >= 1;
      if (explosionComplete) {
        explosionProgressRef.current = explosionTween.to;
        explosionTweenRef.current = null;
      }
    }

    if (shouldApplyExplosion) {
      const progress = explosionProgressRef.current;
      for (const entry of explosionPlan.entries) {
        const amount = entry.layer === "structure"
          ? smoothStage(progress, 0.22, 0.53)
          : smoothStage(progress, 0.53, 0.88);
        entry.object.position.copy(entry.origin).addScaledVector(entry.offset, amount);
        entry.object.quaternion.copy(entry.orientation);
        entry.object.scale.copy(entry.scale);
      }
      applyWireFade(explosionPlan.wireMaterials, smoothStage(progress, 0.53, 0.9));
      currentModel.scene.updateMatrixWorld(true);
      syncComponentProxies(progress);
      if (highlightedAnnotation) {
        const highlightedObjects = currentModel.targets[highlightedAnnotation as RfidComponentId];
        const highlightedBounds = setBoundsFromObjects(highlightedObjects, highlightedBoundsRef.current, boundsScratchRef.current);
        if (!highlightedBounds.isEmpty() && highlight) highlight.box.copy(highlightedBounds);
      }

      const cameraPath = explosionCameraPathRef.current;
      if (cameraPath && controls) {
        const denominator = cameraPath.toProgress - cameraPath.fromProgress;
        const linear = denominator >= 0
          ? THREE.MathUtils.clamp((progress - cameraPath.fromProgress) / Math.max(0.0001, denominator), 0, 1)
          : THREE.MathUtils.clamp((cameraPath.fromProgress - progress) / Math.max(0.0001, -denominator), 0, 1);
        const cameraAmount = linear * linear * (3 - 2 * linear);
        frame.camera.position.lerpVectors(cameraPath.fromPosition, cameraPath.toPosition, cameraAmount);
        controls.target.lerpVectors(cameraPath.fromTarget, cameraPath.toTarget, cameraAmount);
        controls.update();
        if (linear >= 1) explosionCameraPathRef.current = null;
      }

      annotationDirtyRef.current = true;
      explosionDirtyRef.current = false;
      if (progress <= 0.0001) {
        explosionCameraSnapshotRef.current = null;
        explosionCameraPathRef.current = null;
        focusOverviewSnapshotRef.current = null;
        if (controls) {
          controls.enabled = true;
          controls.enableDamping = true;
        }
      }

      if (explosionTween) {
        explosionNotifyElapsedRef.current += delta;
        if (explosionNotifyElapsedRef.current >= 0.1 || explosionComplete) {
          explosionNotifyElapsedRef.current = 0;
          onExplosionProgress(explosionTween.id, progress);
        }
        if (explosionComplete) {
          if (controls) {
            controls.enabled = true;
            controls.enableDamping = true;
          }
          onExplosionComplete(explosionTween.id, progress);
        } else {
          active = true;
        }
      } else if (directExplosionCommandRef.current !== 0) {
        const id = directExplosionCommandRef.current;
        directExplosionCommandRef.current = 0;
        onExplosionProgress(id, progress);
        onExplosionComplete(id, progress);
      }
    }

    const door = currentModel.doorPivot;
    if (door) {
      const target = doorTargetRef.current;
      door.rotation.y = THREE.MathUtils.damp(door.rotation.y, target, 9, delta);
      const settled = Math.abs(door.rotation.y - target) < 0.002;
      if (settled) {
        door.rotation.y = target;
      const isOpen = target < 0;
        if (doorSettledRef.current !== isOpen) {
          doorSettledRef.current = isOpen;
          onDoorSettled(isOpen);
        }
      } else active = true;
    }

    const drag = dragRef.current;
    if (drag) {
      const node = currentModel.cards[drag.card];
      if (node) {
        const positionBlend = 1 - Math.exp(-22 * delta);
        const rotationBlend = 1 - Math.exp(-18 * delta);
        node.position.lerp(drag.targetPosition, positionBlend);
        node.quaternion.slerp(drag.targetQuaternion, rotationBlend);
        syncProxyToCard(drag.card);
      }
      active = true;
    }

    for (const card of ["authorized", "unauthorized"] as const) {
      const animation = cardAnimationsRef.current[card];
      const node = currentModel.cards[card];
      if (!animation || !node) continue;
      const progress = THREE.MathUtils.clamp((frame.clock.elapsedTime - animation.start - animation.delay) / animation.duration, 0, 1);
      if (frame.clock.elapsedTime < animation.start + animation.delay) {
        active = true;
        continue;
      }
      const eased = 1 - Math.pow(1 - progress, 3);
      node.position.lerpVectors(animation.from, animation.to, eased);
      node.quaternion.slerpQuaternions(animation.fromQuaternion, animation.toQuaternion, eased);
      syncProxyToCard(card);
      if (progress >= 1) {
        if (animation.phase === "scan") {
          notifyReaderNear(false);
          onCardScan(card);
          cardAnimationsRef.current[card] = {
            start: frame.clock.elapsedTime,
            delay: 0.16,
            duration: 0.48,
            from: node.position.clone(),
            to: currentModel.cardOrigins[card].clone(),
            fromQuaternion: node.quaternion.clone(),
            toQuaternion: currentModel.cardOrientations[card].clone(),
            phase: "return",
          };
          active = true;
        } else {
          cardAnimationsRef.current[card] = undefined;
          if (animation.phase === "return") scanAnimationActiveRef.current = false;
        }
      } else active = true;
    }

    if (mode === "portfolio") {
      annotationElapsedRef.current += delta;
      const updatePortfolioAnnotations = annotationDirtyRef.current || annotationElapsedRef.current >= 0.1;
      if (updatePortfolioAnnotations) {
        annotationDirtyRef.current = false;
        annotationElapsedRef.current = 0;
        const width = gl.domElement.clientWidth;
        const height = gl.domElement.clientHeight;
        const direction = cameraDirectionRef.current.copy(frame.camera.position);
        if (controls) direction.sub(controls.target);
        let view: RfidView;
        if (Math.abs(direction.y) > Math.max(Math.abs(direction.x), Math.abs(direction.z)) * 1.22) view = "top";
        else if (direction.z > 0.28) view = "front";
        else if (direction.z < -0.28) view = "rear";
        else view = direction.x >= 0 ? "right" : "left";

        const projectedBounds = { left: width, right: 0, top: height, bottom: 0 };
        setBoundsFromObjects([currentModel.scene], boxRef.current, boundsScratchRef.current);
        if (!boxRef.current.isEmpty()) {
          for (let cornerIndex = 0; cornerIndex < 8; cornerIndex++) {
            pointRef.current.set(
              cornerIndex & 1 ? boxRef.current.max.x : boxRef.current.min.x,
              cornerIndex & 2 ? boxRef.current.max.y : boxRef.current.min.y,
              cornerIndex & 4 ? boxRef.current.max.z : boxRef.current.min.z,
            );
            projectionRef.current.copy(pointRef.current).project(frame.camera);
            const x = (projectionRef.current.x * 0.5 + 0.5) * width;
            const y = (-projectionRef.current.y * 0.5 + 0.5) * height;
            projectedBounds.left = Math.min(projectedBounds.left, x);
            projectedBounds.right = Math.max(projectedBounds.right, x);
            projectedBounds.top = Math.min(projectedBounds.top, y);
            projectedBounds.bottom = Math.max(projectedBounds.bottom, y);
          }
        }
        const visibleEntries: Array<{
          id: RfidAnnotationId;
          preferredSide: "left" | "right";
          side: "left" | "right";
          priority: number;
          label: HTMLElement;
          path: SVGPathElement;
          anchor: SVGCircleElement | null;
          x: number;
          y: number;
          width: number;
          height: number;
        }> = [];

        if (showComponents && width > 0 && height > 0) {
          for (const annotation of RFID_PORTFOLIO_ANNOTATIONS) {
            const objects = portfolioTargets[annotation.id];
            const label = annotationsRef.current.labels.current[annotation.id];
            const path = annotationsRef.current.paths?.current[annotation.id];
            const anchor = annotationsRef.current.anchors?.current[annotation.id] ?? null;
            if (!objects?.length || !label || !path || !annotation.view.includes(view)) continue;
            setBoundsFromObjects(objects, boxRef.current, boundsScratchRef.current);
            if (boxRef.current.isEmpty()) continue;
            boxRef.current.getCenter(pointRef.current);
            projectionRef.current.copy(pointRef.current).project(frame.camera);
            if (projectionRef.current.z <= -1 || projectionRef.current.z >= 1
              || projectionRef.current.x <= -1.12 || projectionRef.current.x >= 1.12
              || projectionRef.current.y <= -1.12 || projectionRef.current.y >= 1.12) continue;

            pointerNdcRef.current.set(projectionRef.current.x, projectionRef.current.y);
            const raycaster = annotationRaycasterRef.current;
            raycaster.setFromCamera(pointerNdcRef.current, frame.camera);
            const hits = annotationHitsRef.current;
            const annotationOccluded = (target: THREE.Object3D, targetPoint: THREE.Vector3) => {
              raycaster.far = Math.max(0, frame.camera.position.distanceTo(targetPoint) - 0.045);
              hits.length = 0;
              raycaster.intersectObjects(currentModel.occluders, false, hits);
              return hits.some((hit) => !isWithin(hit.object, target));
            };
            // The front LEDs are a paired annotation. Test both actual LED nodes;
            // a ray to the midpoint between them often lands on the LCD housing.
            const frontMounted = view === "front" && (annotation.id === "lcd" || annotation.id === "green-led");
            const occluded = frontMounted
              ? false
              : annotation.id === "green-led"
              ? objects.every((object) => {
                  setBoundsFromObjects([object], boxRef.current, boundsScratchRef.current);
                  if (boxRef.current.isEmpty()) return true;
                  boxRef.current.getCenter(pointRef.current);
                  projectionRef.current.copy(pointRef.current).project(frame.camera);
                  if (projectionRef.current.z <= -1 || projectionRef.current.z >= 1
                    || Math.abs(projectionRef.current.x) > 1.12 || Math.abs(projectionRef.current.y) > 1.12) return true;
                  pointerNdcRef.current.set(projectionRef.current.x, projectionRef.current.y);
                  raycaster.setFromCamera(pointerNdcRef.current, frame.camera);
                  return annotationOccluded(object, pointRef.current);
                })
                : annotationOccluded(objects[0], pointRef.current);
            if (occluded) continue;

            setBoundsFromObjects(objects, boxRef.current, boundsScratchRef.current);
            boxRef.current.getCenter(pointRef.current);
            projectionRef.current.copy(pointRef.current).project(frame.camera);
            pointerNdcRef.current.set(projectionRef.current.x, projectionRef.current.y);
            raycaster.setFromCamera(pointerNdcRef.current, frame.camera);

            let priority = annotation.priority;
            if (activeLed === "green" && annotation.id === "green-led") priority = -2;
            if (activeLed === "red" && annotation.id === "red-led") priority = -2;
            visibleEntries.push({
              id: annotation.id,
              preferredSide: annotation.side,
              side: annotation.side,
              priority,
              label,
              path,
              anchor,
              x: (projectionRef.current.x * 0.5 + 0.5) * width,
              y: (-projectionRef.current.y * 0.5 + 0.5) * height,
              width: label.offsetWidth || 128,
              height: label.offsetHeight || 34,
            });
          }
        }

        for (const annotation of RFID_PORTFOLIO_ANNOTATIONS) {
          const label = annotationsRef.current.labels.current[annotation.id];
          const path = annotationsRef.current.paths?.current[annotation.id];
          const anchor = annotationsRef.current.anchors?.current[annotation.id];
          setOverlayDataFlag(label, "visible", "false");
          setOverlayDataFlag(path, "visible", "false");
          setOverlayDataFlag(anchor, "visible", "false");
          setOverlayDataFlag(path, "highlighted", "false");
          setOverlayDataFlag(label, "highlighted", highlightedAnnotation === annotation.id ? "true" : "false");
        }

        const compactLayout = width <= 768;
        const maxLabels = compactLayout ? 4 : width < 1200 ? 5 : 6;
        const selectedEntries = visibleEntries.sort((left, right) => left.priority - right.priority || left.y - right.y).slice(0, maxLabels);
        const sideGap = THREE.MathUtils.clamp(width * 0.045, 34, 92);
        for (const entry of selectedEntries) {
          const leftX = projectedBounds.left - sideGap - entry.width * 0.5;
          const rightX = projectedBounds.right + sideGap + entry.width * 0.5;
          const leftFits = leftX - entry.width * 0.5 >= 8 && leftX + entry.width * 0.5 <= width - 8;
          const rightFits = rightX - entry.width * 0.5 >= 8 && rightX + entry.width * 0.5 <= width - 8;
          let nextSide = entry.preferredSide;
          if (view !== "front") {
            const leftCost = leftFits ? Math.abs(entry.x - leftX) : Number.POSITIVE_INFINITY;
            const rightCost = rightFits ? Math.abs(entry.x - rightX) : Number.POSITIVE_INFINITY;
            nextSide = leftCost <= rightCost ? "left" : "right";
            const previousSide = annotationSideRef.current[entry.id];
            if (previousSide && (previousSide === "left" ? leftFits : rightFits)) {
              const previousCost = previousSide === "left" ? leftCost : rightCost;
              const candidateCost = nextSide === "left" ? leftCost : rightCost;
              if (previousCost <= candidateCost + 28) nextSide = previousSide;
            }
          }
          if (!(nextSide === "left" ? leftFits : rightFits)) nextSide = nextSide === "left" ? "right" : "left";
          if (!(nextSide === "left" ? leftFits : rightFits)) continue;
          entry.side = nextSide;
          annotationSideRef.current[entry.id] = nextSide;
        }

        const showEntry = (entry: (typeof selectedEntries)[number], labelX: number, labelY: number, pathData: string, stagger: number) => {
          if (entry.label.dataset.entered !== "true") {
            entry.label.dataset.entered = "true";
            entry.label.style.setProperty("--entrance-delay", reducedMotion ? "0ms" : `${stagger * 58}ms`);
            if (!reducedMotion) entry.label.dataset.entering = "true";
            if (entry.path.dataset.entered !== "true") {
              entry.path.dataset.entered = "true";
              entry.path.style.setProperty("--entrance-delay", reducedMotion ? "0ms" : `${stagger * 58}ms`);
              if (!reducedMotion) entry.path.dataset.entering = "true";
            }
            if (entry.anchor && entry.anchor.dataset.entered !== "true") {
              entry.anchor.dataset.entered = "true";
              entry.anchor.style.setProperty("--entrance-delay", reducedMotion ? "0ms" : `${stagger * 58}ms`);
              if (!reducedMotion) entry.anchor.dataset.entering = "true";
            }
          }
          entry.label.style.transform = `translate3d(${labelX}px, ${labelY}px, 0) translate(-50%, -50%)`;
          if (entry.label.dataset.visible !== "true") entry.label.dataset.visible = "true";
          entry.path.setAttribute("d", pathData);
          if (entry.path.dataset.visible !== "true") entry.path.dataset.visible = "true";
          const isHighlighted = highlightedAnnotation === entry.id ? "true" : "false";
          if (entry.path.dataset.highlighted !== isHighlighted) entry.path.dataset.highlighted = isHighlighted;
          if (entry.label.dataset.highlighted !== isHighlighted) entry.label.dataset.highlighted = isHighlighted;
          if (entry.anchor) {
            entry.anchor.setAttribute("cx", `${entry.x}px`);
            entry.anchor.setAttribute("cy", `${entry.y}px`);
            if (entry.anchor.dataset.visible !== "true") entry.anchor.dataset.visible = "true";
          }
        };

        if (compactLayout) {
          for (const side of ["left", "right"] as const) {
            const sideEntries = selectedEntries.filter((entry) => entry.side === side).sort((left, right) => left.y - right.y);
            const candidates = sideEntries.length > 2 ? [sideEntries[0], sideEntries[sideEntries.length - 1]] : sideEntries;
            candidates.forEach((entry, index) => {
              if (!entry) return;
              const isTop = candidates.length === 1 ? entry.y <= (projectedBounds.top + projectedBounds.bottom) * 0.5 : index === 0;
              const columnX = width * (side === "left" ? 0.22 : 0.78);
              const halfWidth = entry.width * 0.5;
              const halfHeight = entry.height * 0.5;
              const labelY = isTop
                ? projectedBounds.top - 18 - halfHeight
                : projectedBounds.bottom + 18 + halfHeight;
              const fits = columnX - halfWidth >= 8 && columnX + halfWidth <= width - 8
                && (isTop ? labelY - halfHeight >= 8 : labelY + halfHeight <= height - 8);
              if (!fits) return;
              const edgeY = isTop ? labelY + halfHeight + 3 : labelY - halfHeight - 3;
              const diagonalX = entry.x + (side === "left" ? -1 : 1) * 8;
              const diagonalY = entry.y + (isTop ? -1 : 1) * 6;
              const pathData = `M ${entry.x} ${entry.y} L ${diagonalX} ${diagonalY} L ${diagonalX} ${edgeY} L ${columnX} ${edgeY}`;
              showEntry(entry, columnX, labelY, pathData, index + (side === "right" ? 2 : 0));
            });
          }
        } else {
          const placed: Array<{ entry: (typeof selectedEntries)[number]; x: number; y: number }> = [];
          const lineGap = 10;
          const edgeMargin = 16;
          for (const side of ["left", "right"] as const) {
            const sideEntries = selectedEntries.filter((entry) => entry.side === side).sort((left, right) => left.y - right.y);
            while (sideEntries.reduce((sum, entry) => sum + entry.height, 0) + Math.max(0, sideEntries.length - 1) * lineGap > height - edgeMargin * 2) {
              const lowestPriority = sideEntries.reduce((worst, entry) => entry.priority > worst.priority ? entry : worst);
              sideEntries.splice(sideEntries.indexOf(lowestPriority), 1);
            }
            let cursor = edgeMargin;
            const sidePositions = sideEntries.map((entry) => {
              const y = Math.max(entry.y, cursor + entry.height * 0.5);
              cursor = y + entry.height * 0.5 + lineGap;
              return { entry, x: projectedBounds[side] + (side === "left" ? -sideGap : sideGap) + (side === "left" ? -entry.width * 0.5 : entry.width * 0.5), y };
            });
            if (sidePositions.length) {
              const bottom = sidePositions[sidePositions.length - 1];
              const overflow = bottom.y + bottom.entry.height * 0.5 - (height - edgeMargin);
              if (overflow > 0) sidePositions.forEach((position) => { position.y -= overflow; });
              const top = sidePositions[0];
              const underflow = edgeMargin - (top.y - top.entry.height * 0.5);
              if (underflow > 0) sidePositions.forEach((position) => { position.y += underflow; });
              placed.push(...sidePositions);
            }
          }
          placed.forEach(({ entry, x, y }, index) => {
            const edgeX = entry.side === "left" ? x + entry.width * 0.5 : x - entry.width * 0.5;
            const outward = entry.side === "left" ? -1 : 1;
            const diagonalX = entry.x + outward * 12;
            const verticalOffset = THREE.MathUtils.clamp(y - entry.y, -12, 12);
            const diagonalY = entry.y + (Math.abs(verticalOffset) < 8
              ? (entry.y < height * 0.5 ? 10 : -10)
              : verticalOffset);
            const pathData = `M ${entry.x} ${entry.y} L ${diagonalX} ${diagonalY} L ${edgeX} ${diagonalY} L ${edgeX} ${y}`;
            showEntry(entry, x, y, pathData, index);
          });
        }
      }
    }

    if (mode === "lab") {
    annotationElapsedRef.current += delta;
    const updateAnnotations = annotationDirtyRef.current || annotationElapsedRef.current >= 0.1;
    if (showComponents && updateAnnotations) {
      annotationDirtyRef.current = false;
      annotationElapsedRef.current = 0;
      const width = gl.domElement.clientWidth;
      const height = gl.domElement.clientHeight;
      const direction = cameraDirectionRef.current.copy(frame.camera.position);
      if (controls) direction.sub(controls.target);
      let view: RfidView;
      if (Math.abs(direction.y) > Math.max(Math.abs(direction.x), Math.abs(direction.z)) * 1.22) view = "top";
      else if (direction.z > 0.28) view = "front";
      else if (direction.z < -0.28) view = "rear";
      else view = direction.x >= 0 ? "right" : "left";

      const sides = {
        left: RFID_COMPONENTS.filter((component) => (componentFocus.componentId ? component.id === componentFocus.componentId : component.view.includes(view)) && component.side === "left"),
        right: RFID_COMPONENTS.filter((component) => (componentFocus.componentId ? component.id === componentFocus.componentId : component.view.includes(view)) && component.side === "right"),
      };
      const visibleIds = new Set<RfidComponentId>();
      for (const side of ["left", "right"] as const) {
        const entries = sides[side].flatMap((component) => {
          const objects = currentModel.targets[component.id];
          const label = annotationsRef.current.labels.current[component.id];
          const line = annotationsRef.current.lines.current[component.id];
          if (!objects?.length || !label || !line) return [];
          setBoundsFromObjects(objects, boxRef.current, boundsScratchRef.current);
          if (boxRef.current.isEmpty()) return [];
          boxRef.current.getCenter(pointRef.current);
          projectionRef.current.copy(pointRef.current).project(frame.camera);
          if (projectionRef.current.z <= -1 || projectionRef.current.z >= 1
            || projectionRef.current.x <= -1.12 || projectionRef.current.x >= 1.12
            || projectionRef.current.y <= -1.12 || projectionRef.current.y >= 1.12) return [];
          pointerNdcRef.current.set(projectionRef.current.x, projectionRef.current.y);
          const distanceToTarget = frame.camera.position.distanceTo(pointRef.current);
          const raycaster = annotationRaycasterRef.current;
          raycaster.setFromCamera(pointerNdcRef.current, frame.camera);
          raycaster.far = Math.max(0, distanceToTarget - 0.045);
          const hits = annotationHitsRef.current;
          hits.length = 0;
          raycaster.intersectObjects(currentModel.occluders, false, hits);
          const occluded = hits.some((hit) => !objects.some((object) => isWithin(hit.object, object)));
          if (occluded) return [];
          visibleIds.add(component.id);
          label.style.display = "block";
          return [{
            component,
            label,
            line,
            x: (projectionRef.current.x * 0.5 + 0.5) * width,
            y: (-projectionRef.current.y * 0.5 + 0.5) * height,
          }];
        });
        entries.sort((a, b) => a.y - b.y);
        const top = 12;
        const bottom = height - 12;
        const gap = 7;
        let cursor = top;
        const positioned = entries.map((entry) => {
          const labelHeight = Math.max(30, entry.label.offsetHeight || 38);
          const minY = top + labelHeight * 0.5;
          const maxY = bottom - labelHeight * 0.5;
          const labelY = Math.max(Math.min(entry.y, maxY), Math.max(minY, cursor + labelHeight * 0.5));
          cursor = labelY + labelHeight * 0.5 + gap;
          return { ...entry, labelHeight, labelY };
        });
        if (positioned.length > 0) {
          const last = positioned[positioned.length - 1];
          const overflow = Math.max(0, last.labelY + last.labelHeight * 0.5 - bottom);
          if (overflow > 0) positioned.forEach((entry) => { entry.labelY -= overflow; });
          const first = positioned[0];
          if (first.labelY - first.labelHeight * 0.5 < top) {
            const totalHeight = positioned.reduce((sum, entry) => sum + entry.labelHeight, 0);
            const fitGap = positioned.length > 1
              ? Math.max(2, (height - top * 2 - totalHeight) / (positioned.length - 1))
              : 0;
            let y = top + (height - top * 2 - totalHeight - fitGap * (positioned.length - 1)) * 0.5;
            positioned.forEach((entry) => {
              entry.labelY = y + entry.labelHeight * 0.5;
              y += entry.labelHeight + fitGap;
            });
          }
        }
        positioned.forEach((entry) => {
          const labelWidth = entry.label.offsetWidth || 96;
          const preferredX = side === "left" ? width * 0.115 : width * 0.885;
          const labelX = side === "left"
            ? Math.max(labelWidth * 0.5 + 7, preferredX)
            : Math.min(width - labelWidth * 0.5 - 7, preferredX);
          entry.label.style.left = `${labelX}px`;
          entry.label.style.top = `${entry.labelY}px`;
          entry.line.style.display = "block";
          entry.line.setAttribute("x1", `${(entry.x / width) * 100}%`);
          entry.line.setAttribute("y1", `${(entry.y / height) * 100}%`);
          entry.line.setAttribute("x2", `${(labelX / width) * 100}%`);
          entry.line.setAttribute("y2", `${(entry.labelY / height) * 100}%`);
        });
      }
      for (const component of RFID_COMPONENTS) {
        if (visibleIds.has(component.id)) continue;
        const label = annotationsRef.current.labels.current[component.id];
        const line = annotationsRef.current.lines.current[component.id];
        if (label) label.style.display = "none";
        if (line) line.style.display = "none";
      }
      if (readerHighlightRef.current?.visible && currentModel.reader) readerHighlightRef.current.update();
    } else if (!showComponents) {
      for (const component of RFID_COMPONENTS) {
        const label = annotationsRef.current.labels.current[component.id];
        const line = annotationsRef.current.lines.current[component.id];
        if (label) label.style.display = "none";
        if (line) line.style.display = "none";
      }
    }
    }

    const sample = activeSampleRef.current;
    const measuredDelta = Number.isFinite(rawDelta) && rawDelta >= 0 ? rawDelta : delta;
    if (mode === "lab" && onMetrics && (!Number.isFinite(rawDelta) || rawDelta < 0 || rawDelta > 0.25)) {
      // Demand rendering can leave long gaps at rest. Do not count the first
      // wake-up frame as one giant frame time in the active-scene sample.
      sample.elapsed = 0;
      sample.frames = 0;
      sample.frameMs = 0;
    } else if (mode === "lab" && onMetrics) {
      sample.elapsed += measuredDelta;
      sample.frames += 1;
      sample.frameMs += measuredDelta * 1000;
      if (sample.elapsed >= 1) {
        onMetrics?.({
          fps: Math.round(sample.frames / sample.elapsed),
          frameTime: sample.frameMs / sample.frames,
          drawCalls: gl.info.render.calls,
          triangles: gl.info.render.triangles,
        });
        activeSampleRef.current = { elapsed: 0, frames: 0, frameMs: 0 };
      }
    }

    if (active || dragRef.current) invalidate();
  });

  const onProxyPointerMove = useCallback((event: ThreeEvent<PointerEvent>) => moveCard(event), [moveCard]);
  const onProxyPointerUp = useCallback((event: ThreeEvent<PointerEvent>) => finishCardDrag(event), [finishCardDrag]);
  const onProxyCancel = useCallback((event: ThreeEvent<PointerEvent>) => finishCardDrag(event, true), [finishCardDrag]);

  return (
    <>
      <ambientLight intensity={1.45} color="#e6f6f2" />
      <directionalLight position={[5.5, 8.5, 7]} intensity={2.05} color="#fff8ec" />
      <directionalLight position={[-7, 4.5, -4]} intensity={1.35} color="#70d6c7" />
      <directionalLight position={[1, 5, -8]} intensity={0.85} color="#8bb8ff" />
      <primitive object={model.scene} />
      {mode === "lab" && RFID_COMPONENTS.map((component) => (
        <mesh
          key={`component-${component.id}`}
          ref={(mesh) => { componentProxyRefs.current[component.id] = mesh ?? undefined; }}
          name={`RFID_Focus_Hitbox_${component.registryId}`}
          onClick={(event) => {
            if (event.delta > 8 || explosionProgressRef.current < 0.88) return;
            event.stopPropagation();
            onComponentSelect(component.id);
          }}
          onPointerEnter={() => {
            if (dragRef.current || explosionProgressRef.current < 0.88) return;
            gl.domElement.style.cursor = "pointer";
            onComponentHover(component.id);
          }}
          onPointerLeave={() => {
            if (!dragRef.current) gl.domElement.style.cursor = "auto";
            onComponentHover(null);
          }}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial transparent opacity={0} colorWrite={false} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {(["authorized", "unauthorized"] as const).map((card) => {
        const bounds = model.cardBounds[card];
        const padding = card === "authorized" ? [0.08, 0.12, 0.08] : [0.12, 0.12, 0.12];
        const args: [number, number, number] = [bounds.size.x + padding[0], bounds.size.y + padding[1], bounds.size.z + padding[2]];
        return (
          <mesh
            key={card}
            ref={(mesh) => { proxyRefs.current[card] = mesh ?? undefined; }}
            position={bounds.center}
            onPointerDown={(event) => beginCardDrag(event, card)}
            onPointerMove={onProxyPointerMove}
            onPointerUp={onProxyPointerUp}
            onPointerCancel={onProxyCancel}
            onLostPointerCapture={onProxyCancel}
            onPointerEnter={() => { if (gl.domElement.style.cursor !== "grabbing") gl.domElement.style.cursor = canInteract ? "grab" : "default"; }}
            onPointerLeave={() => { if (!dragRef.current) gl.domElement.style.cursor = "auto"; }}
          >
            <boxGeometry args={args} />
            <meshBasicMaterial transparent opacity={0} colorWrite={false} depthWrite={false} />
          </mesh>
        );
      })}
    </>
  );
}

function RfidWebglFallback({ text, onFallback }: { text: string; onFallback?: () => void }) {
  useEffect(() => { onFallback?.(); }, [onFallback]);
  return <div className="rfid-lab-webgl-fallback" role="status">{text}</div>;
}

export default function RfidScene(props: Props) {
  return (
    <Canvas
      className="rfid-lab-canvas"
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: CAMERA_PRESETS.reset.position, fov: 38, near: 0.1, far: 80 }}
      gl={{ antialias: true, alpha: props.mode === "portfolio", powerPreference: "high-performance", stencil: false, depth: true }}
      onPointerMissed={props.mode === "portfolio" ? () => props.onCanvasMissed?.() : undefined}
      onCreated={({ gl }) => { gl.setClearColor("#071113", props.mode === "portfolio" ? 0 : 1); gl.info.autoReset = true; }}
      fallback={<RfidWebglFallback text={props.webglFallbackText ?? "3D is unavailable. Use the controls below to scan a card."} onFallback={props.onWebglFallback} />}
    >
      <Suspense fallback={null}>
        <RfidWorld {...props} />
      </Suspense>
    </Canvas>
  );
}

