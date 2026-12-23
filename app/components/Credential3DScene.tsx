"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, type MutableRefObject, type RefObject } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Canvas, events, useFrame, useLoader, type ThreeEvent } from "@react-three/fiber";
import { CuboidCollider, Physics, RigidBody, useRapier, type RapierRigidBody } from "@react-three/rapier";
import {
  SiArduino,
  SiGithub,
  SiNodedotjs,
  SiNextdotjs,
  SiPostgresql,
  SiReact,
  SiTypescript,
} from "react-icons/si";
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  DoubleSide,
  Sphere,
  Quaternion,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
  TorusGeometry,
  Vector3,
  type Texture,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

interface Credential3DSceneProps {
  eventSource: RefObject<HTMLElement | null>;
  onReady: () => void;
}

const CARD_WIDTH = 3.9;
const CARD_HEIGHT = CARD_WIDTH * 1.5;
const ROPE_LENGTH = 3.05;
const ROPE_LINKS = 14;
const ROPE_SEGMENT = ROPE_LENGTH / ROPE_LINKS;
const ANCHOR_X = 4.25;
const ANCHOR_Y = 4.9;
const STRAP_WIDTH = 0.24;
const CARD_ATTACHMENT_Y = CARD_HEIGHT / 2 + 0.08;
const CARD_START_Y = ANCHOR_Y - ROPE_LENGTH - CARD_ATTACHMENT_Y;
const ART_URL = "/portfolio/ALIC-CARD-FRONT.png";
const DYNAMIC_BODY = 0 as Parameters<RapierRigidBody["setBodyType"]>[0];
const KINEMATIC_POSITION_BODY = 2 as Parameters<RapierRigidBody["setBodyType"]>[0];

function makeLanyardTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to prepare the ALIC lanyard texture");
  context.fillStyle = "#090a0b";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#dfe7e7";
  context.font = "700 82px Arial, sans-serif";
  context.textBaseline = "middle";
  context.textAlign = "center";
  context.save();
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate(-Math.PI / 2);
  context.fillText("ALIC", 0, 2);
  context.restore();
  context.fillStyle = "#31e0b7";
  context.fillRect(12, 0, 4, canvas.height);
  context.fillRect(canvas.width - 16, 0, 4, canvas.height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapT = RepeatWrapping;
  texture.anisotropy = 2;
  return texture;
}

function makeCredentialBackTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1536;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to prepare the ALIC credential reverse artwork");

  context.fillStyle = "#0a1114";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = "#27413f";
  context.lineWidth = 3;
  context.strokeRect(38, 38, canvas.width - 76, canvas.height - 76);
  context.fillStyle = "#31e0b7";
  context.fillRect(72, 92, 82, 8);
  context.fillStyle = "#f2f6f5";
  context.font = "900 118px Arial, sans-serif";
  context.textAlign = "left";
  context.fillText("ALIC", 72, 246);
  context.fillStyle = "#7b9295";
  context.font = "600 34px Arial, sans-serif";
  context.letterSpacing = "7px";
  context.fillText("BACKEND DEVELOPER", 78, 309);
  context.letterSpacing = "0px";

  context.strokeStyle = "#294145";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(72, 365);
  context.lineTo(952, 365);
  context.stroke();

  let texture: CanvasTexture | null = null;
  const technologies = [
    ["NODE.JS", SiNodedotjs],
    ["POSTGRESQL", SiPostgresql],
    ["NEXT.JS", SiNextdotjs],
    ["REACT", SiReact],
    ["TYPESCRIPT", SiTypescript],
    ["GITHUB", SiGithub],
    ["ARDUINO", SiArduino],
  ] as const;
  context.font = "700 34px Arial, sans-serif";
  context.textBaseline = "middle";
  technologies.forEach(([name, BrandIcon], index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = 78 + column * 438;
    const y = 444 + row * 115;
    const svg = renderToStaticMarkup(createElement(BrandIcon, { size: 64, color: "#31e0b7" }))
      .replace(/currentColor/g, "#31e0b7");
    const logo = new Image();
    logo.onload = () => {
      context.drawImage(logo, x, y - 17, 34, 34);
      if (texture) texture.needsUpdate = true;
    };
    logo.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    context.fillStyle = "#dce6e6";
    context.fillText(name, x + 48, y + 1);
  });

  context.strokeStyle = "#294145";
  context.beginPath();
  context.moveTo(72, 1136);
  context.lineTo(952, 1136);
  context.stroke();
  context.fillStyle = "#7b9295";
  context.font = "600 28px Arial, sans-serif";
  context.letterSpacing = "5px";
  context.fillText("PORTFOLIO", 78, 1200);
  context.letterSpacing = "0px";
  context.fillStyle = "#31e0b7";
  context.font = "700 56px Arial, sans-serif";
  context.fillText("liccy.site", 78, 1294);
  context.fillStyle = "#677b7f";
  context.font = "500 24px Arial, sans-serif";
  context.fillText("SIKUNYA PHOMMAVANH", 78, 1360);

  texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

