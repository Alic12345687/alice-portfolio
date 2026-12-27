"use client";

import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RFID_COMPONENTS, type AnnotationBindings, type CameraCommand, type CameraPreset, type RfidCard, type RfidComponentId, type RfidView } from "./rfidComponents";

type Metrics = { fps: number; frameTime: number; drawCalls: number; triangles: number };
type Props = {
  cameraCommand: CameraCommand;
  doorOpen: boolean;
  lcdLines: [string, string];
  activeLed: "off" | "green" | "red";
  showComponents: boolean;
  highlightedAnnotation: RfidComponentId | null;
  annotations: AnnotationBindings;
  resetKey: number;
  canInteract: boolean;
  onCardScan: (card: RfidCard) => void;
  onCardSelect: (card: RfidCard) => void;
  onCardDrag: (dragging: boolean) => void;
  onReaderApproach: (near: boolean) => void;
  onDoorSettled: (open: boolean) => void;
  onReady: () => void;
  onMetrics: (metrics: Metrics) => void;
};

type CardBounds = { center: THREE.Vector3; size: THREE.Vector3 };
type SceneModel = {
  scene: THREE.Group;
  targets: Record<RfidComponentId, THREE.Object3D | null>;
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
};
type CardAnimation = {
  start: number;
  delay: number;
  duration: number;
  from: THREE.Vector3;
  to: THREE.Vector3;
  fromQuaternion: THREE.Quaternion;
  toQuaternion: THREE.Quaternion;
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

function isWithin(object: THREE.Object3D, ancestor: THREE.Object3D | null) {
  if (!ancestor) return false;
  let current: THREE.Object3D | null = object;
  while (current) {
    if (current === ancestor) return true;
    current = current.parent;
  }
  return false;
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

  const targets = {} as Record<RfidComponentId, THREE.Object3D | null>;
  for (const component of RFID_COMPONENTS) targets[component.id] = scene.getObjectByName(component.objectName) ?? null;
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
  };
}

