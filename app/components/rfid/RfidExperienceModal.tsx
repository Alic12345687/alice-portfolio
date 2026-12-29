"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { createPortal } from "react-dom";
import { Component, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useLanguage } from "../../context/LanguageContext";
import RfidLoadingScreen from "./RfidLoadingScreen";

const RfidExperience = dynamic(() => import("./RfidExperience"), {
  ssr: false,
  loading: () => <RfidLoadingScreen />,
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
  const closeRef = useRef<HTMLButtonElement>(null);
  const { language, toggleLanguage } = useLanguage();
  const reducedMotion = useReducedMotion();
  const isLao = language === "lo";
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    const scrollY = window.scrollY;
    const previous = {
      overflow: document.body.style.overflow,
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
      paddingRight: document.body.style.paddingRight,
    };
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;
    closeRef.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = previous.overflow;
      document.body.style.position = previous.position;
      document.body.style.top = previous.top;
      document.body.style.width = previous.width;
      document.body.style.paddingRight = previous.paddingRight;
      window.scrollTo({ top: scrollY, left: 0, behavior: "instant" });
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [trigger]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable?.length) {
      event.preventDefault();
      closeRef.current?.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !dialogRef.current?.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current?.contains(document.activeElement))) {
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
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <motion.div
        ref={dialogRef}
        className="rfid-experience-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rfid-experience-title"
        aria-describedby="rfid-experience-description"
        onKeyDown={handleKeyDown}
        initial={reducedMotion ? false : { opacity: 0, y: 14, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.995 }}
        transition={{ duration: reducedMotion ? 0 : 0.38, ease: [0.2, 0.75, 0.25, 1] }}
      >
        <header className="rfid-experience-modal-header">
          <div className="rfid-experience-modal-heading">
            <span className="rfid-experience-modal-mark" aria-hidden="true">ALIC / RFID</span>
            <h2 id="rfid-experience-title">{isLao ? "ລະບົບລັອກປະຕູ RFID" : "RFID Smart Door Lock"}</h2>
            <p id="rfid-experience-description">{isLao ? "ແບບຈຳລອງໂຄງການແບບໂຕ້ຕອບ" : "Interactive project simulation"}</p>
          </div>
          <div className="rfid-experience-modal-actions">
            <button className="rfid-lab-language" type="button" onClick={toggleLanguage} aria-label={isLao ? "Switch to English" : "ປ່ຽນເປັນພາສາລາວ"}>{isLao ? "ລາວ" : "EN"}</button>
            <button ref={closeRef} type="button" className="rfid-experience-modal-close" onClick={onClose} aria-label={isLao ? "ປິດປະສົບການ RFID" : "Close RFID experience"}>
              <X size={19} aria-hidden="true" />
            </button>
          </div>
        </header>
        <div className="rfid-experience-modal-content">
          <ExperienceErrorBoundary
            key={loadAttempt}
            fallback={(
              <div className="rfid-experience-load-error" role="alert">
                <p>{isLao ? "ໂຫຼດປະສົບການ RFID ບໍ່ສຳເລັດ." : "The RFID experience could not load."}</p>
                <button type="button" onClick={() => setLoadAttempt((attempt) => attempt + 1)}>{isLao ? "ລອງໂຫຼດອີກຄັ້ງ" : "Retry loading"}</button>
              </div>
            )}
          >
            <RfidExperience mode="portfolio" onClose={onClose} />
          </ExperienceErrorBoundary>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