interface DragState {
  pointerId: number;
  captureTarget: {
    setPointerCapture?: (id: number) => void;
    releasePointerCapture?: (id: number) => void;
  };
  body: RapierRigidBody;
  offset: Vector3;
  last: Vector3;
  velocity: Vector3;
  angularVelocity: Vector3;
  rotation: Quaternion;
  horizontalTurn: Quaternion;
  verticalTurn: Quaternion;
  axis: Vector3;
  position: Vector3;
  anchorPosition: Vector3;
  attachment: Vector3;
  topOffset: Vector3;
  lastClientX: number;
  lastClientY: number;
  lastTime: number;
}

function capturePointer(event: ThreeEvent<PointerEvent>) {
  const target = event.target as unknown as DragState["captureTarget"];
  target.setPointerCapture?.(event.pointerId);
  return target;
}

function isFiniteVector(vector: Vector3) {
  return Number.isFinite(vector.x) && Number.isFinite(vector.y) && Number.isFinite(vector.z);
}

function beginDrag(
  event: ThreeEvent<PointerEvent>,
  bodyRef: RefObject<RapierRigidBody>,
  dragRef: MutableRefObject<DragState | null>
) {
  const body = bodyRef.current;
  if (!body || dragRef.current || event.button !== 0 || !event.isPrimary) return;
  event.stopPropagation();
  const p = body.translation();
  const q = body.rotation();
  body.setBodyType(KINEMATIC_POSITION_BODY, true);
  body.setLinvel({ x: 0, y: 0, z: 0 }, true);
  body.setAngvel({ x: 0, y: 0, z: 0 }, true);
  dragRef.current = {
    pointerId: event.pointerId,
    captureTarget: capturePointer(event),
    body,
    offset: new Vector3(p.x - event.point.x, p.y - event.point.y, p.z - event.point.z),
    last: new Vector3(p.x, p.y, p.z),
    velocity: new Vector3(),
    angularVelocity: new Vector3(),
    rotation: new Quaternion(q.x, q.y, q.z, q.w),
    horizontalTurn: new Quaternion(),
    verticalTurn: new Quaternion(),
    axis: new Vector3(),
    position: new Vector3(),
    anchorPosition: new Vector3(),
    attachment: new Vector3(),
    topOffset: new Vector3(),
    lastClientX: event.clientX,
    lastClientY: event.clientY,
    lastTime: performance.now(),
  };
}

