"use client";

import { Suspense, createElement, useCallback, useEffect, useMemo, useRef, type MutableRefObject, type RefObject } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import {
  CuboidCollider,
  Physics,
  RigidBody,
  interactionGroups,
  useBeforePhysicsStep,
  useRapier,
  type RapierRigidBody,
} from "@react-three/rapier";
import { SiArduino, SiGithub, SiNodedotjs, SiPostgresql, SiPython, SiTypescript } from "react-icons/si";
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  DoubleSide,
  EquirectangularReflectionMapping,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  NoColorSpace,
  Plane,
  PlaneGeometry,
  Quaternion,
  Ray,
  RepeatWrapping,
  SRGBColorSpace,
  Sphere,
  Texture,
  TextureLoader,
  TorusGeometry,
  Vector3,
  type BufferAttribute as BufferAttributeType,
  type InstancedMesh,
  type Mesh,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export interface LanyardTuning {
  gravity: number;
  linearDamping: number;
  angularDamping: number;
  ropeLength: number;
  maxExtensionPercent: number;
  springStiffness: number;
  springDamping: number;
  cardMass: number;
  debug: boolean;
}

export interface LanyardFrameMetrics {
  fps: number;
  frameTimeMs: number;
  extensionMeters: number;
  tetherLengthMeters: number;
  cardHeightMeters: number;
  renderedCardHeightMeters: number;
  transformGapMeters: number;
  projectedCardYpx: number;
  springLoadNewtons: number;
  physicsSteps: number;
}

export type LanyardReleaseReason = "pointerup" | "pointercancel" | "lostpointercapture" | "blur" | "tab-hidden" | "inactive" | "unmount";

export type LanyardSceneLayout = "playground" | "hero";

interface LanyardElasticSceneProps {
  eventSource: RefObject<HTMLElement | null>;
  cardTouchTargetRef?: RefObject<HTMLElement | null>;
  strapTouchTargetRef?: RefObject<SVGPathElement | null>;
  flipActionRef?: MutableRefObject<(() => void) | null>;
  tuning: LanyardTuning;
  layout?: LanyardSceneLayout;
  active?: boolean;
  resetToken?: number;
  onReady?: () => void;
  onMetrics?: (metrics: LanyardFrameMetrics) => void;
  onDragState?: (active: boolean) => void;
  onRelease?: (reason: LanyardReleaseReason) => void;
}

const FRONT_ART_URL = "/portfolio/ALIC-CARD-FRONT-optimized.webp";
const CARD_WIDTH = 2;
const CARD_HEIGHT = CARD_WIDTH * 1.5;
const CARD_ATTACHMENT_Y = CARD_HEIGHT / 2 + 0.11;
const PLAYGROUND_ANCHOR_X = 0;
const PLAYGROUND_ANCHOR_Y = 4.15;
const HERO_ANCHOR_X = 2.13;
const HERO_CAMERA_ZOOM = 160;
const HERO_ANCHOR_TOP_GAP = 0.08;
const HERO_MIN_REST_LENGTH = 1.15;
const HERO_MAX_REST_LENGTH = 1.65;
const STRAP_WIDTH = 0.14;
const RIBBON_DIVISIONS = 64;
const STITCH_WIDTH = 0.009;
const LOGO_SPACING = 0.72;
const LOGO_LENGTH = STRAP_WIDTH * 0.9 * (512 / 128);
const DYNAMIC_BODY = 0 as Parameters<RapierRigidBody["setBodyType"]>[0];
const KINEMATIC_POSITION_BODY = 2 as Parameters<RapierRigidBody["setBodyType"]>[0];
const ZERO = { x: 0, y: 0, z: 0 } as const;
const NO_COLLISION_GROUPS = interactionGroups([0], []);

function makeLanyardTextures() {
  const width = 512;
  const height = 128;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = width;
  colorCanvas.height = height;
  const colorContext = colorCanvas.getContext("2d");
  if (!colorContext) throw new Error("Unable to prepare the ALIC lanyard texture");

  colorContext.fillStyle = "#080b0d";
  colorContext.fillRect(0, 0, width, height);
  for (let y = 0; y < height; y += 4) {
    colorContext.fillStyle = y % 8 === 0 ? "rgba(168, 187, 188, 0.085)" : "rgba(0, 0, 0, 0.18)";
    colorContext.fillRect(0, y, width, 1);
  }
  for (let x = 0; x < width; x += 4) {
    colorContext.fillStyle = x % 8 === 0 ? "rgba(151, 169, 170, 0.075)" : "rgba(0, 0, 0, 0.15)";
    colorContext.fillRect(x, 0, 1, height);
  }
  colorContext.fillStyle = "rgba(165, 185, 186, 0.07)";
  colorContext.fillRect(34, 0, 3, height);
  colorContext.fillRect(width - 37, 0, 3, height);

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 256;
  bumpCanvas.height = 64;
  const bumpContext = bumpCanvas.getContext("2d");
  if (!bumpContext) throw new Error("Unable to prepare the ALIC fabric detail map");
  bumpContext.fillStyle = "#808080";
  bumpContext.fillRect(0, 0, bumpCanvas.width, bumpCanvas.height);
  for (let y = 0; y < bumpCanvas.height; y += 3) {
    bumpContext.fillStyle = y % 6 === 0 ? "#a1a1a1" : "#696969";
    bumpContext.fillRect(0, y, bumpCanvas.width, 1);
  }
  for (let x = 0; x < bumpCanvas.width; x += 4) {
    bumpContext.fillStyle = x % 8 === 0 ? "rgba(177, 177, 177, 0.68)" : "rgba(76, 76, 76, 0.58)";
    bumpContext.fillRect(x, 0, 1, bumpCanvas.height);
  }

  const color = new CanvasTexture(colorCanvas);
  color.colorSpace = SRGBColorSpace;
  color.wrapT = RepeatWrapping;
  color.anisotropy = 4;
  color.magFilter = LinearFilter;
  color.minFilter = LinearMipmapLinearFilter;
  color.generateMipmaps = true;
  color.needsUpdate = true;

  const bump = new CanvasTexture(bumpCanvas);
  bump.colorSpace = NoColorSpace;
  bump.wrapT = RepeatWrapping;
  bump.anisotropy = 4;
  bump.magFilter = LinearFilter;
  bump.minFilter = LinearMipmapLinearFilter;
  bump.generateMipmaps = true;
  bump.needsUpdate = true;

  const logoCanvas = document.createElement("canvas");
  logoCanvas.width = 128;
  logoCanvas.height = 512;
  const logoContext = logoCanvas.getContext("2d");
  if (!logoContext) throw new Error("Unable to prepare the ALIC ribbon print texture");
  logoContext.textAlign = "center";
  logoContext.textBaseline = "middle";
  logoContext.save();
  logoContext.translate(logoCanvas.width / 2, logoCanvas.height / 2);
  logoContext.rotate(-Math.PI / 2);
  logoContext.font = "800 84px Arial, sans-serif";
  logoContext.lineJoin = "round";
  logoContext.lineWidth = 12;
  logoContext.strokeStyle = "rgba(5, 9, 10, 0.82)";
  logoContext.strokeText("ALIC", 0, 0);
  logoContext.fillStyle = "#f3f8f7";
  logoContext.fillText("ALIC", 0, 0);
  logoContext.restore();

  const logo = new CanvasTexture(logoCanvas);
  logo.colorSpace = SRGBColorSpace;
  logo.anisotropy = 2;
  logo.magFilter = LinearFilter;
  logo.minFilter = LinearMipmapLinearFilter;
  logo.generateMipmaps = true;
  logo.needsUpdate = true;
  return { color, bump, logo };
}

function makeStudioEnvironment() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to prepare the studio reflection environment");

  const base = context.createLinearGradient(0, 0, 0, canvas.height);
  base.addColorStop(0, "#819092");
  base.addColorStop(0.3, "#293436");
  base.addColorStop(0.68, "#11191a");
  base.addColorStop(1, "#778486");
  context.fillStyle = base;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const panels = [
    { x: 26, width: 68, color: "rgba(238, 250, 249, 0.68)" },
    { x: 172, width: 42, color: "rgba(206, 224, 226, 0.38)" },
    { x: 318, width: 74, color: "rgba(237, 247, 246, 0.58)" },
    { x: 444, width: 28, color: "rgba(49, 224, 183, 0.32)" },
  ];
  for (const panel of panels) {
    const gradient = context.createLinearGradient(panel.x, 0, panel.x + panel.width, 0);
    gradient.addColorStop(0, "rgba(255, 255, 255, 0)");
    gradient.addColorStop(0.5, panel.color);
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
    context.fillStyle = gradient;
    context.fillRect(panel.x, 12, panel.width, canvas.height - 24);
  }

  const texture = new CanvasTexture(canvas);
  texture.mapping = EquirectangularReflectionMapping;
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 2;
  texture.needsUpdate = true;
  return texture;
}

function makeCredentialBackTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1152;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to prepare the ALIC credential reverse artwork");

  context.fillStyle = "#080a0b";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = "#27413f";
  context.lineWidth = 3;
  context.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);
  context.fillStyle = "#31e0b7";
  context.fillRect(54, 70, 64, 7);
  context.fillStyle = "#f2f6f5";
  context.font = "900 90px Arial, sans-serif";
  context.textAlign = "left";
  context.fillText("ALIC", 54, 180);
  context.fillStyle = "#7b9295";
  context.font = "600 24px Arial, sans-serif";
  context.letterSpacing = "5px";
  context.fillText("BACKEND DEVELOPER", 58, 228);
  context.letterSpacing = "0px";
  context.strokeStyle = "#294145";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(54, 270);
  context.lineTo(714, 270);
  context.stroke();

  let texture: CanvasTexture | null = null;
  const technologies = [
    ["TYPESCRIPT", SiTypescript],
    ["NODE.JS", SiNodedotjs],
    ["POSTGRESQL", SiPostgresql],
    ["PYTHON", SiPython],
    ["GITHUB", SiGithub],
    ["ARDUINO", SiArduino],
  ] as const;
  context.font = "700 25px Arial, sans-serif";
  context.textBaseline = "middle";
  technologies.forEach(([name, BrandIcon], index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = 58 + column * 326;
    const y = 330 + row * 85;
    const svg = renderToStaticMarkup(createElement(BrandIcon, { size: 52, color: "#31e0b7" })).replace(/currentColor/g, "#31e0b7");
    const logo = new Image();
    logo.onload = () => {
      context.drawImage(logo, x, y - 14, 27, 27);
      if (texture) texture.needsUpdate = true;
    };
    logo.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    context.fillStyle = "#dce6e6";
    context.fillText(name, x + 38, y);
  });

  context.strokeStyle = "#294145";
  context.beginPath();
  context.moveTo(54, 850);
  context.lineTo(714, 850);
  context.stroke();
  context.fillStyle = "#7b9295";
  context.font = "600 20px Arial, sans-serif";
  context.letterSpacing = "3px";
  context.fillText("PORTFOLIO", 58, 900);
  context.letterSpacing = "0px";
  context.fillStyle = "#31e0b7";
  context.font = "700 42px Arial, sans-serif";
  context.fillText("liccy.site", 58, 970);
  context.fillStyle = "#677b7f";
  context.font = "500 18px Arial, sans-serif";
  context.fillText("SIKUNYA PHOMMAVANH", 58, 1020);

  texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 2;
  return texture;
}

interface DragState {
  pointerId: number;
  body: RapierRigidBody;
  captureTarget: HTMLElement & {
    hasPointerCapture?: (pointerId: number) => boolean;
    releasePointerCapture?: (pointerId: number) => void;
  };
  plane: Plane;
  offset: Vector3;
  last: Vector3;
  lastTarget: Vector3;
  velocity: Vector3;
  angularVelocity: Vector3;
  rotation: Quaternion;
  deltaRotation: Quaternion;
  inverseRotation: Quaternion;
  horizontalTurn: Quaternion;
  verticalTurn: Quaternion;
  depthTurn: Quaternion;
  axis: Vector3;
  position: Vector3;
  anchorPosition: Vector3;
  attachment: Vector3;
  topOffset: Vector3;
  lastClientX: number;
  lastClientY: number;
  didMove: boolean;
  lastTime: number;
}

interface FlipState {
  from: Quaternion;
  to: Quaternion;
  step: number;
  durationSteps: number;
}

const PHYSICS_STEP = 1 / 60;
const TAP_DRAG_THRESHOLD = 10;
const FLIP_DURATION_STEPS = 27;

function isFiniteVector(value: { x: number; y: number; z: number }) {
  return Number.isFinite(value.x) && Number.isFinite(value.y) && Number.isFinite(value.z);
}

function isFiniteQuaternion(value: { x: number; y: number; z: number; w: number }) {
  return Number.isFinite(value.x) && Number.isFinite(value.y) && Number.isFinite(value.z) && Number.isFinite(value.w);
}

function releaseDrag(
  dragRef: MutableRefObject<DragState | null>,
  pointerId: number,
  reason: LanyardReleaseReason,
  onDragState?: (active: boolean) => void,
  onRelease?: (reason: LanyardReleaseReason) => void,
  lostCapture = false
) {
  const drag = dragRef.current;
  if (!drag || drag.pointerId !== pointerId) return;
  dragRef.current = null;
  drag.captureTarget.classList.remove("is-lanyard-dragging");

  if (!lostCapture) {
    try {
      if (!drag.captureTarget.hasPointerCapture || drag.captureTarget.hasPointerCapture(pointerId)) {
        drag.captureTarget.releasePointerCapture?.(pointerId);
      }
    } catch {
      // Capture can already be gone when the browser reports cancellation or tab loss.
    }
  }

  drag.body.setBodyType(DYNAMIC_BODY, true);
  drag.velocity.clampLength(0, 1.5);
  drag.angularVelocity.clampLength(0, 1.8);
  drag.body.setLinvel({ x: drag.velocity.x, y: drag.velocity.y, z: drag.velocity.z }, true);
  drag.body.setAngvel({ x: drag.angularVelocity.x, y: drag.angularVelocity.y, z: drag.angularVelocity.z }, true);
  drag.body.wakeUp();
  onDragState?.(false);
  onRelease?.(reason);
}

function beginDrag(
  event: PointerEvent,
  point: Vector3,
  cardRef: RefObject<RapierRigidBody>,
  dragRef: MutableRefObject<DragState | null>,
  captureElement: HTMLElement,
  onDragState?: (active: boolean) => void
) {
  const body = cardRef.current;
  if (!body || dragRef.current || event.button !== 0 || !event.isPrimary) return;
  const position = body.translation();
  const rotation = body.rotation();
  const captureTarget = captureElement as DragState["captureTarget"];

  try {
    captureTarget.setPointerCapture(event.pointerId);
  } catch {
    return;
  }

  body.setBodyType(KINEMATIC_POSITION_BODY, true);
  body.setLinvel(ZERO, true);
  body.setAngvel(ZERO, true);
  captureTarget.classList.add("is-lanyard-dragging");
  const center = new Vector3(position.x, position.y, position.z);
  dragRef.current = {
    pointerId: event.pointerId,
    body,
    captureTarget,
    plane: new Plane(new Vector3(0, 0, 1), -position.z),
    offset: center.clone().sub(point),
    last: center.clone(),
    lastTarget: center.clone(),
    velocity: new Vector3(),
    angularVelocity: new Vector3(),
    rotation: new Quaternion(rotation.x, rotation.y, rotation.z, rotation.w),
    deltaRotation: new Quaternion(),
    inverseRotation: new Quaternion(),
    horizontalTurn: new Quaternion(),
    verticalTurn: new Quaternion(),
    depthTurn: new Quaternion(),
    axis: new Vector3(),
    position: new Vector3(),
    anchorPosition: new Vector3(),
    attachment: new Vector3(),
    topOffset: new Vector3(),
    lastClientX: event.clientX,
    lastClientY: event.clientY,
    didMove: false,
    lastTime: performance.now(),
  };
  onDragState?.(true);
}

