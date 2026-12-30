"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, MapPin, RotateCcw } from "lucide-react";
import { createPortal } from "react-dom";
import { Component, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useLanguage } from "../../context/LanguageContext";

function RfidExperienceLoading() {
  const { language } = useLanguage();
  return (
    <div className="rfid-experience-content-loading" role="status" aria-live="polite">
      <span className="rfid-portal-loading-mark" aria-hidden="true" />
      <span>{language === "lo" ? "ກຳລັງໂຫຼດປະສົບການ RFID…" : "Loading the RFID experience…"}</span>
    </div>
  );
}

const RfidExperience = dynamic(() => import("./RfidExperience"), {
  ssr: false,
  loading: () => <RfidExperienceLoading />,
});

interface RfidExperienceModalProps {
  trigger: HTMLElement;
  onClose: () => void;
}

class ExperienceErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function RfidExperienceModal({ trigger, onClose }: RfidExperienceModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const { language } = useLanguage();
  const reducedMotion = useReducedMotion();
  const isLao = language === "lo";
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [showLabels, setShowLabels] = useState(true);
  const [resetCommand, setResetCommand] = useState(0);
  const [experienceMounted, setExperienceMounted] = useState(true);
  const copy = isLao
    ? { back: "ກັບໄປ", backLabel: "ກັບໄປສ່ວນຜົນງານ", labels: "ປ້າຍຊື່", showLabels: "ສະແດງປ້າຍຊື່", hideLabels: "ເຊື່ອງປ້າຍຊື່", reset: "ຕັ້ງກ້ອງຄືນ" }
    : { back: "Back", backLabel: "Back to Projects", labels: "Labels", showLabels: "Show component labels", hideLabels: "Hide component labels", reset: "Reset camera" };

  function closeExperience() {
    if (!experienceMounted) return;
    setExperienceMounted(false);
    onClose();
  }

  useEffect(() => {
    dialogRef.current?.focus({ preventScroll: true });

    return () => {
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [trigger]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeExperience();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable?.length) {
      event.preventDefault();
      dialogRef.current?.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const dialogFocused = document.activeElement === dialogRef.current;
    if (event.shiftKey && (document.activeElement === first || dialogFocused || !dialogRef.current?.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || dialogFocused || !dialogRef.current?.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <motion.div
      className="rfid-experience-backdrop"
      role="presentation"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.36, ease: "easeOut" }}
      onClick={(event) => { if (event.target === event.currentTarget) closeExperience(); }}
    >
      <motion.div
        ref={dialogRef}
        className="rfid-experience-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={isLao ? "ປະສົບການ RFID" : "RFID Smart Door Lock experience"}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        initial={reducedMotion ? false : { opacity: 0, y: 14, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.995 }}
        transition={{ duration: reducedMotion ? 0 : 0.38, ease: [0.2, 0.75, 0.25, 1] }}
      >
        <header className="rfid-experience-nav">
          <button className="rfid-experience-back" type="button" onClick={closeExperience} aria-label={copy.backLabel}>
            <ArrowLeft size={19} aria-hidden="true" />
            <span>{copy.back}</span>
          </button>
          <div className="rfid-experience-nav-actions">
            <button
              className={`rfid-experience-nav-button rfid-experience-label-toggle${showLabels ? " is-active" : ""}`}
              type="button"
              aria-pressed={showLabels}
              aria-label={showLabels ? copy.hideLabels : copy.showLabels}
              onClick={() => setShowLabels((visible) => !visible)}
            >
              <MapPin size={17} aria-hidden="true" />
              <span>{copy.labels}</span>
            </button>
            <button className="rfid-experience-nav-button rfid-experience-reset" type="button" onClick={() => setResetCommand((command) => command + 1)} aria-label={copy.reset} title={copy.reset}>
              <RotateCcw size={18} aria-hidden="true" />
            </button>
          </div>
        </header>
        <div className="rfid-experience-modal-content">
          <ExperienceErrorBoundary
            key={loadAttempt}
            fallback={(
              <div className="rfid-experience-load-error" role="alert">
                <p>{isLao ? "ໂຫຼດປະສົບການ RFID ບໍ່ສຳເລັດ." : "The RFID experience could not load."}</p>
                <div className="rfid-experience-load-error-actions">
                  <button type="button" onClick={() => setLoadAttempt((attempt) => attempt + 1)}>{isLao ? "ລອງໂຫຼດອີກຄັ້ງ" : "Retry"}</button>
                </div>
              </div>
            )}
          >
            {experienceMounted && <RfidExperience mode="portfolio" showLabels={showLabels} resetCommand={resetCommand} />}
          </ExperienceErrorBoundary>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