function moveDrag(
  event: ThreeEvent<PointerEvent>,
  dragRef: MutableRefObject<DragState | null>,
  anchorRef: RefObject<RapierRigidBody>
) {
  const drag = dragRef.current;
  if (!drag || drag.pointerId !== event.pointerId) return;
  event.stopPropagation();

  const now = performance.now();
  const dt = Math.max((now - drag.lastTime) / 1000, 1 / 120);
  const dx = event.clientX - drag.lastClientX;
  const dy = event.clientY - drag.lastClientY;
  drag.horizontalTurn.setFromAxisAngle(drag.axis.set(0, 1, 0), dx * 0.009);
  drag.verticalTurn.setFromAxisAngle(drag.axis.set(1, 0, 0), dy * 0.009);
  drag.rotation.premultiply(drag.horizontalTurn).premultiply(drag.verticalTurn).normalize();

  const position = drag.position.copy(event.point).add(drag.offset);
  const anchor = anchorRef.current?.translation();
  if (anchor) {
    drag.anchorPosition.set(anchor.x, anchor.y, anchor.z);
    drag.topOffset.set(0, CARD_ATTACHMENT_Y, 0).applyQuaternion(drag.rotation);
    drag.attachment.copy(position).add(drag.topOffset).sub(drag.anchorPosition);
    drag.attachment.clampLength(0, ROPE_LENGTH - 0.04);
    position.copy(drag.anchorPosition).add(drag.attachment).sub(drag.topOffset);
  }

  if (!isFiniteVector(position) || !Number.isFinite(drag.rotation.x) || !Number.isFinite(drag.rotation.y) || !Number.isFinite(drag.rotation.z) || !Number.isFinite(drag.rotation.w)) return;

  drag.body.setNextKinematicTranslation(position);
  drag.body.setNextKinematicRotation(drag.rotation);
  drag.velocity.copy(position).sub(drag.last).multiplyScalar(1 / dt).clampLength(0, 2.8);
  drag.angularVelocity.set(dy * 0.009 / dt, dx * 0.009 / dt, 0).clampLength(0, 3.4);
  drag.last.copy(position);
  drag.lastClientX = event.clientX;
  drag.lastClientY = event.clientY;
  drag.lastTime = now;
}

function finishDrag(
  event: ThreeEvent<PointerEvent>,
  dragRef: MutableRefObject<DragState | null>,
  lostCapture = false
) {
  const drag = dragRef.current;
  if (!drag || drag.pointerId !== event.pointerId) return;
  event.stopPropagation();
  // R3F capture belongs to the object that started the drag. Raycasting can
  // hit a different strap segment or card face at release time, so releasing
  // through the current event target can leave capture active.
  dragRef.current = null;
  if (!lostCapture) drag.captureTarget.releasePointerCapture?.(event.pointerId);
  drag.body.setBodyType(DYNAMIC_BODY, true);
  drag.body.setLinvel({ x: drag.velocity.x, y: drag.velocity.y, z: drag.velocity.z }, true);
  drag.body.setAngvel(
    { x: drag.angularVelocity.x, y: drag.angularVelocity.y, z: drag.angularVelocity.z },
    true
  );
  drag.body.wakeUp();
}

