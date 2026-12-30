"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  Box,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  ScanLine,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import {
  RFID_COMPONENTS,
  type AnnotationBindings,
  type CameraCommand,
  type CameraPreset,
  type RfidAnnotationId,
  type RfidCard,
  type RfidComponentId,
  type RfidState,
} from "./rfidComponents";
import RfidComponentPanel from "./RfidComponentPanel";
import { useRfidSimulation } from "./useRfidSimulation";

const RfidScene = dynamic(() => import("./RfidScene"), {
  ssr: false,
  loading: () => (
    <div className="rfid-lab-loading" role="status">
      Loading the V2 project model…
    </div>
  ),
});

const COPY = {
  en: {
    back: "Portfolio",
    eyebrow: "ALIC / INTERACTIVE PROJECT LAB",
    title: "RFID Smart Door Lock",
    badge: "DEVELOPMENT ONLY · LOCAL SIMULATION",
    intro:
      "Explore the approved V2 model from every side. Drag the white card or blue fob toward the reader, then watch the local access sequence.",
    viewer: "Interactive RFID project model",
    model: "MODEL",
    loading: "Loading approved V2 model",
    ready: "V2 model ready",
    readerNear: "READER IN RANGE",
    orbitHint: "Drag the model to orbit · scroll to zoom",
    camera: "CAMERA VIEW",
    front: "Front",
    rear: "Rear",
    top: "Top",
    circuit: "Circuit view",
    explodeTitle: "Exploded assembly",
    explode: "Explode",
    reassemble: "Reassemble",
    resetAssembly: "Reset assembly",
    stage: "STAGE",
    explosionStages: ["Camera", "Outer shell", "Electronics", "Labels"],
    separationLevel: "Separation level",
    scanLocked: "Reassemble the model before scanning or moving cards.",
    resetCamera: "Reset camera",
    performance: "ACTIVE FRAME SAMPLE",
    fps: "FPS",
    frameTime: "FRAME",
    drawCalls: "CALLS",
    triangles: "TRIANGLES",
    cards: "SIMULATED RFID OBJECTS",
    authorized: "White card · Authorized",
    unauthorized: "Blue fob · Unauthorized",
    selected: "Selected object",
    scanWhite: "Scan white card",
    scanBlue: "Scan blue fob",
    scanBusy: "Scan in progress",
    resetDemo: "Reset demo",
    showComponents: "Show labels",
    hideComponents: "Hide labels",
    scanHint: "Drag a model card to the reader, or use either scan button.",
    localOnly:
      "Local simulation only. No physical lock, controller, or access hardware is connected.",
    approximate:
      "Internal components are model annotations; electrical behavior is not simulated.",
    lcd: "LCD display",
    systemState: "SYSTEM STATE",
    ledOff: "Both LEDs off",
    ledGreen: "Green LED active",
    ledRed: "Red LED active",
    state: {
      IDLE: "Ready",
      DRAGGING: "Card selected",
      SCANNING: "Scanning card…",
      ACCESS_GRANTED: "Access granted",
      DOOR_OPEN: "Door open · auto closes in 5 seconds",
      DOOR_CLOSING: "Door closing",
      ACCESS_DENIED: "Card rejected",
    } satisfies Record<RfidState, string>,
    componentTitle: "COMPONENT NOTES",
    componentHint:
      "Choose a visible label to highlight a modeled part and read its note.",
    componentNavigation: "COMPONENT FOCUS",
    selectComponent: "Select a component",
    previousComponent: "Previous component",
    nextComponent: "Next component",
    backToOverview: "Back to overview",
    closeDetails: "Close component details",
    annotationsApprox: "APPROXIMATE PARTS",
    fallback:
      "The 3D model could not start here. The local scan controls remain available below.",
    retry: "Retry model loading",
    stateSummary: "Simulation feedback",
  },
  lo: {
    back: "ກັບໄປໜ້າຜົນງານ",
    eyebrow: "ALIC / ຫ້ອງທົດລອງໂຄງການ",
    title: "ລະບົບລັອກປະຕູ RFID",
    badge: "ສຳລັບພັດທະນາເທົ່ານັ້ນ · ຈຳລອງພາຍໃນເຄື່ອງ",
    intro:
      "ລອງເລ່ນບຈຳລອງ V2 ທີ່ອະນຸມັດຈາກທຸກດ້ານ. ລາກບັດສີຂາວ ຫຼືພວງກະແຈສີຟ້າໄປຫາເຄື່ອງອ່ານ ແລ້ວເບິ່ງລຳດັບການຈຳລອງ.",
    viewer: "ແບບຈຳລອງໂຄງການ RFID ແບບໂຕ້ຕອບ",
    model: "ແບບຈຳລອງ",
    loading: "ກຳລັງໂຫຼດແບບ V2 ທີ່ອະນຸມັດ",
    ready: "ໂຫຼດແບບ V2 ແລ້ວ",
    readerNear: "ຢູ່ໃນລະຍະເຄື່ອງອ່ານ",
    orbitHint: "ລາກແບບຈຳລອງເພື່ອໝຸນ · ເລື່ອນເພື່ອຊູມ",
    camera: "ມຸມກ້ອງ",
    front: "ດ້ານໜ້າ",
    rear: "ດ້ານຫຼັງ",
    top: "ດ້ານເທິງ",
    circuit: "ເບິ່ງວົງຈອນ",
    explodeTitle: "ມຸມມອງແຍກສ່ວນປະກອບ",
    explode: "ແຍກອອກ",
    reassemble: "ປະກອບຄືນ",
    resetAssembly: "ປະກອບຄືນທັນທີ",
    stage: "ຂັ້ນຕອນ",
    explosionStages: ["ມຸມກ້ອງ", "ໂຄງຮ່າງ", "ອຸປະກອນ", "ປ້າຍຊື່"],
    separationLevel: "ລະດັບການແຍກ",
    scanLocked: "ປະກອບແບບຈຳລອງຄືນກ່ອນເພື່ອສະແກນຫຼືຍ້າຍບັດ.",
    resetCamera: "ຕັ້ງກ້ອງຄືນ",
    performance: "ຄ່າວັດແທກຂະນະໃຊ້",
    fps: "FPS",
    frameTime: "ເວລາເຟຣມ",
    drawCalls: "ຄຳສັ່ງວາດ",
    triangles: "ສາມຫຼ່ຽມ",
    cards: "ວັດຖຸ RFID ຈຳລອງ",
    authorized: "ບັດຂາວ · ອະນຸຍາດ",
    unauthorized: "ພວງກະແຈຟ້າ · ບໍ່ອະນຸຍາດ",
    selected: "ວັດຖຸທີ່ເລືອກ",
    scanWhite: "ສະແກນບັດຂາວ",
    scanBlue: "ສະແກນພວງກະແຈຟ້າ",
    scanBusy: "ກຳລັງສະແກນ",
    resetDemo: "ຕັ້ງການຈຳລອງຄືນ",
    showComponents: "ສະແດງປ້າຍຊື່",
    hideComponents: "ເຊື່ອງປ້າຍຊື່",
    scanHint: "ລາກບັດໃນແບບຈຳລອງໄປຫາເຄື່ອງອ່ານ ຫຼືໃຊ້ປຸ່ມສະແກນ.",
    localOnly:
      "ຈຳລອງພາຍໃນເວັບເທົ່ານັ້ນ. ບໍ່ໄດ້ເຊື່ອມຕໍ່ລັອກ, ແຜງຄວບຄຸມ ຫຼືຮາດແວຈິງ.",
    approximate:
      "ສ່ວນປະກອບພາຍໃນແມ່ນປ້າຍກຳກັບຂອງແບບຈຳລອງ; ບໍ່ໄດ້ຈຳລອງວົງຈອນໄຟຟ້າ.",
    lcd: "ຈໍ LCD ໃນແບບຈຳລອງ",
    systemState: "ສະຖານະລະບົບ",
    ledOff: "ປິດໄຟ LED ທັງສອງ",
    ledGreen: "ໄຟ LED ສີຂຽວເຮັດວຽກ",
    ledRed: "ໄຟ LED ສີແດງເຮັດວຽກ",
    state: {
      IDLE: "ພ້ອມໃຊ້",
      DRAGGING: "ເລືອກບັດແລ້ວ",
      SCANNING: "ກຳລັງສະແກນບັດ…",
      ACCESS_GRANTED: "ອະນຸຍາດໃຫ້ເຂົ້າ",
      DOOR_OPEN: "ປະຕູເປີດ · ຈະປິດໃນ 5 ວິນາທີ",
      DOOR_CLOSING: "ກຳລັງປິດປະຕູ",
      ACCESS_DENIED: "ບັດຖືກປະຕິເສດ",
    } satisfies Record<RfidState, string>,
    componentTitle: "ລາຍລະອຽດສ່ວນປະກອບ",
    componentHint: "ເລືອກປ້າຍທີ່ເຫັນໄດ້ ເພື່ອເນັ້ນຊິ້ນສ່ວນແລະອ່ານຄຳອະທິບາຍ.",
    componentNavigation: "ໂຟກັດສ່ວນປະກອບ",
    selectComponent: "ເລືອກສ່ວນປະກອບ",
    previousComponent: "ສ່ວນປະກອບກ່ອນໜ້າ",
    nextComponent: "ສ່ວນປະກອບຖັດໄປ",
    backToOverview: "ກັບໄປພາບລວມ",
    closeDetails: "ປິດລາຍລະອຽດສ່ວນປະກອບ",
    annotationsApprox: "ສ່ວນປະກອບປະມານ",
    fallback:
      "ບໍ່ສາມາດເປີດແບບຈຳລອງ 3D ໄດ້. ປຸ່ມຈຳລອງການສະແກນດ້ານລຸ່ມຍັງໃຊ້ໄດ້.",
    retry: "ລອງໂຫຼດແບບຈຳລອງອີກຄັ້ງ",
    stateSummary: "ຜົນຕອບຮັບຈຳລອງ",
  },
} as const;

