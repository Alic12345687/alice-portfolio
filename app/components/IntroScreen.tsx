"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useMotionPreferences } from "../context/MotionContext";

const stars = [
  [8, 17, 1.2], [15, 61, 1], [19, 35, 1.5], [27, 82, 1], [32, 22, 1.1],
  [39, 48, 1.6], [45, 11, 1], [51, 75, 1.4], [58, 30, 1], [63, 91, 1.2],
  [69, 57, 1.6], [74, 14, 1], [81, 41, 1.3], [87, 77, 1], [92, 26, 1.5],
  [96, 62, 1.1], [12, 91, 1.2], [35, 67, 1], [54, 5, 1.3], [77, 88, 1.2],
] as const;

const waves = [
  "M-120 155 C170 325 350 35 675 190 S1160 365 1570 80",
  "M-130 190 C145 350 385 75 700 215 S1195 390 1580 120",
  "M-140 225 C125 375 420 115 735 240 S1230 420 1590 160",
  "M-150 260 C115 405 455 155 770 265 S1265 450 1600 205",
  "M-120 560 C165 720 350 430 675 595 S1160 760 1570 485",
  "M-130 595 C145 745 385 470 700 620 S1195 785 1580 525",
  "M-140 630 C125 770 420 510 735 645 S1230 815 1590 565",
  "M-150 665 C115 795 455 550 770 670 S1265 845 1600 610",
];

export default function IntroScreen({ onEnter }: { onEnter: (skipTransition?: boolean) => void }) {
  const { language } = useLanguage();
  const { shouldAnimate } = useMotionPreferences();
  const prefersReducedMotion = useReducedMotion();
  const animate = shouldAnimate && !prefersReducedMotion;
  const [isEntering, setIsEntering] = useState(false);
  const exitVariants: Variants = {
    exit: (skipTransition: boolean) => ({
      opacity: 0,
      scale: animate && !skipTransition ? 1.015 : 1,
      transition: { duration: skipTransition ? 0 : animate ? 1.08 : 0, ease: [0.22, 1, 0.36, 1] as const },
    }),
  };

  function enter(skipTransition: boolean) {
    if (isEntering) return;
    setIsEntering(true);
    onEnter(skipTransition);
  }

  return (
    <motion.section
      className="v3-intro"
      aria-label={language === "lo" ? "ແນະນຳ ALIC" : "ALIC introduction"}
      aria-hidden={isEntering}
      inert={isEntering}
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      variants={exitVariants}
      exit="exit"
      transition={{ duration: animate ? 0.5 : 0 }}
    >
      <svg className="v3-intro-aurora" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="v3-aurora-line">
            <stop stopColor="#06c9a7" />
            <stop offset=".3" stopColor="#69f6d7" />
            <stop offset=".65" stopColor="#299ac4" />
            <stop offset="1" stopColor="#8d85ff" />
          </linearGradient>
        </defs>
        <g className={animate ? "v3-wave-group is-moving" : "v3-wave-group"} fill="none" stroke="url(#v3-aurora-line)" strokeWidth="1.3">
          {waves.map((path, index) => (
            <path key={path} d={path} opacity={index < 4 ? 0.31 : 0.22} />
          ))}
        </g>
        <g className={animate ? "v3-stars is-glinting" : "v3-stars"} fill="#c2fff3">
          {stars.map(([cx, cy, r], index) => (
            <circle key={index} cx={`${cx}%`} cy={`${cy}%`} r={r} opacity={0.32 + (index % 5) * 0.1} />
          ))}
        </g>
      </svg>

      <div className="v3-intro-rings" aria-hidden="true" />
      <motion.div
        className="v3-intro-content"
        initial={animate ? { opacity: 1, y: 22 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: animate ? 0.78 : 0, ease: [0.16, 1, 0.3, 1] }}
      >
        <p className="v3-intro-name">Sikunya Phommavanh</p>
        <h1 className="v3-intro-logo">
          <span data-alic-intro-mark style={{ visibility: isEntering ? "hidden" : undefined }}>
            ALIC
            <span className="v3-intro-logo-sweep" aria-hidden="true">ALIC</span>
          </span>
        </h1>
        <p className="v3-intro-role">Backend Developer</p>
        <button className="v3-intro-enter" type="button" onClick={() => enter(false)} disabled={isEntering} autoFocus>
          {language === "lo" ? "ເຂົ້າຊົມ Portfolio" : "Enter portfolio"}
          <span aria-hidden="true">↓</span>
        </button>
        <button className="v3-intro-skip" type="button" onClick={() => enter(true)} disabled={isEntering}>
          {language === "lo" ? "ຂ້າມການແນະນຳ" : "Skip introduction"}
        </button>
      </motion.div>
    </motion.section>
  );
}