function RfidWorld(props: Props) {
  const {
    activeLed,
    annotations,
    canInteract,
    cameraCommand,
    doorOpen,
    highlightedAnnotation,
    lcdLines,
    onCardDrag,
    onCardScan,
    onCardSelect,
    onDoorSettled,
    onMetrics,
    onReaderApproach,
    onReady,
    resetKey,
    showComponents,
  } = props;
  const gltf = useLoader(GLTFLoader, "/models/rfid/RFID-v2.glb");
  const { camera, clock, gl, invalidate, scene } = useThree();
  const model = useMemo(() => cloneModel(gltf.scene), [gltf]);
  const modelRef = useRef(model);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraTweenRef = useRef<{
    fromPosition: THREE.Vector3;
    toPosition: THREE.Vector3;
    fromTarget: THREE.Vector3;
    toTarget: THREE.Vector3;
    elapsed: number;
  } | null>(null);
  const doorTargetRef = useRef(0);
  const doorSettledRef = useRef<boolean | null>(null);
  const dragRef = useRef<DragSession | null>(null);
  const proxyRefs = useRef<Partial<Record<RfidCard, THREE.Mesh>>>({});
  const cardAnimationsRef = useRef<Partial<Record<RfidCard, CardAnimation>>>({});
  const readerHitboxRef = useRef<THREE.Mesh | null>(null);
  const readerHighlightRef = useRef<THREE.BoxHelper | null>(null);
  const selectedHighlightRef = useRef<THREE.BoxHelper | null>(null);
  const selectedTargetRef = useRef<THREE.Object3D | null>(null);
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
  const annotationDirtyRef = useRef(false);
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
    const text2 = model.scene.getObjectByName("LCDText.001");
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
      model.scene.add(screenMesh);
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
      readerHitboxRef.current = readerHitbox;
      const outline = new THREE.BoxHelper(model.reader, 0x42e4c0);
      outline.visible = false;
      scene.add(outline);
      readerHighlightRef.current = outline;
    }

    const selectedOutline = new THREE.BoxHelper(new THREE.Object3D(), 0x6cf0d0);
    selectedOutline.visible = false;
    scene.add(selectedOutline);
    selectedHighlightRef.current = selectedOutline;
    onReady();
    invalidate();

    return () => {
      if (screenMesh) {
        model.scene.remove(screenMesh);
        screenMesh.geometry.dispose();
        (screenMesh.material as THREE.Material).dispose();
      }
      if (readerHitbox) {
        scene.remove(readerHitbox);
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
  }, [invalidate, model, onReady, scene, screenTexture]);

  useEffect(() => {
    canvasRef.current = gl.domElement;
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.enablePan = false;
    controls.minDistance = 8.2;
    controls.maxDistance = 24;
    controls.minPolarAngle = 0.055;
    controls.maxPolarAngle = Math.PI - 0.055;
    controls.target.set(...CAMERA_PRESETS.reset.target);
    camera.position.set(...CAMERA_PRESETS.reset.position);
    camera.lookAt(controls.target);
    const onControlsChange = () => invalidate();
    controls.addEventListener("change", onControlsChange);
    controls.update();
    controlsRef.current = controls;
    invalidate();
    return () => {
      controls.removeEventListener("change", onControlsChange);
      controls.dispose();
      controlsRef.current = null;
      canvasRef.current = null;
    };
  }, [camera, gl, invalidate]);

  useEffect(() => {
    if (cameraCommand.id === 0 || cameraCommand.id === lastCommandRef.current) return;
    lastCommandRef.current = cameraCommand.id;
    const controls = controlsRef.current;
    if (!controls) return;
    const preset = CAMERA_PRESETS[cameraCommand.preset];
    cameraTweenRef.current = {
      fromPosition: camera.position.clone(),
      toPosition: new THREE.Vector3(...preset.position),
      fromTarget: controls.target.clone(),
      toTarget: new THREE.Vector3(...preset.target),
      elapsed: 0,
    };
    invalidate();
  }, [camera, cameraCommand, invalidate]);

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
      glow.position.copy(light.position);
      glow.scale.set(glowDiameter, glowDiameter, 1);
      glow.renderOrder = 6;
      currentModel.scene.add(glow);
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
    selectedTargetRef.current = highlightedAnnotation ? model.targets[highlightedAnnotation] : null;
    const helper = selectedHighlightRef.current;
    if (helper) helper.visible = Boolean(selectedTargetRef.current);
    invalidate();
  }, [highlightedAnnotation, invalidate, model.targets]);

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
    if (!canInteract) return;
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

  const finishCardDrag = useCallback((event: ThreeEvent<PointerEvent>, cancelled = false) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.stopPropagation();
    const shouldScan = !cancelled && isVisibleReaderHit(event.ray);
    const capture = drag.target as CaptureTarget;
    dragRef.current = null;
    try { capture.releasePointerCapture?.(drag.pointerId); } catch { /* Capture may have ended already. */ }
    if (canvasRef.current) canvasRef.current.style.touchAction = "pan-y pinch-zoom";
    if (controlsRef.current) controlsRef.current.enabled = true;
    notifyReaderNear(false);
    onCardDrag(false);
    if (shouldScan) {
      onCardScan(drag.card);
      animateCardHome(drag.card, 0.72);
    } else {
      animateCardHome(drag.card, 0);
    }
    invalidate();
  }, [animateCardHome, invalidate, isVisibleReaderHit, notifyReaderNear, onCardDrag, onCardScan]);

  const abortActiveDrag = useCallback(() => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    try { (drag.target as CaptureTarget).releasePointerCapture?.(drag.pointerId); } catch { /* The pointer may already be released. */ }
    if (canvasRef.current) canvasRef.current.style.touchAction = "pan-y pinch-zoom";
    if (controlsRef.current) controlsRef.current.enabled = true;
    notifyReaderNear(false);
    onCardDrag(false);
    animateCardHome(drag.card, 0);
    invalidate();
  }, [animateCardHome, invalidate, notifyReaderNear, onCardDrag]);

  useEffect(() => {
    const abort = () => abortActiveDrag();
    const onVisibility = () => { if (document.hidden) abort(); };
    window.addEventListener("blur", abort);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("blur", abort);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [abortActiveDrag]);

  useEffect(() => {
    abortActiveDrag();
    const currentModel = modelRef.current;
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
  }, [camera, canInteract, gl]);

  useFrame((frame, rawDelta) => {
    const currentModel = modelRef.current;
    const delta = Math.min(rawDelta, 0.05);
    const greenLedAnimating = updateLedChannel(ledChannelsRef.current.green, delta);
    const redLedAnimating = updateLedChannel(ledChannelsRef.current.red, delta);
    let active = greenLedAnimating || redLedAnimating;
    const controls = controlsRef.current;
    if (controls) {
      const tween = cameraTweenRef.current;
      if (tween) {
        tween.elapsed = Math.min(1, tween.elapsed + delta / 0.62);
        const eased = tween.elapsed * tween.elapsed * (3 - 2 * tween.elapsed);
        frame.camera.position.lerpVectors(tween.fromPosition, tween.toPosition, eased);
        controls.target.lerpVectors(tween.fromTarget, tween.toTarget, eased);
        controls.update();
        if (tween.elapsed >= 1) cameraTweenRef.current = null;
        else active = true;
      } else if (controls.update()) {
        active = true;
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
      if (progress >= 1) cardAnimationsRef.current[card] = undefined;
      else active = true;
    }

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
        left: RFID_COMPONENTS.filter((component) => component.view.includes(view) && component.side === "left"),
        right: RFID_COMPONENTS.filter((component) => component.view.includes(view) && component.side === "right"),
      };
      const visibleIds = new Set<RfidComponentId>();
      for (const side of ["left", "right"] as const) {
        const entries = sides[side].flatMap((component) => {
          const object = currentModel.targets[component.id];
          const label = annotationsRef.current.labels.current[component.id];
          const line = annotationsRef.current.lines.current[component.id];
          if (!object || !label || !line) return [];
          boxRef.current.setFromObject(object);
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
          const occluded = hits.some((hit) => !isWithin(hit.object, object));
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
      if (selectedHighlightRef.current && selectedTargetRef.current) selectedHighlightRef.current.setFromObject(selectedTargetRef.current);
      if (readerHighlightRef.current?.visible && currentModel.reader) readerHighlightRef.current.update();
    } else if (!showComponents) {
      for (const component of RFID_COMPONENTS) {
        const label = annotationsRef.current.labels.current[component.id];
        const line = annotationsRef.current.lines.current[component.id];
        if (label) label.style.display = "none";
        if (line) line.style.display = "none";
      }
    }

    const sample = activeSampleRef.current;
    sample.elapsed += delta;
    sample.frames += 1;
    sample.frameMs += delta * 1000;
    if (sample.elapsed >= 1) {
      onMetrics({
        fps: Math.round(sample.frames / sample.elapsed),
        frameTime: sample.frameMs / sample.frames,
        drawCalls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
      });
      activeSampleRef.current = { elapsed: 0, frames: 0, frameMs: 0 };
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

export default function RfidScene(props: Props) {
  return (
    <Canvas
      className="rfid-lab-canvas"
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: CAMERA_PRESETS.reset.position, fov: 38, near: 0.1, far: 80 }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance", stencil: false, depth: true }}
      onCreated={({ gl }) => { gl.setClearColor("#071113", 1); gl.info.autoReset = true; }}
      fallback={<div className="rfid-lab-webgl-fallback" aria-hidden="true">WebGL is unavailable. The accessible scan controls remain available below.</div>}
    >
      <Suspense fallback={null}>
        <RfidWorld {...props} />
      </Suspense>
    </Canvas>
  );
}

