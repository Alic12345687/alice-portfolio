"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import type { ExperienceItem } from "../page";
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

export default function PortfolioShell({ experiences }: PortfolioShellProps) {
  const portfolioRef = useRef<HTMLElement>(null);
  const [introComplete, setIntroComplete] = useState(false);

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

  function enterPortfolio() {
    setIntroComplete(true);
    window.setTimeout(() => {
      document.getElementById("portfolio-title")?.focus({ preventScroll: true });
    }, 420);
  }

  return (
    <>
      <a className="skip-link" href="#portfolio">
        Skip to main content
      </a>
      <AnimatePresence>{!introComplete && <IntroScreen key="v3-intro" onEnter={enterPortfolio} />}</AnimatePresence>
      <Navbar inert={!introComplete} aria-hidden={!introComplete} />
      <main
        id="portfolio"
        ref={portfolioRef}
        className={`portfolio-main preview-v3${introComplete ? " v3-intro-complete" : ""}`}
        inert={!introComplete}
        aria-hidden={!introComplete}
      >
        <Hero />
        <About />
        <EducationJourney experiences={experiences} />
        <Skills />
        <Projects />
        <ExperienceClient experiences={experiences} includeEducation={false} />
        <Achievements />
        <Footer />
      </main>
    </>
  );
}