type Copy = typeof COPY.en | typeof COPY.lo;

class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch() {
    // The accessible control panel remains usable if WebGL or the model fails.
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export interface RfidExperienceProps {
  mode?: "lab" | "portfolio";
  onClose?: () => void;
}

export default function RfidExperience({
  mode = "lab",
  onClose,
}: RfidExperienceProps) {
  const { language, toggleLanguage } = useLanguage();
  const lo = language === "lo";
  const copy: Copy = lo ? COPY.lo : COPY.en;
  const reduceMotion = useReducedMotion() ?? false;
  const simulation = useRfidSimulation(lo ? "lo" : "en");
  const [ready, setReady] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [selectedCard, setSelectedCard] = useState<RfidCard>("authorized");
  const [readerNear, setReaderNear] = useState(false);
  const dragging = simulation.state === "DRAGGING";
  const [showComponents, setShowComponents] = useState(false);
  const [selectedAnnotation, setSelectedAnnotation] =
    useState<RfidComponentId | null>(null);
  const [hoveredAnnotation, setHoveredAnnotation] =
    useState<RfidComponentId | null>(null);
  const [componentFocusCommand, setComponentFocusCommand] = useState<{
    id: number;
    componentId: RfidComponentId | null;
  }>({ id: 0, componentId: null });
  const [cameraCommand, setCameraCommand] = useState<CameraCommand>({
    id: 0,
    preset: "reset",
  });
  const [metrics, setMetrics] = useState<{
    fps: number;
    frameTime: number;
    drawCalls: number;
    triangles: number;
  } | null>(null);
  const [explosionCommand, setExplosionCommand] = useState({
    id: 0,
    progress: 0,
    animate: false,
  });
  const [explosionProgress, setExplosionProgress] = useState(0);
  const [explosionTransition, setExplosionTransition] = useState(false);
  const explosionSequenceRef = useRef(0);
  const activeExplosionIdRef = useRef(0);
  const showComponentsBeforeExplosionRef = useRef(false);
  const showComponentsBeforeFocusRef = useRef(false);
  const focusSessionActiveRef = useRef(false);
  const pendingFocusIdRef = useRef<RfidComponentId | null>(null);
  const labelRefs = useRef<
    Partial<Record<RfidAnnotationId, HTMLElement | null>>
  >({});
  const lineRefs = useRef<
    Partial<Record<RfidAnnotationId, SVGLineElement | null>>
  >({});
  const componentPickerRef = useRef<HTMLSelectElement>(null);
  const annotationBindings: AnnotationBindings = useMemo(
    () => ({ labels: labelRefs, lines: lineRefs }),
    [],
  );
  const explosionLocked = explosionTransition || explosionProgress > 0.001;
  const startScan = simulation.startScan;
  const onReady = useCallback(() => setReady(true), []);
  const onMetrics = useCallback(
    (value: {
      fps: number;
      frameTime: number;
      drawCalls: number;
      triangles: number;
    }) => setMetrics(value),
    [],
  );
  const setReaderApproach = useCallback(
    (near: boolean) => setReaderNear(near),
    [],
  );
  const sendCameraCommand = useCallback(
    (preset: CameraPreset) => {
      if (dragging || explosionLocked) return;
      setCameraCommand((current) => ({ id: current.id + 1, preset }));
    },
    [dragging, explosionLocked],
  );
  const sendComponentFocus = useCallback(
    (componentId: RfidComponentId | null) => {
      setComponentFocusCommand((current) => ({
        id: current.id + 1,
        componentId,
      }));
    },
    [],
  );

  const requestExplosionProgress = useCallback(
    (progress: number, animate: boolean, force = false) => {
      if (!ready || (!force && simulation.state !== "IDLE")) return;
      const target = Math.max(0, Math.min(1, progress));
      if (explosionProgress <= 0.001 && target > 0.001)
        showComponentsBeforeExplosionRef.current = showComponents;
      const hasChange =
        Math.abs(target - explosionProgress) > 0.001 || explosionTransition;
      const shouldAnimate = animate && hasChange && !reduceMotion;
      const id = ++explosionSequenceRef.current;
      activeExplosionIdRef.current = id;
      setExplosionTransition(hasChange);
      if (!shouldAnimate) setExplosionProgress(target);
      setExplosionCommand({ id, progress: target, animate: shouldAnimate });
      if (!shouldAnimate)
        setShowComponents(
          target >= 0.88 ? true : showComponentsBeforeExplosionRef.current,
        );
    },
    [
      explosionProgress,
      explosionTransition,
      ready,
      reduceMotion,
      showComponents,
      simulation.state,
    ],
  );

  const onExplosionProgress = useCallback((id: number, progress: number) => {
    if (id !== activeExplosionIdRef.current) return;
    const value = Math.max(0, Math.min(1, progress));
    setExplosionProgress(value);
    setShowComponents(
      value >= 0.88 ? true : showComponentsBeforeExplosionRef.current,
    );
  }, []);

  const onExplosionComplete = useCallback(
    (id: number, progress: number) => {
      if (id !== activeExplosionIdRef.current) return;
      setExplosionProgress(progress);
      setExplosionTransition(false);
      setShowComponents(
        progress >= 0.88 ? true : showComponentsBeforeExplosionRef.current,
      );
      if (progress >= 0.999 && pendingFocusIdRef.current) {
        const componentId = pendingFocusIdRef.current;
        pendingFocusIdRef.current = null;
        sendComponentFocus(componentId);
      }
    },
    [sendComponentFocus],
  );

  const scan = useCallback(
    (card: RfidCard) => {
      if (explosionLocked) return;
      setSelectedCard(card);
      startScan(card);
    },
    [explosionLocked, startScan],
  );
  const scanFromScene = useCallback(
    (card: RfidCard) => {
      if (!explosionLocked) startScan(card);
    },
    [explosionLocked, startScan],
  );

  const clearComponentFocus = useCallback(() => {
    const hadFocus = focusSessionActiveRef.current;
    focusSessionActiveRef.current = false;
    pendingFocusIdRef.current = null;
    setSelectedAnnotation(null);
    setHoveredAnnotation(null);
    sendComponentFocus(null);
    if (hadFocus) setShowComponents(showComponentsBeforeFocusRef.current);
  }, [sendComponentFocus]);

  const selectComponent = useCallback(
    (id: RfidComponentId) => {
      if (!ready || simulation.state !== "IDLE") return;
      if (!focusSessionActiveRef.current) {
        showComponentsBeforeFocusRef.current = showComponents;
        focusSessionActiveRef.current = true;
      }
      setSelectedAnnotation(id);
      setHoveredAnnotation(null);
      setShowComponents(true);
      if (
        explosionProgress < 0.999 ||
        explosionTransition ||
        explosionCommand.progress < 0.999
      ) {
        pendingFocusIdRef.current = id;
        requestExplosionProgress(1, true);
      } else {
        pendingFocusIdRef.current = null;
        sendComponentFocus(id);
      }
    },
    [
      explosionCommand.progress,
      explosionProgress,
      explosionTransition,
      ready,
      requestExplosionProgress,
      sendComponentFocus,
      showComponents,
      simulation.state,
    ],
  );

  const selectAdjacentComponent = useCallback(
    (step: -1 | 1) => {
      const currentIndex = selectedAnnotation
        ? RFID_COMPONENTS.findIndex(
            (component) => component.id === selectedAnnotation,
          )
        : step < 0
          ? 0
          : -1;
      const nextIndex =
        (currentIndex + step + RFID_COMPONENTS.length) % RFID_COMPONENTS.length;
      selectComponent(RFID_COMPONENTS[nextIndex].id);
    },
    [selectComponent, selectedAnnotation],
  );

  const closeComponentPanel = useCallback(() => {
    clearComponentFocus();
    requestAnimationFrame(() => componentPickerRef.current?.focus());
  }, [clearComponentFocus]);

  useEffect(() => {
    if (!onClose) return;
    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (selectedAnnotation) closeComponentPanel();
      else onClose();
    };
    document.addEventListener("keydown", handleEscape, true);
    return () => document.removeEventListener("keydown", handleEscape, true);
  }, [closeComponentPanel, onClose, selectedAnnotation]);