function DragSurface({
  cardRef,
  anchorRef,
  dragRef,
}: {
  cardRef: RefObject<RapierRigidBody>;
  anchorRef: RefObject<RapierRigidBody>;
  dragRef: MutableRefObject<DragState | null>;
}) {
  return (
    <mesh
      position={[0, 0, 0.13]}
      onPointerDown={(event) => beginDrag(event, cardRef, dragRef)}
      onPointerMove={(event) => moveDrag(event, dragRef, anchorRef)}
      onPointerUp={(event) => finishDrag(event, dragRef)}
      onPointerCancel={(event) => finishDrag(event, dragRef)}
      onLostPointerCapture={(event) => finishDrag(event, dragRef, true)}
    >
      <planeGeometry args={[CARD_WIDTH, CARD_HEIGHT]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

function ALICStrap({
  anchorRef,
  ropeRefs,
  cardRef,
  texture,
  dragRef,
}: {
  anchorRef: RefObject<RapierRigidBody>;
  ropeRefs: MutableRefObject<Array<RapierRigidBody | null>>;
  cardRef: RefObject<RapierRigidBody>;
  texture: CanvasTexture;
  dragRef: MutableRefObject<DragState | null>;
}) {
  const meshRef = useRef<import("three").Mesh>(null);
  const ribbon = useMemo(() => {
    const divisions = (ROPE_LINKS + 1) * 3;
    const positions = new Float32Array((divisions + 1) * 2 * 3);
    const normals = new Float32Array((divisions + 1) * 2 * 3);
    const uvs = new Float32Array((divisions + 1) * 2 * 2);
    const indices: number[] = [];
    for (let i = 0; i <= divisions; i += 1) {
      const v = (i / divisions) * 4;
      uvs.set([0, v, 1, v], i * 4);
      if (i < divisions) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(positions, 3).setUsage(35048));
    geometry.setAttribute("normal", new BufferAttribute(normals, 3).setUsage(35048));
    geometry.setAttribute("uv", new BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.boundingSphere = new Sphere(new Vector3(ANCHOR_X, ANCHOR_Y, 0), ROPE_LENGTH + 0.3);
    const controlPoints = Array.from({ length: ROPE_LINKS + 2 }, () => new Vector3());
    const curve = new CatmullRomCurve3(controlPoints, false, "centripetal", 0.12);
    const samples = Array.from({ length: divisions + 1 }, () => new Vector3());
    const tangents = Array.from({ length: divisions + 1 }, () => new Vector3());
    const sides = Array.from({ length: divisions + 1 }, () => new Vector3());
    const transport = new Quaternion();
    const normal = new Vector3();
    const attachmentOffset = new Vector3();
    return { geometry, divisions, controlPoints, curve, samples, tangents, sides, transport, normal, attachmentOffset };
  }, []);

  useEffect(() => () => ribbon.geometry.dispose(), [ribbon]);
  useFrame(() => {
    const mesh = meshRef.current;
    const anchor = anchorRef.current;
    const card = cardRef.current;
    if (!mesh || !anchor || !card) return;
    const anchorPosition = anchor.translation();
    const start = ribbon.controlPoints[0];
    start.set(anchorPosition.x, anchorPosition.y, anchorPosition.z);
    for (let index = 0; index < ROPE_LINKS; index += 1) {
      const link = ropeRefs.current[index];
      const point = ribbon.controlPoints[index + 1];
      if (!link || !point) return;
      const p = link.translation();
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.z)) return;
      point.set(p.x, p.y, p.z);
    }
    const cardPosition = card.translation();
    const end = ribbon.controlPoints[ROPE_LINKS + 1];
    const rotation = card.rotation();
    const endOffset = ribbon.attachmentOffset.set(0, CARD_ATTACHMENT_Y, 0).applyQuaternion(rotation);
    end.set(cardPosition.x + endOffset.x, cardPosition.y + endOffset.y, cardPosition.z + endOffset.z);

    for (let index = 0; index <= ribbon.divisions; index += 1) {
      ribbon.curve.getPoint(index / ribbon.divisions, ribbon.samples[index]);
    }

    const positions = ribbon.geometry.getAttribute("position") as BufferAttribute;
    const normals = ribbon.geometry.getAttribute("normal") as BufferAttribute;
    const tangent = ribbon.tangents[0];
    const side = ribbon.sides[0];
    const firstNext = ribbon.samples[1];
    tangent.copy(firstNext).sub(ribbon.samples[0]).normalize();
    side.set(1, 0, 0).addScaledVector(tangent, -tangent.x);
    if (side.lengthSq() < 0.0001) side.set(0, 0, 1).addScaledVector(tangent, -tangent.z);
    side.normalize();
    for (let i = 0; i <= ribbon.divisions; i += 1) {
      const previous = ribbon.samples[Math.max(i - 1, 0)];
      const next = ribbon.samples[Math.min(i + 1, ribbon.divisions)];
      const currentTangent = ribbon.tangents[i];
      currentTangent.copy(next).sub(previous);
      if (currentTangent.lengthSq() < 1e-8) currentTangent.copy(i > 0 ? ribbon.tangents[i - 1] : tangent);
      currentTangent.normalize();
      if (i > 0) {
        const previousTangent = ribbon.tangents[i - 1];
        ribbon.transport.setFromUnitVectors(previousTangent, currentTangent);
        ribbon.sides[i].copy(ribbon.sides[i - 1]).applyQuaternion(ribbon.transport);
        ribbon.sides[i].addScaledVector(currentTangent, -ribbon.sides[i].dot(currentTangent));
        if (ribbon.sides[i].lengthSq() < 1e-8) ribbon.sides[i].copy(ribbon.sides[i - 1]);
        ribbon.sides[i].normalize();
      }
      const center = ribbon.samples[i];
      const sampleSide = ribbon.sides[i];
      const halfWidth = STRAP_WIDTH / 2;
      const left = i * 2;
      const right = left + 1;
      positions.setXYZ(left, center.x - sampleSide.x * halfWidth, center.y - sampleSide.y * halfWidth, center.z - sampleSide.z * halfWidth + 0.035);
      positions.setXYZ(right, center.x + sampleSide.x * halfWidth, center.y + sampleSide.y * halfWidth, center.z + sampleSide.z * halfWidth + 0.035);
      ribbon.normal.crossVectors(sampleSide, currentTangent).normalize();
      normals.setXYZ(left, ribbon.normal.x, ribbon.normal.y, ribbon.normal.z);
      normals.setXYZ(right, ribbon.normal.x, ribbon.normal.y, ribbon.normal.z);
    }
    positions.needsUpdate = true;
    normals.needsUpdate = true;
  });

  return (
    <mesh
      ref={meshRef}
      geometry={ribbon.geometry}
      onPointerDown={(event) => beginDrag(event, cardRef, dragRef)}
      onPointerMove={(event) => moveDrag(event, dragRef, anchorRef)}
      onPointerUp={(event) => finishDrag(event, dragRef)}
      onPointerCancel={(event) => finishDrag(event, dragRef)}
      onLostPointerCapture={(event) => finishDrag(event, dragRef, true)}
    >
      <meshStandardMaterial map={texture} side={DoubleSide} metalness={0.04} roughness={0.88} />
    </mesh>
  );
}

function CredentialPhysics({ onReady }: { onReady: () => void }) {
  const { world, rapier } = useRapier();
  const anchorRef = useRef<RapierRigidBody>(null!);
  const cardRef = useRef<RapierRigidBody>(null!);
  const ropeRefs = useRef<Array<RapierRigidBody | null>>(Array.from({ length: ROPE_LINKS }, () => null));
  const dragRef = useRef<DragState | null>(null);
  const artworkSource = useLoader(TextureLoader, ART_URL) as Texture;
  const artwork = useMemo(() => {
    const result = artworkSource.clone();
    result.colorSpace = SRGBColorSpace;
    result.anisotropy = 4;
    result.needsUpdate = true;
    return result;
  }, [artworkSource]);
  const lanyardTexture = useMemo(() => makeLanyardTexture(), []);
  const reverseTexture = useMemo(() => makeCredentialBackTexture(), []);
  const cardGeometry = useMemo(() => new RoundedBoxGeometry(CARD_WIDTH, CARD_HEIGHT, 0.2, 6, 0.075), []);
  const claspGeometry = useMemo(() => new RoundedBoxGeometry(0.4, 0.34, 0.18, 5, 0.07), []);
  const ringGeometry = useMemo(() => new TorusGeometry(0.14, 0.035, 12, 32), []);

  useEffect(() => {
    const joints: Array<ReturnType<typeof world.createImpulseJoint>> = [];
    let retryFrame = 0;
    let disposed = false;
    const connectRope = () => {
      if (disposed) return;
      const links = ropeRefs.current;
      if (!anchorRef.current || !cardRef.current || links.some((link) => !link)) {
        retryFrame = requestAnimationFrame(connectRope);
        return;
      }
      const first = links[0];
      if (!first) return;
      joints.push(world.createImpulseJoint(
        rapier.JointData.spherical({ x: 0, y: 0, z: 0 }, { x: 0, y: ROPE_SEGMENT / 2, z: 0 }),
        anchorRef.current,
        first,
        true
      ));
      for (let index = 1; index < ROPE_LINKS; index += 1) {
        const previous = links[index - 1];
        const next = links[index];
        if (!previous || !next) continue;
        joints.push(world.createImpulseJoint(
          rapier.JointData.spherical({ x: 0, y: -ROPE_SEGMENT / 2, z: 0 }, { x: 0, y: ROPE_SEGMENT / 2, z: 0 }),
          previous,
          next,
          true
        ));
      }
      const last = links[ROPE_LINKS - 1];
      if (last) {
        joints.push(world.createImpulseJoint(
          rapier.JointData.spherical({ x: 0, y: -ROPE_SEGMENT / 2, z: 0 }, { x: 0, y: CARD_ATTACHMENT_Y, z: 0 }),
          last,
          cardRef.current,
          true
        ));
      }
      onReady();
    };
    connectRope();
    return () => {
      disposed = true;
      cancelAnimationFrame(retryFrame);
      joints.forEach((joint) => world.removeImpulseJoint(joint, true));
      artwork.dispose();
      lanyardTexture.dispose();
      reverseTexture.dispose();
      cardGeometry.dispose();
      claspGeometry.dispose();
      ringGeometry.dispose();
    };
  }, [artwork, cardGeometry, claspGeometry, lanyardTexture, onReady, rapier, reverseTexture, ringGeometry, world]);

  return (
    <>
      <RigidBody ref={anchorRef} type="fixed" colliders={false} position={[ANCHOR_X, ANCHOR_Y, 0]} />
      {Array.from({ length: ROPE_LINKS }, (_, index) => (
        <RigidBody
          key={index}
          ref={(body) => {
            ropeRefs.current[index] = body;
          }}
          type="dynamic"
          colliders={false}
          position={[ANCHOR_X, ANCHOR_Y - ROPE_SEGMENT * (index + 0.5), 0]}
          linearDamping={0.9}
          angularDamping={1.25}
          mass={0.018}
        >
          <CuboidCollider args={[0.025, ROPE_SEGMENT / 2, 0.025]} collisionGroups={0} />
        </RigidBody>
      ))}
      <RigidBody
        ref={cardRef}
        type="dynamic"
        colliders={false}
        position={[ANCHOR_X, CARD_START_Y, 0]}
        linearDamping={0.48}
        angularDamping={0.68}
        mass={0.38}
        ccd
      >
        <CuboidCollider args={[CARD_WIDTH * 0.47, CARD_HEIGHT * 0.47, 0.11]} />
        <DragSurface cardRef={cardRef} anchorRef={anchorRef} dragRef={dragRef} />
        <mesh geometry={cardGeometry}>
          <meshPhysicalMaterial color="#0b1012" metalness={0.38} roughness={0.29} clearcoat={0.82} clearcoatRoughness={0.18} />
        </mesh>
        {/* Artwork remains the complete supplied image on an undistorted 2:3 plane. */}
        <mesh position={[0, 0, 0.106]}>
          <planeGeometry args={[CARD_WIDTH * 0.97, CARD_HEIGHT * 0.97]} />
          <meshBasicMaterial map={artwork} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, -0.106]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[CARD_WIDTH * 0.97, CARD_HEIGHT * 0.97]} />
          <meshBasicMaterial map={reverseTexture} toneMapped={false} />
        </mesh>
        <mesh geometry={claspGeometry} position={[0, CARD_HEIGHT / 2 + 0.08, 0]}>
          <meshStandardMaterial color="#c5d0d2" metalness={0.96} roughness={0.18} />
        </mesh>
        <mesh geometry={ringGeometry} position={[0, CARD_HEIGHT / 2 + 0.28, 0]}>
          <meshStandardMaterial color="#d7e1e3" metalness={0.96} roughness={0.16} />
        </mesh>
      </RigidBody>
      <ALICStrap anchorRef={anchorRef} ropeRefs={ropeRefs} cardRef={cardRef} texture={lanyardTexture} dragRef={dragRef} />
    </>
  );
}

