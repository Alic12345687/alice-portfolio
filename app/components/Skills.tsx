"use client";

import { motion } from "framer-motion";
import { Code2 } from "lucide-react";
import {
  SiArduino,
  SiCss,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiReact,
  SiTypescript,
} from "react-icons/si";
import type { IconType } from "react-icons";
import type { CSSProperties } from "react";
import { useLanguage } from "../context/LanguageContext";
import StoryCat from "./StoryCat";
import { useReveal } from "./useReveal";

type Side = "left" | "right";
type Category = "backend" | "database" | "frontend" | "language" | "tools" | "embedded";

const technologies: { name: string; category: Category; side: Side; color: string; Icon: IconType }[] = [
  { name: "Node.js", category: "backend", side: "left", color: "#7ecb65", Icon: SiNodedotjs },
  { name: "React", category: "frontend", side: "right", color: "#65d9f2", Icon: SiReact },
  { name: "PostgreSQL", category: "database", side: "left", color: "#80aee2", Icon: SiPostgresql },
  { name: "Next.js", category: "frontend", side: "right", color: "#f3f8f7", Icon: SiNextdotjs },
  { name: "TypeScript", category: "language", side: "left", color: "#64a2e6", Icon: SiTypescript },
  { name: "JavaScript", category: "language", side: "right", color: "#e9d85c", Icon: SiJavascript },
  { name: "GitHub", category: "tools", side: "left", color: "#ded7fb", Icon: SiGithub },
  { name: "HTML", category: "frontend", side: "right", color: "#ef805f", Icon: SiHtml5 },
  { name: "Arduino", category: "embedded", side: "left", color: "#63c7bd", Icon: SiArduino },
  { name: "CSS", category: "frontend", side: "right", color: "#6da9e9", Icon: SiCss },
];

const categoryLabels = {
  en: { backend: "Backend", database: "Database", frontend: "Frontend", language: "Programming language", tools: "Development tool", embedded: "Embedded / IoT" },
  lo: { backend: "Backend", database: "ຖານຂໍ້ມູນ", frontend: "Frontend", language: "ພາສາຂຽນໂປຣແກຣມ", tools: "ເຄື່ອງມືພັດທະນາ", embedded: "Embedded / IoT" },
};

export default function Skills() {
  const { language } = useLanguage();
  const isLao = language === "lo";
  const headingReveal = useReveal(0, 16);

  return (
    <section id="skills" className="v3-section v3-skills" aria-labelledby="v3-skills-title">
      <div className="v3-section-shell">
        <motion.div className="v3-section-heading v3-skills-heading" {...headingReveal}>
          <p className="v3-eyebrow">{isLao ? "〈/〉 ເຄື່ອງມືທີ່ໃຊ້" : "〈/〉 Tools I’ve worked with"}</p>
          <h2 id="v3-skills-title">TECH <em>STACK</em></h2>
        </motion.div>

        <div className="v3-tech-board">
          <svg className="v3-tech-circuit" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M32 8 H45 Q50 8 50 50 M32 29 H45 Q50 29 50 50 M32 50 H50 M32 71 H45 Q50 71 50 50 M32 92 H45 Q50 92 50 50" />
            <path d="M68 8 H55 Q50 8 50 50 M68 29 H55 Q50 29 50 50 M68 50 H50 M68 71 H55 Q50 71 50 50 M68 92 H55 Q50 92 50 50" />
          </svg>
          <div className="v3-tech-hub">
            <Code2 size={24} strokeWidth={1.7} aria-hidden="true" />
            <span>ALIC</span>
          </div>
          {technologies.map((technology, index) => (
            <TechnologyNode key={technology.name} {...technology} index={index} isLao={isLao} />
          ))}
        </div>
      </div>
      <StoryCat src="/portfolio/cat-banana.webp" className="v3-cat-banana" delay={0.12} />
    </section>
  );
}

function TechnologyNode({
  name,
  category,
  side,
  color,
  Icon,
  index,
  isLao,
}: {
  name: string;
  category: Category;
  side: Side;
  color: string;
  Icon: IconType;
  index: number;
  isLao: boolean;
}) {
  const reveal = useReveal(index * 0.035, 9);
  return (
    <motion.div
      className={`v3-tech-node v3-tech-${side}`}
      style={{ "--tech-color": color, gridRow: Math.floor(index / 2) + 1 } as CSSProperties}
      {...reveal}
    >
      <span className="v3-tech-icon"><Icon aria-hidden="true" /></span>
      <span className="v3-tech-copy">
        <strong>{name}</strong>
        <small>{categoryLabels[isLao ? "lo" : "en"][category]}</small>
      </span>
    </motion.div>
  );
}