function moveDrag(
  event: PointerEvent,
  ray: Ray,
  dragRef: MutableRefObject<DragState | null>,
  anchorRef: RefObject<RapierRigidBody>,
  restLength: number,
  maxLength: number
) {
  const drag = dragRef.current;
  if (!drag || drag.pointerId !== event.pointerId) return;

  const now = performance.now();
  const dt = Math.max(1 / 240, Math.min((now - drag.lastTime) / 1000, 0.05));
  const dx = event.clientX - drag.lastClientX;
  const dy = event.clientY - drag.lastClientY;
  const maxTurn = 1.2;
  drag.inverseRotation.copy(drag.rotation).invert();
  drag.horizontalTurn.setFromAxisAngle(
    drag.axis.set(0, event.shiftKey ? 0 : 1, event.shiftKey ? 1 : 0),
    Math.max(-maxTurn, Math.min(maxTurn, dx * 0.009))
  );
  drag.verticalTurn.identity();
  if (event.shiftKey) {
    drag.verticalTurn.setFromAxisAngle(drag.axis.set(1, 0, 0), Math.max(-maxTurn, Math.min(maxTurn, dy * 0.009)));
  }
  drag.rotation.premultiply(drag.horizontalTurn).premultiply(drag.verticalTurn);
  drag.rotation.normalize();
  drag.deltaRotation.copy(drag.rotation).multiply(drag.inverseRotation).normalize();
  const angle = 2 * Math.acos(Math.max(-1, Math.min(1, drag.deltaRotation.w)));
  const sineHalf = Math.sqrt(Math.max(0, 1 - drag.deltaRotation.w * drag.deltaRotation.w));
  if (sineHalf > 1e-5) {
    drag.angularVelocity
      .set(drag.deltaRotation.x / sineHalf, drag.deltaRotation.y / sineHalf, drag.deltaRotation.z / sineHalf)
      .multiplyScalar(angle / dt)
      .clampLength(0, 4.8);
  }

  const pointer = ray.intersectPlane(drag.plane, drag.position);
  if (!pointer) return;
  const position = drag.position.add(drag.offset);
  const anchor = anchorRef.current?.translation();
  if (anchor) {
    drag.anchorPosition.set(anchor.x, anchor.y, anchor.z);
    drag.topOffset.set(0, CARD_ATTACHMENT_Y, 0).applyQuaternion(drag.rotation);
    drag.attachment.copy(position).add(drag.topOffset).sub(drag.anchorPosition);
    const desiredLength = drag.attachment.length();
    const maxExtension = Math.max(0.1, maxLength - restLength - 0.035);
    const requestedExtension = Math.max(0, desiredLength - restLength);
    if (requestedExtension > 0) {
      const ratio = Math.min(1, requestedExtension / maxExtension);
      // A concave response keeps the early pull light, then makes each extra
      // centimetre near the extension limit require more pointer travel.
      const resistedExtension = maxExtension * (ratio * (2 - ratio));
      drag.attachment.setLength(Math.min(maxLength - 0.035, restLength + resistedExtension));
    }
    position.copy(drag.anchorPosition).add(drag.attachment).sub(drag.topOffset);
  }

  if (!isFiniteVector(position) || !isFiniteQuaternion(drag.rotation)) return;
  drag.velocity.copy(position).sub(drag.lastTarget).multiplyScalar(1 / dt).clampLength(0, 3.2);
  drag.lastTarget.copy(position);
  drag.lastClientX = event.clientX;
  drag.lastClientY = event.clientY;
  drag.lastTime = now;
}

function FrameMonitor({
  onMetrics,
  anchorRef,
  cardRef,
  cardMeshRef,
  restLength,
  springLoadRef,
  physicsStepCountRef,
}: {
  onMetrics?: (metrics: LanyardFrameMetrics) => void;
  anchorRef: RefObject<RapierRigidBody>;
  cardRef: RefObject<RapierRigidBody>;
  cardMeshRef: RefObject<Mesh | null>;
  restLength: number;
  springLoadRef: MutableRefObject<number>;
  physicsStepCountRef: MutableRefObject<number>;
}) {
  const { camera, size } = useThree();
  const elapsed = useRef(0);
  const frames = useRef(0);
  const onMetricsRef = useRef(onMetrics);
  const extensionScratch = useRef({ center: new Vector3(), offset: new Vector3(), anchor: new Vector3(), rendered: new Vector3(), projected: new Vector3(), rotation: new Quaternion() });
  useEffect(() => {
    onMetricsRef.current = onMetrics;
  }, [onMetrics]);

  useFrame((_, delta) => {
    if (!Number.isFinite(delta) || delta <= 0) return;
    elapsed.current += delta;
    frames.current += 1;
    if (elapsed.current < 0.5) return;
    const fps = Math.round(frames.current / elapsed.current);
    let extensionMeters = 0;
    let tetherLengthMeters = restLength;
    let cardHeightMeters = 0;
    let renderedCardHeightMeters = 0;
    let transformGapMeters = 0;
    let projectedCardYpx = 0;
    const anchor = anchorRef.current;
    const card = cardRef.current;
    if (anchor && card) {
      const anchorPosition = anchor.translation();
      const cardPosition = card.translation();
      const cardRotation = card.rotation();
      const scratch = extensionScratch.current;
      scratch.center.set(cardPosition.x, cardPosition.y, cardPosition.z);
      scratch.rotation.set(cardRotation.x, cardRotation.y, cardRotation.z, cardRotation.w);
      scratch.offset.set(0, CARD_ATTACHMENT_Y, 0).applyQuaternion(scratch.rotation);
      scratch.center.add(scratch.offset);
      scratch.anchor.set(anchorPosition.x, anchorPosition.y, anchorPosition.z);
      tetherLengthMeters = scratch.center.distanceTo(scratch.anchor);
      extensionMeters = Math.max(0, tetherLengthMeters - restLength);
      cardHeightMeters = cardPosition.y;
      const cardMesh = cardMeshRef.current;
      if (cardMesh) {
        cardMesh.getWorldPosition(scratch.rendered);
        renderedCardHeightMeters = scratch.rendered.y;
        transformGapMeters = scratch.rendered.distanceTo(scratch.center.sub(scratch.offset));
        scratch.projected.copy(scratch.rendered).project(camera);
        projectedCardYpx = ((1 - scratch.projected.y) / 2) * size.height;
      }
    }
    onMetricsRef.current?.({
      fps,
      frameTimeMs: Number((1000 / fps).toFixed(2)),
      extensionMeters: Number(extensionMeters.toFixed(2)),
      tetherLengthMeters: Number(tetherLengthMeters.toFixed(2)),
      cardHeightMeters: Number(cardHeightMeters.toFixed(2)),
      renderedCardHeightMeters: Number(renderedCardHeightMeters.toFixed(2)),
      transformGapMeters: Number(transformGapMeters.toFixed(2)),
      projectedCardYpx: Number(projectedCardYpx.toFixed(1)),
      springLoadNewtons: Number(springLoadRef.current.toFixed(1)),
      physicsSteps: physicsStepCountRef.current,
    });
    elapsed.current = 0;
    frames.current = 0;
  });
  return null;
}