export default function Credential3DScene({ eventSource, onReady }: Credential3DSceneProps) {
  const ready = useRef(false);
  const handleReady = useCallback(() => {
    if (ready.current) return;
    ready.current = true;
    onReady();
  }, [onReady]);

  return (
    <div className="credential-interaction-surface" aria-hidden="true">
      <Canvas
        dpr={[1, 1.25]}
        frameloop="demand"
        camera={{ position: [0, 0, 13], fov: 39 }}
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
        eventSource={eventSource}
        eventPrefix="client"
        events={(state) => ({
          ...events(state),
          compute(event, root) {
            const bounds = root.gl.domElement.getBoundingClientRect();
            root.pointer.set(
              ((event as PointerEvent).clientX - bounds.left) / bounds.width * 2 - 1,
              -(((event as PointerEvent).clientY - bounds.top) / bounds.height) * 2 + 1
            );
            root.raycaster.setFromCamera(root.pointer, root.camera);
          },
        })}
      >
        <ambientLight intensity={0.76} />
        <directionalLight position={[-3.5, 4, 5]} intensity={2.45} color="#e8ffff" />
        <pointLight position={[2.6, 1.9, 1.5]} intensity={1.25} color="#d4e4e7" />
        <pointLight position={[-2, -1.2, 1]} intensity={0.5} color="#31e0b7" />
        <Suspense fallback={null}>
          <Physics gravity={[0, -9.81, 0]} timeStep={1 / 60} interpolate updateLoop="independent" numSolverIterations={8}>
            <CredentialPhysics onReady={handleReady} />
          </Physics>
        </Suspense>
      </Canvas>
    </div>
  );
}
