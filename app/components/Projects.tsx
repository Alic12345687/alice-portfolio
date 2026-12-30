"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useMotionPreferences } from "../context/MotionContext";
import { portfolioProjects, projectUiCopy, type PortfolioProject } from "../data/projects";
import dynamic from "next/dynamic";
import ProjectCard from "./ProjectCard";
import ProjectDetailsModal from "./ProjectDetailsModal";
import StoryCat from "./StoryCat";
import { useReveal } from "./useReveal";

const RfidExperienceModal = dynamic(() => import("./rfid/RfidExperienceModal"), {
  ssr: false,
  loading: () => <RfidModalLoading />,
});

const RfidLoadingBackContext = createContext<(() => void) | null>(null);

function RfidModalLoading() {
  const { language } = useLanguage();
  const onBack = useContext(RfidLoadingBackContext);
  const backRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div
      className="rfid-portal-loading rfid-portal-loading--modal"
      role="dialog"
      aria-modal="true"
      aria-label={language === "lo" ? "ກຳລັງເປີດປະສົບການ RFID" : "Opening the RFID experience"}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        onBack?.();
      }}
    >
      <button ref={backRef} className="rfid-experience-back" type="button" onClick={onBack ?? undefined} aria-label={language === "lo" ? "ກັບໄປສ່ວນຜົນງານ" : "Back to Projects"}>
        <ArrowLeft size={19} aria-hidden="true" />
        <span>{language === "lo" ? "ກັບໄປ" : "Back"}</span>
      </button>
      <div className="rfid-portal-loading-message" role="status" aria-live="polite">
        <span className="rfid-portal-loading-mark" aria-hidden="true" />
        <span>{language === "lo" ? "ກຳລັງເປີດປະສົບການ RFID…" : "Opening the RFID experience…"}</span>
      </div>
    </div>
  );
}

type ActiveProjectModal =
  | { kind: "details"; project: PortfolioProject; trigger: HTMLElement }
  | { kind: "rfid"; trigger: HTMLElement };

export default function Projects({ onRfidOpenChange }: { onRfidOpenChange?: (open: boolean) => void }) {
  const { language } = useLanguage();
  const { shouldAnimate } = useMotionPreferences();
  const prefersReducedMotion = useReducedMotion();
  const animate = shouldAnimate && !prefersReducedMotion;
  const headingReveal = useReveal(0, 16);
  const [activeModal, setActiveModal] = useState<ActiveProjectModal | null>(null);
  const [rfidScrollLocked, setRfidScrollLocked] = useState(false);
  const rfidScrollYRef = useRef(0);
  const isLao = language === "lo";
  const ui = projectUiCopy[language];
  useEffect(() => {
    if (!rfidScrollLocked) return;
    const scrollY = rfidScrollYRef.current;
    const previous = {
      overflow: document.body.style.overflow,
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
      paddingRight: document.body.style.paddingRight,
      scrollBehavior: document.documentElement.style.scrollBehavior,
    };
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;
    return () => {
      document.body.style.overflow = previous.overflow;
      document.body.style.position = previous.position;
      document.body.style.top = previous.top;
      document.body.style.width = previous.width;
      document.body.style.paddingRight = previous.paddingRight;
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, scrollY);
      document.documentElement.style.scrollBehavior = previous.scrollBehavior;
    };
  }, [rfidScrollLocked]);
  const closeRfidWhileLoading = useCallback(() => {
    if (activeModal?.kind !== "rfid") return;
    const trigger = activeModal.trigger;
    onRfidOpenChange?.(false);
    setActiveModal(null);
    requestAnimationFrame(() => {
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    });
  }, [activeModal, onRfidOpenChange]);

  return (
    <section id="work" className="v3-section v3-projects" aria-labelledby="v3-projects-title">
      <div className="v3-section-shell">
        <motion.div className="v3-section-heading" {...headingReveal}>
          <p className="v3-eyebrow">{ui.eyebrow}</p>
          <h2 id="v3-projects-title">
            {isLao
              ? <>{ui.titleLead}<br /><em>{ui.titleEmphasis}</em></>
              : <>{ui.titleLead} <em>{ui.titleEmphasis}</em></>}
          </h2>
          <p>{ui.description}</p>
        </motion.div>

        <div className="v3-project-grid">
          {portfolioProjects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              language={language}
              animate={animate}
              onOpen={(selectedProject, trigger) => setActiveModal({ kind: "details", project: selectedProject, trigger })}
              onExploreRfid={(trigger) => {
                rfidScrollYRef.current = window.scrollY;
                setRfidScrollLocked(true);
                onRfidOpenChange?.(true);
                setActiveModal({ kind: "rfid", trigger });
              }}
            />
          ))}
        </div>
      </div>
      <StoryCat src="/portfolio/cat-blep.webp" className="v3-cat-blep" delay={0.08} />

      <AnimatePresence onExitComplete={() => { if (!activeModal) setRfidScrollLocked(false); }}>
        {activeModal?.kind === "details" && (
          <ProjectDetailsModal
            key={activeModal.project.id}
            project={activeModal.project}
            language={language}
            trigger={activeModal.trigger}
            onClose={() => {
              onRfidOpenChange?.(false);
              setActiveModal(null);
            }}
          />
        )}
        {activeModal?.kind === "rfid" && (
          <RfidLoadingBackContext.Provider value={closeRfidWhileLoading}>
            <RfidExperienceModal
              key="rfid-experience"
              trigger={activeModal.trigger}
              onClose={() => {
                onRfidOpenChange?.(false);
                setActiveModal(null);
              }}
            />
          </RfidLoadingBackContext.Provider>
        )}
      </AnimatePresence>
    </section>
  );
}
