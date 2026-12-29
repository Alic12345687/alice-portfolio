"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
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

function RfidModalLoading() {
  const { language } = useLanguage();
  return (
    <div className="rfid-portal-loading" role="status" aria-live="polite">
      <span className="rfid-portal-loading-mark" aria-hidden="true" />
      <span>{language === "lo" ? "ກຳລັງເປີດປະສົບການ RFID…" : "Opening the RFID experience…"}</span>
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
  const isLao = language === "lo";
  const ui = projectUiCopy[language];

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
                onRfidOpenChange?.(true);
                setActiveModal({ kind: "rfid", trigger });
              }}
            />
          ))}
        </div>
      </div>
      <StoryCat src="/portfolio/cat-blep.webp" className="v3-cat-blep" delay={0.08} />

      <AnimatePresence>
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
          <RfidExperienceModal
            key="rfid-experience"
            trigger={activeModal.trigger}
            onClose={() => {
              onRfidOpenChange?.(false);
              setActiveModal(null);
            }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
