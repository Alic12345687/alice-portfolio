"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { createPortal } from "react-dom";
import type { ExperienceItem } from "../page";
import { useMotionPreferences } from "../context/MotionContext";
import ExperienceClient from "../experience/ExperienceClient";
import About from "./About";
import Achievements from "./Achievements";
import EducationJourney from "./EducationJourney";
import Footer from "./Footer";
import Hero from "./Hero";
import IntroScreen from "./IntroScreen";
import Navbar from "./Navbar";
import Projects from "./Projects";
import Skills from "./Skills";

interface PortfolioShellProps {
  experiences: ExperienceItem[];
}

interface LogoEndpoint {
  left: number;
  top: number;
  width: number;
  height: number;
  fontFamily: string;
  fontSize: string;
  fontWeight: string;
  fontStyle: string;
  letterSpacing: string;
  lineHeight: string;
  color: string;
}

interface LogoFlight {
  from: LogoEndpoint;
  to: LogoEndpoint;
}

function measureLogoFlight(): LogoFlight | null {
  const source = document.querySelector<HTMLElement>("[data-alic-intro-mark]");
  const target = document.querySelector<HTMLElement>("[data-alic-hero-mark]");
  if (!source || !target) return null;
  const sourceRect = source.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  if (sourceRect.width <= 0 || sourceRect.height <= 0 || targetRect.width <= 0 || targetRect.height <= 0) return null;

  const sourceStyle = getComputedStyle(source);
  const targetStyle = getComputedStyle(target);
  const endpoint = (rect: DOMRect, style: CSSStyleDeclaration): LogoEndpoint => ({
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    fontStyle: style.fontStyle,
    letterSpacing: style.letterSpacing,
    lineHeight: style.lineHeight,
    color: style.color,
  });

  return { from: endpoint(sourceRect, sourceStyle), to: endpoint(targetRect, targetStyle) };
}

function LogoFlightOverlay({ flight, onComplete }: { flight: LogoFlight; onComplete: () => void }) {
  if (typeof document === "undefined") return null;
  const { from, to } = flight;
  return createPortal(
    <motion.span
      className="v3-intro-logo-flight"
      aria-hidden="true"
      initial={{ x: 0, y: 0, scaleX: 1, scaleY: 1 }}
      animate={{
        x: to.left - from.left,
        y: to.top - from.top,
        scaleX: to.width / from.width,
        scaleY: to.height / from.height,
      }}
      transition={{ duration: 1.08, ease: [0.22, 1, 0.36, 1] }}
      onAnimationComplete={onComplete}
      style={{
        position: "fixed",
        zIndex: 1201,
        top: from.top,
        left: from.left,
        display: "inline-block",
        margin: 0,
        padding: 0,
        color: from.color,
        fontFamily: from.fontFamily,
        fontSize: from.fontSize,
        fontWeight: from.fontWeight,
        fontStyle: from.fontStyle,
        letterSpacing: from.letterSpacing,
        lineHeight: from.lineHeight,
        whiteSpace: "nowrap",
        transformOrigin: "top left",
        pointerEvents: "none",
      }}
    >
      ALIC
    </motion.span>,
    document.body,
  );
}

export default function PortfolioShell({ experiences }: PortfolioShellProps) {
  const enterStartedRef = useRef(false);
  const focusHeroAfterExitRef = useRef(false);
  const { shouldAnimate } = useMotionPreferences();
  const prefersReducedMotion = useReducedMotion();
  const [introComplete, setIntroComplete] = useState(false);
  const [skipIntroTransition, setSkipIntroTransition] = useState(false);
  const [logoFlight, setLogoFlight] = useState<LogoFlight | null>(null);
  const [rfidExperienceOpen, setRfidExperienceOpen] = useState(false);

  useLayoutEffect(() => {
    if (introComplete || window.location.hash) return;
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    window.scrollTo({ left: 0, top: 0, behavior: "instant" });
    return () => { window.history.scrollRestoration = previousRestoration; };
  }, [introComplete]);

  useEffect(() => {
    document.body.classList.toggle("intro-active", !introComplete);
    return () => document.body.classList.remove("intro-active");
  }, [introComplete]);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const target = document.querySelector<HTMLElement>(hash);
      window.requestAnimationFrame(() => setIntroComplete(true));
      if (target) {
        window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
          target.scrollIntoView({ block: "start" });
          target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
        }));
      }
    }
  }, []);

  function enterPortfolio(skipTransition = false) {
    if (enterStartedRef.current || introComplete) return;
    enterStartedRef.current = true;
    focusHeroAfterExitRef.current = true;
    if (!skipTransition && shouldAnimate && !prefersReducedMotion) {
      setLogoFlight(measureLogoFlight());
    }
    setSkipIntroTransition(skipTransition);
    setIntroComplete(true);
  }

  function handleIntroExitComplete() {
    if (!focusHeroAfterExitRef.current) return;
    focusHeroAfterExitRef.current = false;
    window.requestAnimationFrame(() => {
      document.getElementById("portfolio-title")?.focus({ preventScroll: true });
    });
  }

  return (
    <>
      <a className="skip-link" href="#portfolio">
        Skip to main content
      </a>
      <AnimatePresence custom={skipIntroTransition} onExitComplete={handleIntroExitComplete}>
        {!introComplete && <IntroScreen key="v3-intro" onEnter={enterPortfolio} />}
      </AnimatePresence>
      <Navbar inert={!introComplete} aria-hidden={!introComplete} />
      <main
        id="portfolio"
        className={`portfolio-main preview-v3${introComplete ? (skipIntroTransition ? " v3-intro-skipped" : " v3-intro-complete") : ""}`}
        inert={!introComplete}
        aria-hidden={!introComplete}
      >
        <Hero introComplete={introComplete} logoTransitioning={logoFlight !== null} pauseInteractive3d={rfidExperienceOpen} />
        <About />
        <EducationJourney experiences={experiences} />
        <Skills />
        <Projects onRfidOpenChange={setRfidExperienceOpen} />
        <ExperienceClient experiences={experiences} includeEducation={false} />
        <Achievements />
        <Footer />
      </main>
      {logoFlight && <LogoFlightOverlay flight={logoFlight} onComplete={() => setLogoFlight(null)} />}
    </>
  );
}