function ElasticRibbon({
  anchorRef,
  cardRef,
  meshRef,
  logoMeshRef,
  material,
  stitchMaterial,
  logoMaterial,
  logoGeometry,
  maxLength,
  anchorX,
  anchorY,
}: {
  anchorRef: RefObject<RapierRigidBody>;
  cardRef: RefObject<RapierRigidBody>;
  meshRef: MutableRefObject<Mesh | null>;
  logoMeshRef: MutableRefObject<InstancedMesh | null>;
  material: MeshPhysicalMaterial;
  stitchMaterial: MeshBasicMaterial;
  logoMaterial: MeshBasicMaterial;
  logoGeometry: PlaneGeometry;
  maxLength: number;
  anchorX: number;
  anchorY: number;
}) {
  const logoCapacity = Math.ceil(maxLength / LOGO_SPACING);
  const distancesRef = useRef(new Float32Array(RIBBON_DIVISIONS + 1));
  const ribbon = useMemo(() => {
    const positions = new Float32Array((RIBBON_DIVISIONS + 1) * 2 * 3);
    const normals = new Float32Array((RIBBON_DIVISIONS + 1) * 2 * 3);
    const uvs = new Float32Array((RIBBON_DIVISIONS + 1) * 2 * 2);
    const stitchPositions = new Float32Array((RIBBON_DIVISIONS + 1) * 4 * 3);
    const stitchNormals = new Float32Array((RIBBON_DIVISIONS + 1) * 4 * 3);
    const indices: number[] = [];
    const stitchIndices: number[] = [];
    for (let index = 0; index <= RIBBON_DIVISIONS; index += 1) {
      const left = index * 2;
      const right = left + 1;
      uvs[left * 2] = 0;
      uvs[left * 2 + 1] = 0;
      uvs[right * 2] = 1;
      uvs[right * 2 + 1] = 0;
      if (index < RIBBON_DIVISIONS) {
        const nextLeft = left + 2;
        const nextRight = right + 2;
        indices.push(left, right, nextLeft, right, nextRight, nextLeft);
        if (index % 2 === 0) {
          for (const edge of [0, 2]) {
            const first = index * 4 + edge;
            const next = first + 4;
            stitchIndices.push(first, first + 1, next, first + 1, next + 1, next);
          }
        }
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(positions, 3).setUsage(35048));
    geometry.setAttribute("normal", new BufferAttribute(normals, 3).setUsage(35048));
    geometry.setAttribute("uv", new BufferAttribute(uvs, 2).setUsage(35048));
    geometry.setIndex(indices);
    geometry.boundingSphere = new Sphere(new Vector3(anchorX, anchorY, 0), maxLength + 2);
    const stitchGeometry = new BufferGeometry();
    stitchGeometry.setAttribute("position", new BufferAttribute(stitchPositions, 3).setUsage(35048));
    stitchGeometry.setAttribute("normal", new BufferAttribute(stitchNormals, 3).setUsage(35048));
    stitchGeometry.setIndex(stitchIndices);
    stitchGeometry.boundingSphere = new Sphere(new Vector3(anchorX, anchorY, 0), maxLength + 2);
    const controlPoints = Array.from({ length: 5 }, () => new Vector3());
    const curve = new CatmullRomCurve3(controlPoints, false, "centripetal", 0.15);
    return {
      geometry,
      stitchGeometry,
      curve,
      samples: Array.from({ length: RIBBON_DIVISIONS + 1 }, () => new Vector3()),
      tangents: Array.from({ length: RIBBON_DIVISIONS + 1 }, () => new Vector3()),
      sides: Array.from({ length: RIBBON_DIVISIONS + 1 }, () => new Vector3()),
      previousTangent: new Vector3(),
      transport: new Quaternion(),
      cameraNormal: new Vector3(0, 0, 1),
      normal: new Vector3(),
      attachmentOffset: new Vector3(),
      sway: new Vector3(),
      span: new Vector3(),
      cardRotation: new Quaternion(),
      previousPoint: new Vector3(),
      stitchOuter: new Vector3(),
      stitchInner: new Vector3(),
      logoPosition: new Vector3(),
      logoSide: new Vector3(),
      logoTangent: new Vector3(),
      logoNormal: new Vector3(),
      logoBasis: new Matrix4(),
      logoRotation: new Quaternion(),
      logoScale: new Vector3(1, 1, 1),
    };
  }, [anchorX, anchorY, maxLength]);

  useEffect(() => () => {
    ribbon.geometry.dispose();
    ribbon.stitchGeometry.dispose();
  }, [ribbon]);

  useFrame(() => {
    const anchor = anchorRef.current;
    const card = cardRef.current;
    if (!anchor || !card) return;
    const anchorPosition = anchor.translation();
    const cardPosition = card.translation();
    const cardRotation = card.rotation();
    if (!isFiniteVector(cardPosition) || !isFiniteQuaternion(cardRotation)) return;

    const start = ribbon.curve.points[0];
    const end = ribbon.curve.points[4];
    start.set(anchorPosition.x, anchorPosition.y, anchorPosition.z);
    ribbon.cardRotation.set(cardRotation.x, cardRotation.y, cardRotation.z, cardRotation.w);
    ribbon.attachmentOffset.set(0, CARD_ATTACHMENT_Y, 0).applyQuaternion(ribbon.cardRotation);
    end.set(cardPosition.x + ribbon.attachmentOffset.x, cardPosition.y + ribbon.attachmentOffset.y, cardPosition.z + ribbon.attachmentOffset.z);
    const span = ribbon.span.copy(end).sub(start);
    const curveSag = Math.min(0.13, span.length() * 0.025);
    ribbon.sway.set(-span.y, span.x, 0).normalize().multiplyScalar(curveSag);
    ribbon.curve.points[1].copy(start).lerp(end, 0.25).addScaledVector(ribbon.sway, 0.55);
    ribbon.curve.points[2].copy(start).lerp(end, 0.5).add(ribbon.sway);
    ribbon.curve.points[3].copy(start).lerp(end, 0.75).addScaledVector(ribbon.sway, 0.55);

    const positions = ribbon.geometry.getAttribute("position") as BufferAttributeType;
    const normals = ribbon.geometry.getAttribute("normal") as BufferAttributeType;
    const uvs = ribbon.geometry.getAttribute("uv") as BufferAttributeType;
    const stitchPositions = ribbon.stitchGeometry.getAttribute("position") as BufferAttributeType;
    const stitchNormals = ribbon.stitchGeometry.getAttribute("normal") as BufferAttributeType;
    const distances = distancesRef.current;
    let distanceAlongRibbon = 0;
    for (let index = 0; index <= RIBBON_DIVISIONS; index += 1) {
      const ratio = index / RIBBON_DIVISIONS;
      const sample = ribbon.curve.getPoint(ratio, ribbon.samples[index]);
      const tangent = ribbon.curve.getTangent(ratio, ribbon.tangents[index]).normalize();
      const side = ribbon.sides[index];
      if (index === 0) {
        side.crossVectors(ribbon.cameraNormal, tangent);
        if (side.lengthSq() < 1e-6) side.set(1, 0, 0).cross(tangent);
        side.normalize();
      } else {
        ribbon.transport.setFromUnitVectors(ribbon.previousTangent, tangent);
        side.copy(ribbon.sides[index - 1]).applyQuaternion(ribbon.transport);
        side.addScaledVector(tangent, -side.dot(tangent));
        if (side.lengthSq() < 1e-6) side.crossVectors(ribbon.cameraNormal, tangent);
        side.normalize();
        distanceAlongRibbon += sample.distanceTo(ribbon.previousPoint);
      }
      ribbon.previousTangent.copy(tangent);
      ribbon.previousPoint.copy(sample);
      ribbon.normal.crossVectors(tangent, side).normalize();
      distances[index] = distanceAlongRibbon;

      const left = index * 2;
      const right = left + 1;
      positions.setXYZ(left, sample.x - side.x * STRAP_WIDTH / 2, sample.y - side.y * STRAP_WIDTH / 2, sample.z - side.z * STRAP_WIDTH / 2);
      positions.setXYZ(right, sample.x + side.x * STRAP_WIDTH / 2, sample.y + side.y * STRAP_WIDTH / 2, sample.z + side.z * STRAP_WIDTH / 2);
      normals.setXYZ(left, ribbon.normal.x, ribbon.normal.y, ribbon.normal.z);
      normals.setXYZ(right, ribbon.normal.x, ribbon.normal.y, ribbon.normal.z);
      uvs.setXY(left, 0, distanceAlongRibbon * 1.65);
      uvs.setXY(right, 1, distanceAlongRibbon * 1.65);

      const edgeOffset = STRAP_WIDTH / 2 - STITCH_WIDTH / 2;
      const leftCenter = ribbon.stitchOuter.copy(sample).addScaledVector(side, -edgeOffset).addScaledVector(ribbon.normal, 0.003);
      const leftInner = ribbon.stitchInner.copy(leftCenter).addScaledVector(side, STITCH_WIDTH);
      const rightCenter = ribbon.stitchOuter.copy(sample).addScaledVector(side, edgeOffset).addScaledVector(ribbon.normal, 0.003);
      const rightInner = ribbon.stitchInner.copy(rightCenter).addScaledVector(side, -STITCH_WIDTH);
      const stitchBase = index * 4;
      stitchPositions.setXYZ(stitchBase, leftCenter.x, leftCenter.y, leftCenter.z);
      stitchPositions.setXYZ(stitchBase + 1, leftInner.x, leftInner.y, leftInner.z);
      stitchPositions.setXYZ(stitchBase + 2, rightInner.x, rightInner.y, rightInner.z);
      stitchPositions.setXYZ(stitchBase + 3, rightCenter.x, rightCenter.y, rightCenter.z);
      for (let stitchIndex = 0; stitchIndex < 4; stitchIndex += 1) {
        stitchNormals.setXYZ(stitchBase + stitchIndex, ribbon.normal.x, ribbon.normal.y, ribbon.normal.z);
      }
    }
    positions.needsUpdate = true;
    normals.needsUpdate = true;
    uvs.needsUpdate = true;
    stitchPositions.needsUpdate = true;
    stitchNormals.needsUpdate = true;

    const logos = logoMeshRef.current;
    if (logos) {
      let visibleLogos = 0;
      for (let index = 0; index < logoCapacity; index += 1) {
        const targetDistance = 0.28 + index * LOGO_SPACING;
        if (targetDistance > distanceAlongRibbon) break;
        let upper = 1;
        while (upper < RIBBON_DIVISIONS && distances[upper] < targetDistance) upper += 1;
        const lower = upper - 1;
        const segmentLength = distances[upper] - distances[lower];
        const blend = segmentLength > 1e-5 ? (targetDistance - distances[lower]) / segmentLength : 0;
        ribbon.logoPosition.lerpVectors(ribbon.samples[lower], ribbon.samples[upper], blend);
        ribbon.logoTangent.lerpVectors(ribbon.tangents[lower], ribbon.tangents[upper], blend).normalize();
        ribbon.logoSide.lerpVectors(ribbon.sides[lower], ribbon.sides[upper], blend).normalize();
        ribbon.logoSide.addScaledVector(ribbon.logoTangent, -ribbon.logoSide.dot(ribbon.logoTangent)).normalize();
        ribbon.logoNormal.crossVectors(ribbon.logoSide, ribbon.logoTangent).normalize();
        ribbon.logoBasis.makeBasis(ribbon.logoSide, ribbon.logoTangent, ribbon.logoNormal);
        ribbon.logoRotation.setFromRotationMatrix(ribbon.logoBasis);
        ribbon.logoPosition.addScaledVector(ribbon.logoNormal, -0.004);
        ribbon.logoBasis.compose(ribbon.logoPosition, ribbon.logoRotation, ribbon.logoScale);
        logos.setMatrixAt(index, ribbon.logoBasis);
        visibleLogos += 1;
      }
      logos.count = visibleLogos;
      logos.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <mesh ref={meshRef} geometry={ribbon.geometry} material={material} />
      <mesh geometry={ribbon.stitchGeometry} material={stitchMaterial} renderOrder={1} />
      <instancedMesh
        ref={logoMeshRef}
        args={[logoGeometry, logoMaterial, logoCapacity]}
        frustumCulled={false}
        renderOrder={2}
      />
    </group>
  );
}

function CredentialPhysics({ eventSource, cardTouchTargetRef, strapTouchTargetRef, flipActionRef, tuning, layout = "playground", active = true, resetToken = 0, onReady, onMetrics, onDragState, onRelease }: LanyardElasticSceneProps) {
  const { world, rapier } = useRapier();
  const { camera, gl, pointer, raycaster, scene, size, invalidate } = useThree();
  const cameraZoom = layout === "hero" ? HERO_CAMERA_ZOOM : 55;
  const anchorX = layout === "hero"
    ? size.width <= 820
      ? 0
      : Math.max(0, Math.min(HERO_ANCHOR_X, size.width / (2 * cameraZoom) - CARD_WIDTH / 2 - 0.12))
    : PLAYGROUND_ANCHOR_X;
  const anchorY = layout === "hero"
    ? size.height / (2 * cameraZoom) + HERO_ANCHOR_TOP_GAP
    : PLAYGROUND_ANCHOR_Y;
  const hostHeight = eventSource.current?.getBoundingClientRect().height ?? size.height;
  const stage = layout === "hero" && size.width <= 820
    ? eventSource.current?.querySelector<HTMLElement>(".v3-credential-stage")
    : null;
  const stageBounds = stage?.getBoundingClientRect();
  const hostBounds = stage ? eventSource.current?.getBoundingClientRect() : null;
  const stageCenterY = stageBounds && hostBounds
    ? stageBounds.top - hostBounds.top + stageBounds.height / 2
    : null;
  const restLength = layout === "hero"
    ? stageCenterY === null
      ? Math.max(
          HERO_MIN_REST_LENGTH,
          Math.min(
            HERO_MAX_REST_LENGTH,
            hostHeight / cameraZoom - HERO_ANCHOR_TOP_GAP - CARD_ATTACHMENT_Y - CARD_HEIGHT / 2 - 0.13
          )
        )
      : Math.max(
          HERO_MIN_REST_LENGTH,
          Math.min(
            4.2,
            anchorY - (size.height / 2 - stageCenterY) / cameraZoom - CARD_ATTACHMENT_Y
          )
        )
    : tuning.ropeLength;
  const environmentSceneRef = useRef(scene);
  const anchorRef = useRef<RapierRigidBody>(null!);
  const cardRef = useRef<RapierRigidBody>(null!);
  const dragRef = useRef<DragState | null>(null);
  const dragSurfaceRef = useRef<Mesh | null>(null);
  const cardBodySurfaceRef = useRef<Mesh | null>(null);
  const strapMeshRef = useRef<Mesh | null>(null);
  const logoMeshRef = useRef<InstancedMesh | null>(null);
  const raycastHits = useRef<import("three").Intersection<import("three").Object3D>[]>([]);
  const springLoadRef = useRef(0);
  const physicsStepCountRef = useRef(0);
  const flipRef = useRef<FlipState | null>(null);
  const cardTouchTarget = useRef<HTMLElement | null>(null);
  const strapTouchTarget = useRef<SVGPathElement | null>(null);
  const touchProjectionScratch = useRef({
    cardCorners: Array.from({ length: 4 }, () => new Vector3()),
    strapPoints: Array.from({ length: 5 }, () => new Vector3()),
    screenPoints: Array.from({ length: 5 }, () => ""),
    projected: new Vector3(),
    center: new Vector3(),
    offset: new Vector3(),
    span: new Vector3(),
    sway: new Vector3(),
    rotation: new Quaternion(),
  });
  const artworkSource = useLoader(TextureLoader, FRONT_ART_URL) as Texture;
  const artwork = useMemo(() => {
    const texture = artworkSource.clone();
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 2;
    texture.needsUpdate = true;
    return texture;
  }, [artworkSource]);
  const backTexture = useMemo(() => makeCredentialBackTexture(), []);
  const lanyardTextures = useMemo(() => makeLanyardTextures(), []);
  const studioEnvironment = useMemo(() => makeStudioEnvironment(), []);
  const cardGeometry = useMemo(() => new RoundedBoxGeometry(CARD_WIDTH, CARD_HEIGHT, 0.18, 8, 0.045), []);
  const faceGeometry = useMemo(() => new PlaneGeometry(CARD_WIDTH * 0.97, CARD_HEIGHT * 0.97), []);
  const dragGeometry = useMemo(() => new PlaneGeometry(CARD_WIDTH, CARD_HEIGHT), []);
  const logoGeometry = useMemo(() => new PlaneGeometry(STRAP_WIDTH * 0.9, LOGO_LENGTH), []);
  const claspGeometry = useMemo(() => new RoundedBoxGeometry(0.3, 0.38, 0.17, 6, 0.055), []);
  const ringGeometry = useMemo(() => new TorusGeometry(0.135, 0.043, 12, 28), []);
  const cardMaterial = useMemo(() => new MeshPhysicalMaterial({
    color: "#0a0f11",
    metalness: 0.04,
    roughness: 0.3,
    clearcoat: 0.9,
    clearcoatRoughness: 0.18,
  }), []);
  const metalMaterial = useMemo(() => new MeshPhysicalMaterial({
    color: "#c8d2d4",
    metalness: 0.96,
    roughness: 0.24,
    clearcoat: 0.16,
    clearcoatRoughness: 0.13,
  }), []);
  const lanyardMaterial = useMemo(() => new MeshPhysicalMaterial({
    color: "#ffffff",
    map: lanyardTextures.color,
    bumpMap: lanyardTextures.bump,
    bumpScale: 0.024,
    metalness: 0.01,
    roughness: 0.92,
    sheen: 0.2,
    sheenRoughness: 0.78,
    sheenColor: "#343e40",
    side: DoubleSide,
  }), [lanyardTextures]);
  const stitchMaterial = useMemo(() => new MeshBasicMaterial({
    color: "#24b391",
    transparent: true,
    opacity: 0.82,
    toneMapped: false,
    depthWrite: false,
    side: DoubleSide,
  }), []);
  const logoMaterial = useMemo(() => new MeshBasicMaterial({
    map: lanyardTextures.logo,
    transparent: true,
    toneMapped: false,
    depthWrite: false,
    side: DoubleSide,
  }), [lanyardTextures]);
  const faceCoatingMaterial = useMemo(() => new MeshPhysicalMaterial({
    color: "#ffffff",
    metalness: 0,
    roughness: 0.2,
    transparent: true,
    opacity: 0.09,
    depthWrite: false,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    side: DoubleSide,
  }), []);
  const maxLength = restLength * (1 + tuning.maxExtensionPercent / 100);
  const cardStartY = anchorY - restLength - CARD_ATTACHMENT_Y;
  const springScratch = useMemo(() => ({
    center: new Vector3(),
    offset: new Vector3(),
    anchor: new Vector3(),
    attachment: new Vector3(),
    direction: new Vector3(),
    velocity: new Vector3(),
    angularVelocity: new Vector3(),
    force: new Vector3(),
    rotation: new Quaternion(),
  }), []);
  const onDragStateRef = useRef(onDragState);
  const onReleaseRef = useRef(onRelease);
  useEffect(() => {
    onDragStateRef.current = onDragState;
    onReleaseRef.current = onRelease;
  }, [onDragState, onRelease]);

  const requestCardFlip = useCallback(() => {
    const card = cardRef.current;
    if (!card || dragRef.current) return;
    const rotation = card.rotation();
    const from = new Quaternion(rotation.x, rotation.y, rotation.z, rotation.w);
    const to = from.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI)).normalize();
    card.setLinvel(ZERO, true);
    card.setAngvel(ZERO, true);
    card.setBodyType(KINEMATIC_POSITION_BODY, true);
    card.wakeUp();
    flipRef.current = { from, to, step: 0, durationSteps: FLIP_DURATION_STEPS };
    invalidate();
  }, [invalidate]);

  useEffect(() => {
    if (!flipActionRef) return;
    flipActionRef.current = requestCardFlip;
    return () => {
      if (flipActionRef.current === requestCardFlip) flipActionRef.current = null;
    };
  }, [flipActionRef, requestCardFlip]);

  useFrame(() => {
    cardTouchTarget.current = cardTouchTargetRef?.current ?? null;
    strapTouchTarget.current = strapTouchTargetRef?.current ?? null;
    const cardTarget = cardTouchTarget.current;
    const strapTarget = strapTouchTarget.current;
    const card = cardRef.current;
    const anchor = anchorRef.current;
    if ((!cardTarget && !strapTarget) || !card || !anchor) return;
    const targetParent = (cardTarget ?? strapTarget)?.parentElement;
    if (!targetParent) return;
    const canvasBounds = gl.domElement.getBoundingClientRect();
    const parentBounds = targetParent.getBoundingClientRect();
    const targetOffsetX = canvasBounds.left - parentBounds.left;
    const targetOffsetY = canvasBounds.top - parentBounds.top;

    const projection = touchProjectionScratch.current;
    const translation = card.translation();
    const rotation = card.rotation();
    projection.center.set(translation.x, translation.y, translation.z);
    projection.rotation.set(rotation.x, rotation.y, rotation.z, rotation.w);

    if (cardTarget) {
      const halfWidth = CARD_WIDTH / 2;
      const halfHeight = CARD_HEIGHT / 2;
      projection.cardCorners[0].set(-halfWidth, -halfHeight, 0).applyQuaternion(projection.rotation).add(projection.center).project(camera);
      projection.cardCorners[1].set(halfWidth, -halfHeight, 0).applyQuaternion(projection.rotation).add(projection.center).project(camera);
      projection.cardCorners[2].set(halfWidth, halfHeight, 0).applyQuaternion(projection.rotation).add(projection.center).project(camera);
      projection.cardCorners[3].set(-halfWidth, halfHeight, 0).applyQuaternion(projection.rotation).add(projection.center).project(camera);
      let left = Infinity;
      let right = -Infinity;
      let top = Infinity;
      let bottom = -Infinity;
      for (const corner of projection.cardCorners) {
        left = Math.min(left, (corner.x * 0.5 + 0.5) * size.width);
        right = Math.max(right, (corner.x * 0.5 + 0.5) * size.width);
        top = Math.min(top, (-corner.y * 0.5 + 0.5) * size.height);
        bottom = Math.max(bottom, (-corner.y * 0.5 + 0.5) * size.height);
      }
      const padding = 12;
      cardTarget.style.left = `${left + targetOffsetX - padding}px`;
      cardTarget.style.top = `${top + targetOffsetY - padding}px`;
      cardTarget.style.width = `${Math.max(48, right - left + padding * 2)}px`;
      cardTarget.style.height = `${Math.max(48, bottom - top + padding * 2)}px`;
      cardTarget.style.visibility = "visible";
    }

    if (strapTarget) {
      const anchorPosition = anchor.translation();
      const points = projection.strapPoints;
      points[0].set(anchorPosition.x, anchorPosition.y, anchorPosition.z);
      projection.offset.set(0, CARD_ATTACHMENT_Y, 0).applyQuaternion(projection.rotation);
      points[4].copy(projection.center).add(projection.offset);
      projection.span.copy(points[4]).sub(points[0]);
      const curveSag = Math.min(0.13, projection.span.length() * 0.025);
      projection.sway.set(-projection.span.y, projection.span.x, 0).normalize().multiplyScalar(curveSag);
      points[1].copy(points[0]).lerp(points[4], 0.25).addScaledVector(projection.sway, 0.55);
      points[2].copy(points[0]).lerp(points[4], 0.5).add(projection.sway);
      points[3].copy(points[0]).lerp(points[4], 0.75).addScaledVector(projection.sway, 0.55);
      for (let index = 0; index < points.length; index += 1) {
        const point = points[index];
        projection.projected.copy(point).project(camera);
        projection.screenPoints[index] = `${(projection.projected.x * 0.5 + 0.5) * size.width + targetOffsetX} ${(-projection.projected.y * 0.5 + 0.5) * size.height + targetOffsetY}`;
      }
      const path = `M ${projection.screenPoints[0]} L ${projection.screenPoints[1]} L ${projection.screenPoints[2]} L ${projection.screenPoints[3]} L ${projection.screenPoints[4]}`;
      if (strapTarget.getAttribute("d") !== path) strapTarget.setAttribute("d", path);
    }
  });

  useEffect(() => {
    const currentScene = environmentSceneRef.current;
    const previousEnvironment = currentScene.environment;
    const previousIntensity = currentScene.environmentIntensity;
    currentScene.environment = studioEnvironment;
    currentScene.environmentIntensity = 0.72;
    return () => {
      currentScene.environment = previousEnvironment;
      currentScene.environmentIntensity = previousIntensity;
      studioEnvironment.dispose();
    };
  }, [studioEnvironment]);

  useEffect(() => () => {
    artwork.dispose();
    backTexture.dispose();
    lanyardTextures.color.dispose();
    lanyardTextures.bump.dispose();
    lanyardTextures.logo.dispose();
    cardGeometry.dispose();
    faceGeometry.dispose();
    dragGeometry.dispose();
    logoGeometry.dispose();
    claspGeometry.dispose();
    ringGeometry.dispose();
    cardMaterial.dispose();
    metalMaterial.dispose();
    lanyardMaterial.dispose();
    stitchMaterial.dispose();
    logoMaterial.dispose();
    faceCoatingMaterial.dispose();
  }, [artwork, backTexture, cardGeometry, cardMaterial, claspGeometry, dragGeometry, faceCoatingMaterial, faceGeometry, lanyardMaterial, lanyardTextures, logoGeometry, logoMaterial, metalMaterial, ringGeometry, stitchMaterial]);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    flipRef.current = null;
    card.setBodyType(DYNAMIC_BODY, true);
    anchorRef.current?.setTranslation({ x: anchorX, y: anchorY, z: 0 }, true);
    anchorRef.current?.wakeUp();
    card.setTranslation({ x: anchorX, y: cardStartY, z: 0 }, true);
    card.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
    card.setLinvel(ZERO, true);
    card.setAngvel(ZERO, true);
    card.resetForces(false);
    card.resetTorques(false);
    card.wakeUp();
  }, [anchorX, anchorY, cardStartY, resetToken]);

  const applyElasticForce = useCallback(() => {
    physicsStepCountRef.current += 1;
    const card = cardRef.current;
    const anchor = anchorRef.current;
    if (!card || !anchor) return;
    // Rapier accumulates user-applied forces until they are cleared. This
    // controller owns all credential forces, so start each fixed step clean.
    card.resetForces(false);
    card.resetTorques(false);
    const cardPosition = card.translation();
    const cardRotation = card.rotation();
    if (!isFiniteVector(cardPosition) || !isFiniteQuaternion(cardRotation)) return;

    const scratch = springScratch;
    const anchorPosition = anchor.translation();
    const drag = dragRef.current;
    if (drag) {
      scratch.center.set(cardPosition.x, cardPosition.y, cardPosition.z);
      scratch.rotation.set(cardRotation.x, cardRotation.y, cardRotation.z, cardRotation.w);
      const desiredAttachmentOffset = scratch.offset.set(0, CARD_ATTACHMENT_Y, 0).applyQuaternion(drag.rotation);
      scratch.attachment.copy(drag.position).add(desiredAttachmentOffset);
      scratch.anchor.set(anchorPosition.x, anchorPosition.y, anchorPosition.z);
      const desiredLength = scratch.attachment.distanceTo(scratch.anchor);
      const maxExtension = restLength * tuning.maxExtensionPercent / 100;
      const extensionRatio = Math.max(0, Math.min(1, (desiredLength - restLength) / Math.max(maxExtension, 0.1)));
      const follow = 1 / (1 + 1.5 * extensionRatio * extensionRatio);
      scratch.center.lerp(drag.position, follow);
      scratch.rotation.slerp(drag.rotation, follow).normalize();
      drag.velocity.copy(scratch.center).sub(drag.last).multiplyScalar(1 / PHYSICS_STEP).clampLength(0, 3.2);
      drag.inverseRotation.set(cardRotation.x, cardRotation.y, cardRotation.z, cardRotation.w).invert();
      drag.deltaRotation.copy(scratch.rotation).multiply(drag.inverseRotation).normalize();
      const angle = 2 * Math.acos(Math.max(-1, Math.min(1, drag.deltaRotation.w)));
      const sineHalf = Math.sqrt(Math.max(0, 1 - drag.deltaRotation.w * drag.deltaRotation.w));
      if (sineHalf > 1e-5) {
        drag.angularVelocity
          .set(drag.deltaRotation.x / sineHalf, drag.deltaRotation.y / sineHalf, drag.deltaRotation.z / sineHalf)
          .multiplyScalar(angle / PHYSICS_STEP)
          .clampLength(0, 4.8);
      } else {
        drag.angularVelocity.set(0, 0, 0);
      }
      drag.body.setNextKinematicTranslation(scratch.center);
      drag.body.setNextKinematicRotation(scratch.rotation);
      drag.last.copy(scratch.center);
      return;
    }

    const flip = flipRef.current;
    if (flip) {
      flip.step += 1;
      const progress = Math.min(1, flip.step / flip.durationSteps);
      const eased = progress * progress * (3 - 2 * progress);
      scratch.rotation.copy(flip.from).slerp(flip.to, eased).normalize();
      if (progress >= 1) {
        card.setRotation(scratch.rotation, true);
        card.setBodyType(DYNAMIC_BODY, true);
        card.setLinvel(ZERO, true);
        card.setAngvel(ZERO, true);
        card.wakeUp();
        flipRef.current = null;
      } else {
        card.setNextKinematicRotation(scratch.rotation);
      }
      invalidate();
      return;
    }

    scratch.center.set(cardPosition.x, cardPosition.y, cardPosition.z);
    scratch.rotation.set(cardRotation.x, cardRotation.y, cardRotation.z, cardRotation.w);
    scratch.offset.set(0, CARD_ATTACHMENT_Y, 0).applyQuaternion(scratch.rotation);
    scratch.attachment.copy(scratch.center).add(scratch.offset);
    scratch.anchor.set(anchorPosition.x, anchorPosition.y, anchorPosition.z);
    scratch.direction.copy(scratch.attachment).sub(scratch.anchor);
    const distance = scratch.direction.length();
    if (!Number.isFinite(distance) || distance <= 1e-4) {
      springLoadRef.current = 0;
      return;
    }

    const maxExtension = restLength * tuning.maxExtensionPercent / 100;
    const rawExtension = distance - restLength;
    const extension = Math.max(0, Math.min(rawExtension, maxExtension));
    if (card.isSleeping()) {
      if (Math.abs(distance - restLength) < 0.025) {
        springLoadRef.current = 0;
        return;
      }
      card.wakeUp();
    }

    scratch.direction.multiplyScalar(1 / Math.max(distance, 1e-5));
    const linear = card.linvel();
    const angular = card.angvel();
    scratch.velocity.set(linear.x, linear.y, linear.z);
    scratch.angularVelocity.set(angular.x, angular.y, angular.z).cross(scratch.offset).add(scratch.velocity);
    const nonlinearSpringForce = tuning.springStiffness * 0.55 * extension * extension / Math.max(maxExtension, 0.1);
    const radialSpeed = scratch.angularVelocity.dot(scratch.direction);
    const isTaut = rawExtension >= 0;
    const gravityPreload = isTaut ? card.mass() * tuning.gravity * Math.max(0, -scratch.direction.y) : 0;
    const dampingForce = isTaut ? tuning.springDamping * radialSpeed : 0;
    const tension = isTaut
      ? tuning.springStiffness * extension + nonlinearSpringForce + gravityPreload + dampingForce
      : 0;
    const forceLimit = Math.min(
      120,
      Math.max(12, card.mass() * (tuning.gravity * 2 + tuning.springStiffness * maxExtension * 1.15))
    );
    const limitedTension = Math.max(0, Math.min(forceLimit, tension));
    springLoadRef.current = limitedTension;
    scratch.force.copy(scratch.direction).multiplyScalar(-limitedTension);
    if (scratch.force.lengthSq() <= 0.0001) return;
    card.addForceAtPoint(
      { x: scratch.force.x, y: scratch.force.y, z: scratch.force.z },
      { x: scratch.attachment.x, y: scratch.attachment.y, z: scratch.attachment.z },
      true
    );
  }, [invalidate, restLength, springScratch, tuning.gravity, tuning.maxExtensionPercent, tuning.springDamping, tuning.springStiffness]);
  useBeforePhysicsStep(applyElasticForce);

  useEffect(() => {
    let joint: ReturnType<typeof world.createImpulseJoint> | null = null;
    let retryFrame = 0;
    const connectTether = () => {
      if (joint) return;
      if (!anchorRef.current || !cardRef.current) {
        retryFrame = requestAnimationFrame(connectTether);
        return;
      }
      joint = world.createImpulseJoint(
        rapier.JointData.rope(maxLength, { x: 0, y: 0, z: 0 }, { x: 0, y: CARD_ATTACHMENT_Y, z: 0 }),
        anchorRef.current,
        cardRef.current,
        true
      );
      onReady?.();
    };
    connectTether();
    return () => {
      if (retryFrame) cancelAnimationFrame(retryFrame);
      if (joint) world.removeImpulseJoint(joint, true);
    };
  }, [maxLength, onReady, rapier, world]);

  useEffect(() => {
    const source = eventSource.current;
    if (!source) return;
    const setRayFromPointer = (event: PointerEvent) => {
      const bounds = gl.domElement.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return false;
      pointer.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -(((event.clientY - bounds.top) / bounds.height) * 2 - 1)
      );
      raycaster.setFromCamera(pointer, camera);
      return true;
    };
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      const targetElement = target instanceof Element ? target : null;
      const cardTouchTarget = targetElement?.closest("[data-lanyard-card-touch]");
      const strapTouchTarget = targetElement?.closest("[data-lanyard-strap-touch]");
      if (targetElement && !cardTouchTarget && !strapTouchTarget && targetElement.closest("a, button, input, select, textarea, [contenteditable='true'], .v3-hero-copy, nav, [data-no-lanyard-drag]")) return;
      const cardSurface = dragSurfaceRef.current;
      const strapSurface = strapMeshRef.current;
      if (!cardSurface || !strapSurface || !setRayFromPointer(event)) return;
      const hits = raycastHits.current;
      hits.length = 0;
      const targets = [cardSurface, cardBodySurfaceRef.current, strapSurface].filter((mesh): mesh is Mesh => mesh !== null);
      raycaster.intersectObjects(targets, false, hits);
      let hitPoint = hits[0]?.point;
      if (!hitPoint && (cardTouchTarget || strapTouchTarget)) {
        const card = cardRef.current;
        if (!card) return;
        const position = card.translation();
        const fallbackPlane = new Plane(new Vector3(0, 0, 1), -position.z);
        const fallbackPoint = raycaster.ray.intersectPlane(fallbackPlane, new Vector3());
        if (fallbackPoint) hitPoint = fallbackPoint;
      }
      if (!hitPoint) return;
      event.stopPropagation();
      flipRef.current = null;
      beginDrag(event, hitPoint, cardRef, dragRef, source, (active) => onDragStateRef.current?.(active));
    };
    const handlePointerMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (drag?.pointerId !== event.pointerId) return;
      if (!drag.didMove && Math.hypot(event.clientX - drag.lastClientX, event.clientY - drag.lastClientY) < TAP_DRAG_THRESHOLD) return;
      drag.didMove = true;
      if (!setRayFromPointer(event)) return;
      event.stopPropagation();
      moveDrag(event, raycaster.ray, dragRef, anchorRef, restLength, maxLength);
    };
    const handlePointerEnd = (event: PointerEvent) => {
      const drag = dragRef.current;
      const shouldFlip = event.type === "pointerup" && drag?.pointerId === event.pointerId && !drag.didMove;
      releaseDrag(
        dragRef,
        event.pointerId,
        event.type === "pointercancel" ? "pointercancel" : "pointerup",
        (active) => onDragStateRef.current?.(active),
        (reason) => onReleaseRef.current?.(reason)
      );
      if (shouldFlip) requestCardFlip();
    };
    const handleLostCapture = (event: PointerEvent) => releaseDrag(
      dragRef,
      event.pointerId,
      "lostpointercapture",
      (active) => onDragStateRef.current?.(active),
      (reason) => onReleaseRef.current?.(reason),
      true
    );

    source.addEventListener("pointerdown", handlePointerDown);
    source.addEventListener("pointermove", handlePointerMove);
    source.addEventListener("pointerup", handlePointerEnd);
    source.addEventListener("pointercancel", handlePointerEnd);
    source.addEventListener("lostpointercapture", handleLostCapture);
    const releaseCurrent = (reason: LanyardReleaseReason) => {
      const drag = dragRef.current;
      if (drag) releaseDrag(dragRef, drag.pointerId, reason, (active) => onDragStateRef.current?.(active), (releaseReason) => onReleaseRef.current?.(releaseReason));
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") releaseCurrent("tab-hidden");
      else {
        cardRef.current?.wakeUp();
        anchorRef.current?.wakeUp();
      }
    };
    const handleBlur = () => releaseCurrent("blur");
    const handleWindowPointerEnd = (event: PointerEvent) => handlePointerEnd(event);
    window.addEventListener("pointerup", handleWindowPointerEnd, true);
    window.addEventListener("pointercancel", handleWindowPointerEnd, true);
    window.addEventListener("blur", handleBlur);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      source.removeEventListener("pointerdown", handlePointerDown);
      source.removeEventListener("pointermove", handlePointerMove);
      source.removeEventListener("pointerup", handlePointerEnd);
      source.removeEventListener("pointercancel", handlePointerEnd);
      source.removeEventListener("lostpointercapture", handleLostCapture);
      window.removeEventListener("pointerup", handleWindowPointerEnd, true);
      window.removeEventListener("pointercancel", handleWindowPointerEnd, true);
      window.removeEventListener("blur", handleBlur);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      releaseCurrent("unmount");
    };
  }, [camera, eventSource, gl, maxLength, pointer, raycaster, requestCardFlip, restLength]);

  useEffect(() => {
    if (active) return;
    const drag = dragRef.current;
    if (!drag) return;
    releaseDrag(
      dragRef,
      drag.pointerId,
      "inactive",
      (isDragging) => onDragStateRef.current?.(isDragging),
      (reason) => onReleaseRef.current?.(reason)
    );
  }, [active]);

  return (
    <>
      <RigidBody ref={anchorRef} type="fixed" colliders={false} position={[anchorX, anchorY, 0]} />
      <RigidBody
        ref={cardRef}
        type="dynamic"
        colliders={false}
        position={[anchorX, cardStartY, 0]}
        linearDamping={tuning.linearDamping}
        angularDamping={tuning.angularDamping}
        canSleep
      >
        <CuboidCollider
          args={[CARD_WIDTH / 2, CARD_HEIGHT / 2, 0.09]}
          mass={tuning.cardMass}
          collisionGroups={NO_COLLISION_GROUPS}
          solverGroups={NO_COLLISION_GROUPS}
        />
        <mesh ref={cardBodySurfaceRef} name="credential-card-body" geometry={cardGeometry} material={cardMaterial} />
        <mesh geometry={faceGeometry} position={[0, 0, 0.096]}>
          <meshBasicMaterial map={artwork} toneMapped={false} />
        </mesh>
        <mesh geometry={faceGeometry} position={[0, 0, -0.096]} rotation={[0, Math.PI, 0]}>
          <meshBasicMaterial map={backTexture} toneMapped={false} />
        </mesh>
        <mesh geometry={faceGeometry} material={faceCoatingMaterial} position={[0, 0, 0.099]} renderOrder={1} />
        <mesh geometry={faceGeometry} material={faceCoatingMaterial} position={[0, 0, -0.099]} rotation={[0, Math.PI, 0]} renderOrder={1} />
        <mesh geometry={claspGeometry} material={metalMaterial} position={[0, CARD_HEIGHT / 2 + 0.1, 0]} />
        <mesh geometry={ringGeometry} material={metalMaterial} position={[0, CARD_HEIGHT / 2 + 0.25, 0]} />
        <mesh ref={dragSurfaceRef} geometry={dragGeometry} position={[0, 0, 0.13]}>
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </RigidBody>
      <ElasticRibbon
        anchorRef={anchorRef}
        cardRef={cardRef}
        meshRef={strapMeshRef}
        logoMeshRef={logoMeshRef}
        material={lanyardMaterial}
        stitchMaterial={stitchMaterial}
        logoMaterial={logoMaterial}
        logoGeometry={logoGeometry}
        maxLength={maxLength}
        anchorX={anchorX}
        anchorY={anchorY}
      />
      {onMetrics && <FrameMonitor onMetrics={onMetrics} anchorRef={anchorRef} cardRef={cardRef} cardMeshRef={cardBodySurfaceRef} restLength={restLength} springLoadRef={springLoadRef} physicsStepCountRef={physicsStepCountRef} />}
    </>
  );
}

