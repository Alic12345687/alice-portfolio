"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import type { PortfolioProject } from "../data/projects";
import { projectUiCopy } from "../data/projects";

interface ProjectDetailsModalProps {
  project: PortfolioProject;
  language: "en" | "lo";
  trigger: HTMLElement | null;
  onClose: () => void;
}

export default function ProjectDetailsModal({ project, language, trigger, onClose }: ProjectDetailsModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();
  const copy = project.copy[language];
  const ui = projectUiCopy[language];

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = previousOverflow;
      const focusTarget = trigger?.isConnected ? trigger : previousFocus;
      focusTarget?.focus({ preventScroll: true });
    };
  }, [trigger]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== "Tab") return;

    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable?.length) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <motion.div
      className="v3-project-modal-backdrop"
      role="presentation"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.22, ease: "easeOut" }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        className="v3-project-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="v3-project-modal-title"
        aria-describedby="v3-project-modal-description"
        onKeyDown={handleKeyDown}
        initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.99 }}
        transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.2, 0.75, 0.25, 1] }}
      >
        <button ref={closeRef} type="button" className="v3-project-modal-close" onClick={onClose} aria-label={ui.close}>
          <X size={20} aria-hidden="true" />
        </button>

        <div className={`v3-project-modal-cover${project.cover.kind === "photo" ? " has-project-photo" : ""}`}>
          {project.cover.kind === "photo" ? (
            <Image
              src={project.cover.src}
              alt={project.cover.alt}
              fill
              sizes="(max-width: 760px) 94vw, 880px"
              className="v3-project-photo"
              style={{ objectPosition: project.cover.position ?? "center" }}
              loading="eager"
            />
          ) : (
            <div className={`v3-project-illustration v3-illustration-${project.cover.variant}`} aria-hidden="true">
              <span className="v3-project-illustration-label">{ui.illustrative}</span>
              <span className="v3-modal-illustration-title">{copy.title}</span>
            </div>
          )}
        </div>

        <div className="v3-project-modal-copy">
          <div className="v3-project-modal-meta">
            <span className="v3-eyebrow">{copy.category}</span>
            {copy.status && <span className="v3-project-status">{copy.status}</span>}
          </div>
          <h2 id="v3-project-modal-title">{copy.title}</h2>
          <p className="v3-project-modal-lead" id="v3-project-modal-description">{copy.shortDescription}</p>
          <p className="v3-project-modal-details">{copy.details}</p>
          <div className="v3-project-modal-tech">
            <h3>{ui.technologies}</h3>
            <ul className="v3-project-tags">
              {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
