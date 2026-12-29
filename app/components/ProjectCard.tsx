"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, Box } from "lucide-react";
import type { KeyboardEvent } from "react";
import type { PortfolioProject } from "../data/projects";
import { projectUiCopy } from "../data/projects";

interface ProjectCardProps {
  project: PortfolioProject;
  index: number;
  language: "en" | "lo";
  animate: boolean;
  onOpen: (project: PortfolioProject, trigger: HTMLElement) => void;
  onExploreRfid: (trigger: HTMLElement) => void;
}

function ProjectIllustration({ variant, label }: { variant: "attendance" | "gestures" | "restaurant"; label: string }) {
  return (
    <div className={`v3-project-illustration v3-illustration-${variant}`} aria-label={label}>
      {variant === "attendance" && (
        <div className="v3-illustration-console" aria-hidden="true">
          <span className="v3-illustration-console-top"><i /> CAMERA STATION</span>
          <span className="v3-illustration-face"><i /><i /><b /></span>
          <span className="v3-illustration-console-foot"><i /> CHECK-IN SYSTEM</span>
        </div>
      )}
      {variant === "gestures" && (
        <div className="v3-illustration-gesture-ui" aria-hidden="true">
          <span className="v3-illustration-gesture-mark">◎</span>
          <span className="v3-illustration-gesture-label">GESTURE INPUT</span>
          <span className="v3-illustration-gesture-pills"><i /> OPEN PALM <i /> POINT</span>
        </div>
      )}
      {variant === "restaurant" && (
        <div className="v3-illustration-restaurant-ui" aria-hidden="true">
          <span className="v3-illustration-menu-mark">TABLE<br />/ 04</span>
          <span className="v3-illustration-plate"><i /></span>
          <span className="v3-illustration-menu-line" />
        </div>
      )}
      <span className="v3-project-illustration-label">{label}</span>
    </div>
  );
}

export default function ProjectCard({ project, index, language, animate, onOpen, onExploreRfid }: ProjectCardProps) {
  const copy = project.copy[language];
  const ui = projectUiCopy[language];
  const isRfidProject = project.id === "rfid-door-lock";

  function open(trigger: HTMLElement) {
    onOpen(project, trigger);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      open(event.currentTarget);
    }
  }

  return (
    <motion.article
      className={`v3-project-card${isRfidProject ? " v3-project-card-rfid" : ""}`}
      role={isRfidProject ? undefined : "button"}
      tabIndex={isRfidProject ? undefined : 0}
      aria-haspopup={isRfidProject ? undefined : "dialog"}
      aria-label={isRfidProject ? undefined : `${ui.viewProject}: ${copy.title}`}
      onClick={isRfidProject ? undefined : (event) => open(event.currentTarget)}
      onKeyDown={isRfidProject ? undefined : handleKeyDown}
      initial={animate ? { opacity: 0, y: 18 } : false}
      whileInView={animate ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.46, delay: Math.min(index * 0.055, 0.16), ease: [0.16, 1, 0.3, 1] }}
    >
      <div className={`v3-project-cover${project.cover.kind === "photo" ? " has-project-photo" : ""}`}>
        {project.cover.kind === "photo" ? (
          <Image
            src={project.cover.src}
            alt={project.cover.alt}
            fill
            sizes="(max-width: 760px) 92vw, (max-width: 1100px) 44vw, 540px"
            className="v3-project-photo"
            style={{ objectPosition: project.cover.position ?? "center" }}
            loading="lazy"
            unoptimized
          />
        ) : (
          <ProjectIllustration variant={project.cover.variant} label={ui.illustrative} />
        )}
        <span className="v3-project-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="v3-project-info">
        <div className="v3-project-meta">
          <span>{copy.category}</span>
          {copy.status && <span className="v3-project-status">{copy.status}</span>}
        </div>
        <h3>{copy.title}</h3>
        <p>{copy.shortDescription}</p>
        <ul className="v3-project-tags" aria-label={ui.technologies}>
          {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
        </ul>
        {isRfidProject ? (
          <div className="v3-project-action-group">
            <button type="button" className="v3-project-action v3-project-action-secondary" aria-haspopup="dialog" onClick={(event) => { event.stopPropagation(); open(event.currentTarget); }}>
              {ui.viewDetails}<ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <button type="button" className="v3-project-action v3-project-action-primary" aria-haspopup="dialog" onClick={(event) => { event.stopPropagation(); onExploreRfid(event.currentTarget); }}>
              <Box size={16} strokeWidth={1.9} aria-hidden="true" />{ui.explore3d}
            </button>
          </div>
        ) : (
          <span className="v3-project-action">
            {ui.viewProject}
            <ArrowUpRight size={18} strokeWidth={1.8} aria-hidden="true" />
          </span>
        )}
      </div>
    </motion.article>
  );
}