export default function LanyardElasticScene({ eventSource, cardTouchTargetRef, strapTouchTargetRef, flipActionRef, tuning, layout = "playground", active = true, resetToken, onReady, onMetrics, onDragState, onRelease }: LanyardElasticSceneProps) {
  const readyRef = useRef(false);
  const handleReady = useCallback(() => {
    if (readyRef.current) return;
    readyRef.current = true;
    onReady?.();
  }, [onReady]);

  return (
    <div className={`credential-interaction-surface lanyard-scene lanyard-${layout}-scene`}>
      <Canvas
        dpr={[1, 1.25]}
        frameloop="demand"
        orthographic
        camera={{ position: [0, 0, 12], zoom: layout === "hero" ? HERO_CAMERA_ZOOM : 55 }}
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      >
        <hemisphereLight args={["#e3eeee", "#071012", 0.62]} />
        <ambientLight intensity={0.22} />
        <directionalLight position={[-3.5, 4, 5]} intensity={1.55} color="#eff8f7" />
        <pointLight position={[2.6, 1.9, 2]} intensity={0.62} color="#d4e4e7" />
        <pointLight position={[-2, -1.2, -1.4]} intensity={0.58} color="#31b99b" />
        <Suspense fallback={null}>
          <Physics
            gravity={[0, -tuning.gravity, 0]}
            timeStep={1 / 60}
            interpolate={false}
            updateLoop="independent"
            numSolverIterations={8}
            numInternalPgsIterations={2}
            debug={tuning.debug}
            paused={!active}
          >
            <CredentialPhysics eventSource={eventSource} cardTouchTargetRef={cardTouchTargetRef} strapTouchTargetRef={strapTouchTargetRef} flipActionRef={flipActionRef} tuning={tuning} layout={layout} active={active} resetToken={resetToken} onReady={handleReady} onMetrics={onMetrics} onDragState={onDragState} onRelease={onRelease} />
          </Physics>
        </Suspense>
      </Canvas>
    </div>
  );
}
