"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { useRfidSimulation } from "./useRfidSimulation";
import { RFID_COMPONENTS, type RfidAnnotationId, type RfidCard } from "./rfidComponents";
import { RFID_PORTFOLIO_ANNOTATION_NAMES, RFID_PORTFOLIO_ANNOTATIONS } from "./rfidPortfolioAnnotations";

const RfidScene = dynamic(() => import("./RfidScene"), {
  ssr: false,
  loading: () => <RfidPortfolioSceneLoading />,
});

function RfidPortfolioSceneLoading() {
  const { language } = useLanguage();
  return (
    <div className="rfid-portfolio-scene-loading" role="status" aria-live="polite">
      {language === "lo" ? "ກຳລັງໂຫຼດແບບຈຳລອງ…" : "Loading the model…"}
    </div>
  );
}

const NOOP = () => undefined;

type Props = { showLabels: boolean; resetCommand: number };

const COPY = {
  en: {
    viewer: "Interactive RFID Smart Door Lock model",
    credentials: "Try a simulated RFID credential",
    authorized: "Authorized card",
    denied: "Blue key fob",
    hint: "Drag a card to the reader or tap to scan.",
    loading: "Loading the model…",
    scanning: "Scanning…",
    granted: "Access Granted",
    rejected: "Access Denied",
    unavailable: "3D is unavailable. Use either credential below to scan.",
  },
  lo: {
    viewer: "ແບບຈຳລອງປະຕູ RFID ແບບໂຕ້ຕອບ",
    credentials: "ລອງບັດ RFID ຈຳລອງ",
    authorized: "ບັດທີ່ອະນຸຍາດ",
    denied: "ພວງກະແຈສີຟ້າ",
    hint: "ລາກບັດໄປຫາເຄື່ອງອ່ານ ຫຼື ແຕະເພື່ອສະແກນ",
    loading: "ກຳລັງໂຫຼດແບບຈຳລອງ…",
    scanning: "ກຳລັງສະແກນ…",
    granted: "ອະນຸຍາດໃຫ້ເຂົ້າ",
    rejected: "ບໍ່ອະນຸຍາດໃຫ້ເຂົ້າ",
    unavailable: "ບໍ່ສາມາດໃຊ້ 3D ໄດ້. ເລືອກບັດດ້ານລຸ່ມເພື່ອສະແກນ.",
  },
} as const;

