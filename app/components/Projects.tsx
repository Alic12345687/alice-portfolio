"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useMotionPreferences } from "../context/MotionContext";
import { portfolioProjects, projectUiCopy, type PortfolioProject } from "../data/projects";
import ProjectCard from "./ProjectCard";
import ProjectDetailsModal from "./ProjectDetailsModal";
import StoryCat from "./StoryCat";
import { useReveal } from "./useReveal";

export default function Projects() {
  const { language } = useLanguage();
  const { shouldAnimate } = useMotionPreferences();
  const prefersReducedMotion = useReducedMotion();
  const animate = shouldAnimate && !prefersReducedMotion;
  const headingReveal = useReveal(0, 16);
  const [selected, setSelected] = useState<{ project: PortfolioProject; trigger: HTMLElement } | null>(null);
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
              onOpen={(selectedProject, trigger) => setSelected({ project: selectedProject, trigger })}
            />
          ))}
        </div>
      </div>
      <StoryCat src="/portfolio/cat-blep.webp" className="v3-cat-blep" delay={0.08} />

      <AnimatePresence>
        {selected && (
          <ProjectDetailsModal
            key={selected.project.id}
            project={selected.project}
            language={language}
            trigger={selected.trigger}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
