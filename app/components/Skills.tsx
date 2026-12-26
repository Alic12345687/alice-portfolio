"use client";

import { motion, useReducedMotion } from "framer-motion";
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
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useMotionPreferences } from "../context/MotionContext";
import StoryCat from "./StoryCat";
import { useReveal } from "./useReveal";

type Side = "left" | "right";
type Category = "backend" | "database" | "frontend" | "language" | "tools" | "embedded";
type Technology = { name: string; category: Category; side: Side; color: string; Icon: IconType };
type ConnectionLayout = "desktop" | "mobile";
type CircuitConnection = {
  technology: Technology;
  layout: ConnectionLayout;
  outwardPath: string;
  inwardPath: string;
  start: { x: number; y: number };
  hub: { x: number; y: number };
  index: number;
  row: number;
};

const technologies: Technology[] = [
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

const desktopRowY = [8, 29, 50, 71, 92] as const;
const mobileRowY = [18, 34.5, 51, 67.5, 84] as const;

function slug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function buildConnections(layout: ConnectionLayout): CircuitConnection[] {
  return technologies.map((technology, index) => {
    const row = Math.floor(index / 2);
    const isLeft = technology.side === "left";

    if (layout === "desktop") {
      const y = desktopRowY[row];
      const branchX = isLeft ? 45 : 55;
      const cardX = isLeft ? 32 : 68;
      const outwardPath = `M50 50 Q50 ${y} ${branchX} ${y} H${cardX}`;
      const inwardPath = `M${cardX} ${y} H${branchX} Q50 ${y} 50 50`;
      return { technology, layout, outwardPath, inwardPath, start: { x: cardX, y }, hub: { x: 50, y: 50 }, index, row };
    }

    const y = mobileRowY[row];
    const cardX = isLeft ? 25 : 75;
    const hubY = 15.6;
    const controlY = Math.max(hubY + 2, y - 7);
    const outwardPath = `M50 ${hubY} C50 ${controlY} ${cardX} ${controlY} ${cardX} ${y}`;
    const inwardPath = `M${cardX} ${y} C${cardX} ${controlY} 50 ${controlY} 50 ${hubY}`;
    return { technology, layout, outwardPath, inwardPath, start: { x: cardX, y }, hub: { x: 50, y: hubY }, index, row };
  });
}

const desktopConnections = buildConnections("desktop");
const mobileConnections = buildConnections("mobile");
const easing = [0.16, 1, 0.3, 1] as const;

export default function Skills() {
  const { language } = useLanguage();
  const { shouldAnimate } = useMotionPreferences();
  const prefersReducedMotion = useReducedMotion();
  const canAnimate = shouldAnimate && !prefersReducedMotion;
  const isLao = language === "lo";
  const sectionRef = useRef<HTMLElement | null>(null);
  const inViewportRef = useRef(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [effectsActive, setEffectsActive] = useState(false);
  const [activeTechnology, setActiveTechnology] = useState<string | null>(null);
  const headingReveal = useReveal(0, 16);
  const hubReveal = useReveal(0.08, 0);
  const activeTech = technologies.find((technology) => technology.name === activeTechnology);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const updateEffects = () => {
      setEffectsActive(inViewportRef.current && canAnimate && !document.hidden);
    };

    if (!("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      inViewportRef.current = entry.isIntersecting;
      if (entry.isIntersecting) setHasEntered(true);
      updateEffects();
    }, { threshold: 0.12 });

    observer.observe(section);
    document.addEventListener("visibilitychange", updateEffects);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateEffects);
    };
  }, [canAnimate]);

  return (
    <section
      ref={sectionRef}
      id="skills"
      className={`v3-section v3-skills${hasEntered ? " is-entered" : ""}${canAnimate ? " is-motion-enabled" : ""}${effectsActive ? " is-effects-active" : ""}`}
      aria-labelledby="v3-skills-title"
    >
      <div className="v3-section-shell">
        <motion.div
          className="v3-section-heading v3-skills-heading"
          {...headingReveal}
          transition={{ duration: headingReveal.initial === false ? 0 : 0.62, ease: easing }}
        >
          <p className="v3-eyebrow">{isLao ? "〈/〉 ເຄື່ອງມືທີ່ໃຊ້" : "〈/〉 Tools I’ve worked with"}</p>
          <h2 id="v3-skills-title">TECH <em>STACK</em></h2>
        </motion.div>

        <div className="v3-tech-board" data-active-tech={activeTech ? slug(activeTech.name) : undefined}>
          <svg
            className={`v3-tech-circuit${hasEntered ? " is-entered" : ""}${canAnimate ? " is-motion-enabled" : ""}${effectsActive ? " is-effects-active" : ""}`}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              {[...desktopConnections, ...mobileConnections].map((connection) => {
                const id = `v3-tech-beam-${connection.layout}-${slug(connection.technology.name)}`;
                return (
                  <linearGradient
                    key={id}
                    id={id}
                    gradientUnits="userSpaceOnUse"
                    x1={connection.start.x}
                    y1={connection.start.y}
                    x2={connection.hub.x}
                    y2={connection.hub.y}
                  >
                    <stop offset="0%" stopColor={connection.technology.color} stopOpacity="0.12" />
                    <stop offset="48%" stopColor={connection.technology.color} stopOpacity="0.96" />
                    <stop offset="100%" stopColor="#e9fff9" stopOpacity="0.36" />
                  </linearGradient>
                );
              })}
            </defs>
            <ConnectionGroup connections={desktopConnections} activeTechnology={activeTechnology} />
            <ConnectionGroup connections={mobileConnections} activeTechnology={activeTechnology} />
          </svg>

          <motion.div
            className="v3-tech-hub"
            data-active={activeTech ? "true" : "false"}
            style={{ "--tech-active-color": activeTech?.color ?? "var(--v3-accent)" } as CSSProperties}
            initial={hubReveal.initial === false ? false : { opacity: 0, scale: 0.94 }}
            whileInView={hubReveal.whileInView ? { opacity: 1, scale: 1 } : undefined}
            viewport={hubReveal.viewport}
            transition={{ duration: hubReveal.initial === false ? 0 : 0.7, delay: hubReveal.initial === false ? 0 : 0.08, ease: easing }}
          >
            <Code2 size={24} strokeWidth={1.7} aria-hidden="true" />
            <span>ALIC</span>
          </motion.div>

          {technologies.map((technology, index) => (
            <TechnologyNode
              key={technology.name}
              {...technology}
              index={index}
              isLao={isLao}
              isActive={activeTechnology === technology.name}
              onActivate={() => setActiveTechnology(technology.name)}
              onDeactivate={() => setActiveTechnology((current) => current === technology.name ? null : current)}
            />
          ))}
        </div>
      </div>
      <StoryCat src="/portfolio/cat-banana.webp" className="v3-cat-banana" delay={0.12} />
    </section>
  );
}