export default function RfidPortfolioExperience({ showLabels, resetCommand }: Props) {
  const { language } = useLanguage();
  const lo = language === "lo";
  const copy = COPY[lo ? "lo" : "en"];
  const reducedMotion = useReducedMotion() ?? false;
  const simulation = useRfidSimulation(lo ? "lo" : "en");
  const canInteract = simulation.canInteract;
  const setSimulationDragging = simulation.setDragging;
  const startScan = simulation.startScan;
  const [ready, setReady] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(false);
  const [selectedCard, setSelectedCard] = useState<RfidCard>("authorized");
  const [cameraCommand, setCameraCommand] = useState({ id: 0, preset: "reset" as const });
  const [scanCommand, setScanCommand] = useState<{ id: number; card: RfidCard }>({ id: 0, card: "authorized" });
  const [readerNear, setReaderNear] = useState(false);
  const [highlightedAnnotation, setHighlightedAnnotation] = useState<RfidAnnotationId | null>(null);
  const labelRefs = useRef<Partial<Record<RfidAnnotationId, HTMLElement | null>>>({});
  const lineRefs = useRef<Partial<Record<RfidAnnotationId, SVGLineElement | null>>>({});
  const pathRefs = useRef<Partial<Record<RfidAnnotationId, SVGPathElement | null>>>({});
  const anchorRefs = useRef<Partial<Record<RfidAnnotationId, SVGCircleElement | null>>>({});
  const annotations = useMemo(() => ({ labels: labelRefs, lines: lineRefs, paths: pathRefs, anchors: anchorRefs }), []);
  const lastPointerTypeRef = useRef("mouse");
  const componentFocus = useMemo(() => ({ id: 0, componentId: null }), []);
  const explosionCommand = useMemo(() => ({ id: 0, progress: 0, animate: false }), []);
  const lastResetCommand = useRef(resetCommand);

  const onReady = useCallback(() => setReady(true), []);
  const onCardSelect = useCallback((card: RfidCard) => {
    setSelectedCard(card);
    setHintDismissed(true);
  }, []);
  const onCardDrag = useCallback((dragging: boolean) => {
    if (dragging) setHintDismissed(true);
    setSimulationDragging(dragging);
  }, [setSimulationDragging]);
  const requestScan = useCallback((card: RfidCard) => {
    if (!canInteract) return;
    setSelectedCard(card);
    setHintDismissed(true);
    setScanCommand((current) => ({ id: current.id + 1, card }));
  }, [canInteract]);
  const resetCamera = useCallback(() => {
    setCameraCommand((current) => ({ id: current.id + 1, preset: "reset" }));
  }, []);

  useEffect(() => {
    if (resetCommand === lastResetCommand.current) return;
    lastResetCommand.current = resetCommand;
    resetCamera();
  }, [resetCommand, resetCamera]);

  const toggleAnnotation = useCallback((id: RfidAnnotationId) => {
    setHighlightedAnnotation((current) => current === id ? null : id);
  }, []);
  const activeHighlightedAnnotation = showLabels ? highlightedAnnotation : null;

  const toast = simulation.state === "SCANNING"
    ? { text: copy.scanning, tone: "scanning" }
    : simulation.state === "ACCESS_GRANTED" || simulation.state === "DOOR_OPEN"
      ? { text: copy.granted, tone: "granted" }
      : simulation.state === "ACCESS_DENIED"
        ? { text: copy.rejected, tone: "rejected" }
        : null;

  return (
    <div className="rfid-portfolio-experience">
      <section className={`rfid-portfolio-viewer${readerNear ? " is-reader-near" : ""}`} aria-label={copy.viewer}>
        <div className="rfid-portfolio-atmosphere" aria-hidden="true" />
        <div className="rfid-portfolio-contact-shadow" aria-hidden="true" />
        {!ready && <div className="rfid-portfolio-scene-loading" role="status">{copy.loading}</div>}
        <RfidScene
          mode="portfolio"
          cameraCommand={cameraCommand}
          componentFocus={componentFocus}
          doorOpen={simulation.doorOpen}
          lcdLines={simulation.lcdLines}
          activeLed={simulation.activeLed}
          showComponents={showLabels}
          highlightedAnnotation={activeHighlightedAnnotation}
          annotations={annotations}
          resetKey={simulation.resetKey}
          reducedMotion={reducedMotion}
          canInteract={canInteract}
          explosionCommand={explosionCommand}
          webglFallbackText={copy.unavailable}
          onWebglFallback={onReady}
          onExplosionProgress={NOOP}
          onExplosionComplete={NOOP}
          scanCommand={scanCommand}
          onCardScan={startScan}
          onCardSelect={onCardSelect}
          onCardDrag={onCardDrag}
          onComponentSelect={NOOP}
          onComponentHover={NOOP}
          onReaderApproach={setReaderNear}
          onCanvasMissed={() => setHighlightedAnnotation(null)}
          onDoorSettled={simulation.onDoorSettled}
          onReady={onReady}
        />

        {showLabels && (
          <>
            <svg className="rfid-portfolio-annotation-lines" aria-hidden="true">
              {RFID_PORTFOLIO_ANNOTATIONS.map((annotation) => (
                <g key={annotation.id}>
                  <path
                    pathLength={1}
                    ref={(node) => { pathRefs.current[annotation.id] = node; }}
                    onAnimationEnd={(event) => {
                      if (event.animationName === "rfid-portfolio-line-draw") event.currentTarget.dataset.entering = "false";
                    }}
                  />
                  <circle
                    ref={(node) => { anchorRefs.current[annotation.id] = node; }}
                    r="3.1"
                    onAnimationEnd={(event) => {
                      if (event.animationName === "rfid-portfolio-anchor-pulse") event.currentTarget.dataset.entering = "false";
                    }}
                  />
                </g>
              ))}
            </svg>
            <div
              className="rfid-portfolio-annotation-labels"
              data-has-highlight={activeHighlightedAnnotation ? "true" : "false"}
              role="group"
              aria-label={lo ? "ປ້າຍຊື່ສ່ວນປະກອບ" : "Model component labels"}
            >
              {RFID_PORTFOLIO_ANNOTATIONS.map((annotation) => {
                const component = RFID_COMPONENTS.find((item) => item.id === annotation.id);
                const customName = RFID_PORTFOLIO_ANNOTATION_NAMES[annotation.id as keyof typeof RFID_PORTFOLIO_ANNOTATION_NAMES];
                const name = customName
                  ? customName[lo ? "lo" : "en"]
                  : component
                    ? (lo ? component.lo.title : component.en.title)
                    : annotation.id;
                return (
                  <button
                    key={annotation.id}
                    type="button"
                    className="rfid-portfolio-annotation-label"
                    ref={(node) => { labelRefs.current[annotation.id] = node; }}
                    aria-label={name}
                    aria-pressed={activeHighlightedAnnotation === annotation.id}
                    data-highlighted={activeHighlightedAnnotation === annotation.id ? "true" : "false"}
                    onPointerDown={(event) => { lastPointerTypeRef.current = event.pointerType; }}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") setHighlightedAnnotation(annotation.id);
                    }}
                    onPointerLeave={(event) => {
                      if (event.pointerType === "mouse" && !event.currentTarget.matches(":focus-visible")) {
                        setHighlightedAnnotation(null);
                      }
                    }}
                    onFocus={() => setHighlightedAnnotation(annotation.id)}
                    onBlur={(event) => {
                      if (!event.currentTarget.matches(":hover")) setHighlightedAnnotation(null);
                    }}
                    onClick={(event) => {
                      if (event.detail === 0 || lastPointerTypeRef.current !== "mouse") toggleAnnotation(annotation.id);
                    }}
                    onAnimationEnd={(event) => {
                      if (event.animationName === "rfid-portfolio-label-enter") event.currentTarget.dataset.entering = "false";
                    }}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </>
        )}

        <AnimatePresence initial={false}>
          {toast && (
            <motion.p
              className={`rfid-portfolio-toast is-${toast.tone}`}
              role="status"
              aria-live="polite"
              initial={reducedMotion ? false : { opacity: 0, y: -7, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -5, scale: 0.98 }}
              transition={{ duration: reducedMotion ? 0 : 0.18, ease: "easeOut" }}
            >
              <i aria-hidden="true" />{toast.text}
            </motion.p>
          )}
        </AnimatePresence>
      </section>

      <footer className="rfid-portfolio-footer">
        <AnimatePresence initial={false}>
          {!hintDismissed && (
            <motion.p
              className="rfid-portfolio-hint"
              initial={reducedMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
              transition={{ duration: reducedMotion ? 0 : 0.18 }}
            >{copy.hint}</motion.p>
          )}
        </AnimatePresence>
        <div className="rfid-portfolio-credentials" role="group" aria-label={copy.credentials}>
          <button
            className={`rfid-portfolio-credential is-authorized${selectedCard === "authorized" ? " is-selected" : ""}`}
            type="button"
            onClick={() => requestScan("authorized")}
            disabled={!canInteract}
            aria-label={copy.authorized}
          >
            <span className="rfid-portfolio-credential-art is-card" aria-hidden="true"><i /></span>
            <span>{copy.authorized}</span>
          </button>
          <button
            className={`rfid-portfolio-credential is-denied${selectedCard === "unauthorized" ? " is-selected" : ""}`}
            type="button"
            onClick={() => requestScan("unauthorized")}
            disabled={!canInteract}
            aria-label={copy.denied}
          >
            <span className="rfid-portfolio-credential-art is-fob" aria-hidden="true"><i /></span>
            <span>{copy.denied}</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