  const retryScene = useCallback(() => {
    setReady(false);
    setLoadAttempt((attempt) => attempt + 1);
  }, []);

  const handleViewerKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === "Escape" && selectedAnnotation) {
        event.preventDefault();
        closeComponentPanel();
        return;
      }
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest(
          "button, input, select, textarea, [contenteditable='true']",
        )
      )
        return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        selectAdjacentComponent(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        selectAdjacentComponent(1);
      }
    },
    [closeComponentPanel, selectAdjacentComponent, selectedAnnotation],
  );

  const reassemble = useCallback(
    (animate: boolean, force = false) => {
      clearComponentFocus();
      requestExplosionProgress(0, animate, force);
    },
    [clearComponentFocus, requestExplosionProgress],
  );

  const resetPlayground = useCallback(() => {
    reassemble(false, true);
    simulation.reset();
  }, [reassemble, simulation]);

  const highlightedAnnotation = hoveredAnnotation ?? selectedAnnotation;
  const status = copy.state[simulation.state];
  const ledLabel =
    simulation.activeLed === "green"
      ? copy.ledGreen
      : simulation.activeLed === "red"
        ? copy.ledRed
        : copy.ledOff;
  const explosionStage =
    explosionProgress < 0.22
      ? 0
      : explosionProgress < 0.53
        ? 1
        : explosionProgress < 0.88
          ? 2
          : 3;
  const entranceMotion =
    mode === "portfolio"
      ? { initial: false as const, animate: { opacity: 1, y: 0 } }
      : reduceMotion
        ? { initial: false as const, animate: { opacity: 1, y: 0 } }
        : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 } };

  return (
    <motion.div
      className={`rfid-lab${mode === "portfolio" ? " rfid-experience-embedded" : ""}`}
      initial={entranceMotion.initial}
      animate={entranceMotion.animate}
      transition={
        reduceMotion ? { duration: 0 } : { duration: 0.42, ease: "easeOut" }
      }
    >
      {mode === "lab" && (
        <>
          <header className="rfid-lab-header">
            <Link className="rfid-lab-back" href="/" aria-label={copy.back}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{copy.back}</span>
            </Link>
            <div className="rfid-lab-heading">
              <p className="rfid-lab-eyebrow">{copy.eyebrow}</p>
              <h1>{copy.title}</h1>
            </div>
            <button
              className="rfid-lab-language"
              type="button"
              onClick={toggleLanguage}
              aria-label={lo ? "Switch to English" : "ປ່ຽນເປັນພາສາລາວ"}
            >
              {lo ? "ລາວ" : "EN"}
            </button>
            <span className="rfid-lab-badge">{copy.badge}</span>
          </header>

          <p className="rfid-lab-intro">{copy.intro}</p>
        </>
      )}

      <section
        className="rfid-lab-viewer"
        aria-label={copy.viewer}
        tabIndex={0}
        onKeyDown={handleViewerKeyDown}
      >
        <div className="rfid-lab-viewer-topline">
          <span className="rfid-lab-viewer-kicker">
            <i aria-hidden="true" />
            {copy.model}
          </span>
          <span
            className={`rfid-lab-status is-${simulation.state.toLowerCase()}`}
            aria-live="polite"
          >
            {simulation.state === "IDLE" && readerNear
              ? copy.readerNear
              : status}
          </span>
          <span className="rfid-lab-load-state">
            {ready ? copy.ready : copy.loading}
          </span>
        </div>

        <div
          className={`rfid-lab-display${selectedAnnotation ? " has-component-panel" : ""}`}
        >
          <div
            className={`rfid-lab-stage${dragging ? " is-dragging" : ""}${readerNear ? " is-reader-near" : ""}`}
          >
            <div className="rfid-lab-stage-grid" aria-hidden="true" />
            <div className="rfid-lab-stage-halo" aria-hidden="true" />
            <SceneErrorBoundary
              key={loadAttempt}
              fallback={
                <div className="rfid-lab-error" role="alert">
                  <p>{copy.fallback}</p>
                  <button type="button" onClick={retryScene}>
                    {copy.retry}
                  </button>
                </div>
              }
            >
              <RfidScene
                mode="lab"
                cameraCommand={cameraCommand}
                componentFocus={componentFocusCommand}
                doorOpen={simulation.doorOpen && !explosionLocked}
                lcdLines={simulation.lcdLines}
                activeLed={simulation.activeLed}
                showComponents={showComponents}
                highlightedAnnotation={highlightedAnnotation}
                annotations={annotationBindings}
                resetKey={simulation.resetKey}
                reducedMotion={reduceMotion}
                canInteract={simulation.canInteract && !explosionLocked}
                explosionCommand={explosionCommand}
                webglFallbackText={copy.fallback}
                onExplosionProgress={onExplosionProgress}
                onExplosionComplete={onExplosionComplete}
                onCardScan={scanFromScene}
                onCardSelect={setSelectedCard}
                onCardDrag={simulation.setDragging}
                onComponentSelect={selectComponent}
                onComponentHover={(id) => setHoveredAnnotation(id)}
                onReaderApproach={setReaderApproach}
                onDoorSettled={simulation.onDoorSettled}
                onReady={onReady}
                onMetrics={mode === "lab" ? onMetrics : undefined}
              />
            </SceneErrorBoundary>

            {showComponents && (
              <>
                <svg className="rfid-lab-annotation-lines" aria-hidden="true">
                  {RFID_COMPONENTS.map((component) => (
                    <line
                      key={component.id}
                      ref={(node) => {
                        lineRefs.current[component.id] = node;
                      }}
                    />
                  ))}
                </svg>
                <div className="rfid-lab-annotation-labels">
                  {RFID_COMPONENTS.map((component, index) => {
                    const label = lo ? component.lo.title : component.en.title;
                    return (
                      <button
                        key={component.id}
                        ref={(node) => {
                          labelRefs.current[component.id] = node;
                        }}
                        type="button"
                        className={
                          selectedAnnotation === component.id
                            ? "is-selected"
                            : ""
                        }
                        onMouseEnter={() => setHoveredAnnotation(component.id)}
                        onMouseLeave={() =>
                          setHoveredAnnotation((current) =>
                            current === component.id ? null : current,
                          )
                        }
                        onFocus={() => setHoveredAnnotation(component.id)}
                        onBlur={() =>
                          setHoveredAnnotation((current) =>
                            current === component.id ? null : current,
                          )
                        }
                        onClick={() => selectComponent(component.id)}
                        aria-pressed={selectedAnnotation === component.id}
                        tabIndex={0}
                        data-annotation-order={index + 1}
                      >
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        {label}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
            {(hoveredAnnotation || selectedAnnotation) &&
              (() => {
                const current = RFID_COMPONENTS.find(
                  (component) =>
                    component.id === (hoveredAnnotation ?? selectedAnnotation),
                );
                if (!current) return null;
                return (
                  <div className="rfid-lab-hover-name" aria-live="polite">
                    {lo ? current.lo.title : current.en.title}
                  </div>
                );
              })()}
            {simulation.state === "SCANNING" && (
              <div className="rfid-lab-scan-beam" aria-hidden="true" />
            )}
            <div className="rfid-lab-orbit-hint">
              <span>↻</span>
              {copy.orbitHint}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {selectedAnnotation && (
              <RfidComponentPanel
                componentId={selectedAnnotation}
                index={
                  RFID_COMPONENTS.findIndex(
                    (component) => component.id === selectedAnnotation,
                  ) + 1
                }
                total={RFID_COMPONENTS.length}
                language={lo ? "lo" : "en"}
                reducedMotion={reduceMotion}
                onSelect={selectComponent}
                onPrevious={() => selectAdjacentComponent(-1)}
                onNext={() => selectAdjacentComponent(1)}
                onClose={closeComponentPanel}
              />
            )}
          </AnimatePresence>
        </div>

        <div
          className="rfid-lab-focus-nav"
          role="group"
          aria-label={copy.componentNavigation}
        >
          <button
            type="button"
            className="rfid-lab-focus-step"
            onClick={() => selectAdjacentComponent(-1)}
            disabled={!ready || simulation.state !== "IDLE"}
            aria-label={copy.previousComponent}
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <label className="rfid-lab-focus-picker">
            <span>{copy.componentNavigation}</span>
            <select
              ref={componentPickerRef}
              aria-label={copy.selectComponent}
              value={selectedAnnotation ?? ""}
              onChange={(event) => {
                if (event.currentTarget.value)
                  selectComponent(event.currentTarget.value as RfidComponentId);
              }}
              disabled={!ready || simulation.state !== "IDLE"}
            >
              <option value="">{copy.selectComponent}</option>
              {RFID_COMPONENTS.map((component) => (
                <option key={component.id} value={component.id}>
                  {lo ? component.lo.title : component.en.title}
                </option>
              ))}
            </select>
          </label>
          <span className="rfid-lab-focus-index" aria-live="polite">
            {String(
              selectedAnnotation
                ? RFID_COMPONENTS.findIndex(
                    (component) => component.id === selectedAnnotation,
                  ) + 1
                : 0,
            ).padStart(2, "0")}{" "}
            <i>/</i> {String(RFID_COMPONENTS.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            className="rfid-lab-focus-step"
            onClick={() => selectAdjacentComponent(1)}
            disabled={!ready || simulation.state !== "IDLE"}
            aria-label={copy.nextComponent}
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="rfid-lab-focus-back"
            onClick={clearComponentFocus}
            disabled={!selectedAnnotation}
          >
            {copy.backToOverview}
          </button>
        </div>

        <div className="rfid-lab-camera-row">
          <span className="rfid-lab-row-label">{copy.camera}</span>
          <div className="rfid-lab-button-group" aria-label={copy.camera}>
            <button
              type="button"
              onClick={() => sendCameraCommand("front")}
              aria-pressed={cameraCommand.preset === "front"}
              disabled={explosionLocked || dragging}
            >
              {copy.front}
            </button>
            <button
              type="button"
              onClick={() => sendCameraCommand("rear")}
              aria-pressed={cameraCommand.preset === "rear"}
              disabled={explosionLocked || dragging}
            >
              {copy.rear}
            </button>
            <button
              type="button"
              onClick={() => sendCameraCommand("top")}
              aria-pressed={cameraCommand.preset === "top"}
              disabled={explosionLocked || dragging}
            >
              {copy.top}
            </button>
            <button
              type="button"
              onClick={() => sendCameraCommand("circuit")}
              aria-pressed={cameraCommand.preset === "circuit"}
              disabled={explosionLocked || dragging}
            >
              {copy.circuit}
            </button>
            <button
              type="button"
              onClick={() => sendCameraCommand("reset")}
              aria-label={copy.resetCamera}
              disabled={explosionLocked || dragging}
            >
              <RotateCcw size={13} aria-hidden="true" />
              {copy.resetCamera}
            </button>
          </div>
        </div>

        <div
          className="rfid-lab-explode-controls"
          role="group"
          aria-labelledby="rfid-explode-heading"
        >
          <div className="rfid-lab-explode-topline">
            <div className="rfid-lab-explode-heading">
              <Box size={15} aria-hidden="true" />
              <strong id="rfid-explode-heading">{copy.explodeTitle}</strong>
              <span>
                {copy.stage} {explosionStage + 1} / 4 ·{" "}
                {copy.explosionStages[explosionStage]}
              </span>
            </div>
            <div className="rfid-lab-explode-actions">
              <button
                type="button"
                onClick={() => requestExplosionProgress(1, true)}
                disabled={
                  !ready ||
                  simulation.state !== "IDLE" ||
                  (explosionCommand.progress >= 0.999 && !explosionTransition)
                }
              >
                <Box size={13} aria-hidden="true" />
                {copy.explode}
              </button>
              <button
                type="button"
                onClick={() => reassemble(true)}
                disabled={
                  !ready ||
                  simulation.state !== "IDLE" ||
                  (explosionCommand.progress <= 0.001 && !explosionTransition)
                }
              >
                <RotateCcw size={13} aria-hidden="true" />
                {copy.reassemble}
              </button>
              <button
                type="button"
                onClick={() => reassemble(false)}
                disabled={
                  !ready ||
                  simulation.state !== "IDLE" ||
                  (explosionProgress <= 0.001 &&
                    !explosionTransition &&
                    explosionCommand.progress <= 0.001)
                }
              >
                {copy.resetAssembly}
              </button>
            </div>
          </div>
          <label className="rfid-lab-explode-slider">
            <span>{copy.separationLevel}</span>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={Math.round(explosionProgress * 100)}
              onChange={(event) => {
                const progress = Number(event.currentTarget.value) / 100;
                if (progress < 0.999 && selectedAnnotation)
                  clearComponentFocus();
                requestExplosionProgress(progress, false);
              }}
              disabled={!ready || simulation.state !== "IDLE"}
              aria-valuetext={`${copy.explosionStages[explosionStage]} · ${Math.round(explosionProgress * 100)}%`}
            />
            <output>{Math.round(explosionProgress * 100)}%</output>
          </label>
          {explosionLocked && (
            <p className="rfid-lab-explode-note" role="status">
              {copy.scanLocked}
            </p>
          )}
        </div>
      </section>

      <div className="rfid-lab-workbench">
        <motion.section
          className="rfid-lab-simulation-panel"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            reduceMotion ? { duration: 0 } : { duration: 0.42, delay: 0.06 }
          }
          aria-labelledby="rfid-simulation-title"
        >
          <div className="rfid-lab-panel-heading">
            <div>
              <p className="rfid-lab-eyebrow">{copy.cards}</p>
              <h2 id="rfid-simulation-title">{copy.scanHint}</h2>
            </div>
            <span
              className={`rfid-lab-panel-state is-${simulation.state.toLowerCase()}`}
            >
              <i aria-hidden="true" />
              {status}
            </span>
          </div>

          <div
            className="rfid-lab-card-choices"
            role="group"
            aria-label={copy.cards}
          >
            <button
              type="button"
              className={`rfid-lab-card-choice is-authorized${selectedCard === "authorized" ? " is-active" : ""}`}
              onClick={() => setSelectedCard("authorized")}
              aria-pressed={selectedCard === "authorized"}
            >
              <span className="rfid-lab-card-swatch" aria-hidden="true">
                <span />
              </span>
              <span className="rfid-lab-card-choice-copy">
                <strong>{copy.authorized}</strong>
                <small>
                  {selectedCard === "authorized" ? copy.selected : "RFIDCard"}
                </small>
              </span>
            </button>
            <button
              type="button"
              className={`rfid-lab-card-choice is-unauthorized${selectedCard === "unauthorized" ? " is-active" : ""}`}
              onClick={() => setSelectedCard("unauthorized")}
              aria-pressed={selectedCard === "unauthorized"}
            >
              <span className="rfid-lab-card-swatch" aria-hidden="true">
                <span />
              </span>
              <span className="rfid-lab-card-choice-copy">
                <strong>{copy.unauthorized}</strong>
                <small>
                  {selectedCard === "unauthorized" ? copy.selected : "BlueFob"}
                </small>
              </span>
            </button>
          </div>

          <div className="rfid-lab-action-row">
            <button
              type="button"
              className="rfid-lab-scan-button is-authorized"
              onClick={() => scan("authorized")}
              disabled={!simulation.canInteract || explosionLocked}
            >
              <ScanLine size={15} aria-hidden="true" />
              {simulation.state === "SCANNING" && selectedCard === "authorized"
                ? copy.scanBusy
                : copy.scanWhite}
            </button>
            <button
              type="button"
              className="rfid-lab-scan-button is-unauthorized"
              onClick={() => scan("unauthorized")}
              disabled={!simulation.canInteract || explosionLocked}
            >
              <ScanLine size={15} aria-hidden="true" />
              {simulation.state === "SCANNING" &&
              selectedCard === "unauthorized"
                ? copy.scanBusy
                : copy.scanBlue}
            </button>
            <button
              type="button"
              className="rfid-lab-secondary-button"
              onClick={resetPlayground}
            >
              <RotateCcw size={14} aria-hidden="true" />
              {copy.resetDemo}
            </button>
            <button
              type="button"
              className={`rfid-lab-secondary-button${showComponents ? " is-active" : ""}`}
              onClick={() => setShowComponents((shown) => !shown)}
              aria-pressed={showComponents}
            >
              {showComponents ? copy.hideComponents : copy.showComponents}
            </button>
          </div>

          <p className="rfid-lab-footnote">{copy.localOnly}</p>
          <p className="rfid-lab-approximate">{copy.approximate}</p>
        </motion.section>

        <motion.section
          className="rfid-lab-feedback-panel"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            reduceMotion ? { duration: 0 } : { duration: 0.42, delay: 0.12 }
          }
          aria-labelledby="rfid-feedback-title"
        >
          <div className="rfid-lab-panel-heading">
            <div>
              <p className="rfid-lab-eyebrow">{copy.systemState}</p>
              <h2 id="rfid-feedback-title">{copy.stateSummary}</h2>
            </div>
            <div
              className={`rfid-lab-leds is-${simulation.activeLed}`}
              aria-label={ledLabel}
            >
              <i className="is-green" />
              <i className="is-red" />
            </div>
          </div>
          <div className={`rfid-lab-lcd-panel is-${simulation.activeLed}`}>
            <span>{copy.lcd}</span>
            <div
              className="rfid-lab-lcd-screen"
              role="status"
              aria-live="polite"
            >
              <strong>{simulation.lcdLines[0]}</strong>
              <strong>{simulation.lcdLines[1]}</strong>
            </div>
          </div>
          <div className="rfid-lab-feedback-status">
            <span
              className={`rfid-lab-status-dot is-${simulation.activeLed}`}
              aria-hidden="true"
            />
            <span>{status}</span>
          </div>
        </motion.section>

        {mode === "lab" && (
          <section
            className="rfid-lab-performance"
            aria-label={copy.performance}
          >
            <div className="rfid-lab-performance-heading">
              <span>{copy.performance}</span>
              <i aria-hidden="true" />
            </div>
            <div className="rfid-lab-metrics">
              <Metric
                label={copy.fps}
                value={metrics ? `${metrics.fps}` : "—"}
                unit="fps"
              />
              <Metric
                label={copy.frameTime}
                value={metrics ? metrics.frameTime.toFixed(1) : "—"}
                unit="ms"
              />
              <Metric
                label={copy.drawCalls}
                value={metrics ? `${metrics.drawCalls}` : "—"}
              />
              <Metric
                label={copy.triangles}
                value={
                  metrics
                    ? new Intl.NumberFormat(lo ? "lo" : "en", {
                        notation: "compact",
                        maximumFractionDigits: 1,
                      }).format(metrics.triangles)
                    : "—"
                }
              />
            </div>
          </section>
        )}
      </div>

      {showComponents && (
        <p className="rfid-lab-annotation-hint">
          {copy.componentHint} <span>{copy.annotationsApprox}</span>
        </p>
      )}
    </motion.div>
  );
}

function Metric({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit?: string;
}) {
  return (
    <div className="rfid-lab-metric">
      <span>{label}</span>
      <strong>
        {value}
        {unit && <small>{unit}</small>}
      </strong>
    </div>
  );
}