function ConnectionGroup({
  connections,
  activeTechnology,
}: {
  connections: CircuitConnection[];
  activeTechnology: string | null;
}) {
  const layout = connections[0]?.layout;
  return (
    <g className={`v3-tech-circuit-${layout}`}>
      {connections.map((connection) => {
        const technologySlug = slug(connection.technology.name);
        const active = activeTechnology === connection.technology.name;
        const rowDelay = `${connection.row * 0.07}s`;
        const beamDuration = active ? "1.2s" : `${2.5 + connection.index * 0.15 + (connection.layout === "mobile" ? 0.08 : 0)}s`;
        return (
          <g key={`${connection.layout}-${technologySlug}`}>
            <path className="v3-tech-link-base" d={connection.outwardPath} />
            <path
              className="v3-tech-link-draw"
              d={connection.outwardPath}
              pathLength={1}
              style={{ "--draw-delay": `calc(40ms + ${rowDelay})` } as CSSProperties}
            />
            <path
              className={`v3-tech-link-flow${active ? " is-focused" : ""}`}
              data-tech={technologySlug}
              d={connection.inwardPath}
              pathLength={1}
              stroke={`url(#v3-tech-beam-${connection.layout}-${technologySlug})`}
              style={{ "--beam-duration": beamDuration, "--beam-delay": `${connection.index * 0.13 + (connection.layout === "mobile" ? 0.11 : 0)}s`, "--tech-color": connection.technology.color } as CSSProperties}
            />
          </g>
        );
      })}
    </g>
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
  isActive,
  onActivate,
  onDeactivate,
}: Technology & {
  index: number;
  isLao: boolean;
  isActive: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
}) {
  const reveal = useReveal(Math.floor(index / 2) * 0.07, 0);
  const revealEnabled = reveal.initial !== false;
  const rowDelay = Math.floor(index / 2) * 0.07;

  return (
    <motion.button
      type="button"
      className={`v3-tech-node v3-tech-${side}`}
      data-tech={slug(name)}
      data-active={isActive ? "true" : "false"}
      style={{ "--tech-color": color, gridRow: Math.floor(index / 2) + 1 } as CSSProperties}
      initial={revealEnabled ? { opacity: 0, x: side === "left" ? -24 : 24 } : false}
      whileInView={revealEnabled ? { opacity: 1, x: 0 } : undefined}
      viewport={reveal.viewport}
      transition={{ duration: revealEnabled ? 0.52 : 0, delay: revealEnabled ? rowDelay : 0, ease: easing }}
      onPointerEnter={onActivate}
      onPointerLeave={(event) => {
        if (!event.currentTarget.matches(":focus")) onDeactivate();
      }}
      onFocus={onActivate}
      onBlur={(event) => {
        if (!event.currentTarget.matches(":hover")) onDeactivate();
      }}
    >
      <span className="v3-tech-icon"><Icon aria-hidden="true" /></span>
      <span className="v3-tech-copy">
        <strong>{name}</strong>
        <small>{categoryLabels[isLao ? "lo" : "en"][category]}</small>
      </span>
    </motion.button>
  );
}
