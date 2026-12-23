"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { SiGithub, SiNodedotjs, SiPostgresql, SiReact } from "react-icons/si";
import { useLanguage } from "../context/LanguageContext";
import { useMotionPreferences } from "../context/MotionContext";
import StoryCat from "./StoryCat";

const Credential3DScene = dynamic(() => import("./Credential3DScene"), {
  ssr: false,
  loading: () => null,
});

// Keep the existing scene available for Phase 6; the V3 CSS flip remains the
// active fallback while the reported Rapier interaction stalls are unresolved.
const INTERACTIVE_CREDENTIAL_ENABLED = false;

function CredentialCardFallback() {
  const { language } = useLanguage();
  const [flipped, setFlipped] = useState(false);
  const isLao = language === "lo";

  return (
    <div className="v3-credential-rig">
      <span className="v3-credential-lanyard" aria-hidden="true">
        <span>ALIC /// ALIC /// ALIC /// ALIC</span>
      </span>
      <span className="v3-credential-clasp" aria-hidden="true" />
      <button
        type="button"
        className={`v3-credential-button${flipped ? " is-flipped" : ""}`}
        aria-label={flipped
          ? (isLao ? "ສະແດງດ້ານໜ້າຂອງບັດ" : "Show credential front")
          : (isLao ? "ສະແດງດ້ານຫຼັງຂອງບັດ" : "Show credential back")}
        aria-pressed={flipped}
        onClick={() => setFlipped((value) => !value)}
      >
        <span className="v3-credential-card-inner">
          <span className="v3-credential-face v3-credential-front" aria-hidden={flipped}>
            <Image
              src="/portfolio/ALIC-CARD-FRONT-optimized.webp"
              alt=""
              fill
              sizes="(max-width: 700px) 220px, (max-width: 1200px) 300px, 360px"
              priority
              unoptimized
              draggable={false}
            />
          </span>
          <span className="v3-credential-face v3-credential-back" aria-hidden={!flipped}>
            <span className="v3-card-back-logo">ALIC<span>®</span></span>
            <span className="v3-card-back-title">Backend Developer</span>
            <span className="v3-card-back-rule" aria-hidden="true" />
            <span className="v3-card-back-tech" aria-label="Node.js, PostgreSQL, React, and GitHub">
              <SiNodedotjs aria-hidden="true" />
              <SiPostgresql aria-hidden="true" />
              <SiReact aria-hidden="true" />
              <SiGithub aria-hidden="true" />
            </span>
            <span className="v3-card-back-site">liccy.site</span>
          </span>
        </span>
      </button>
    </div>
  );
}

export default function Hero() {
  const { language } = useLanguage();
  const { shouldAnimate } = useMotionPreferences();
  const heroRef = useRef<HTMLElement | null>(null);
  const [isReducedMotion, setIsReducedMotion] = useState(true);
  const [canRender3D, setCanRender3D] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    if (!INTERACTIVE_CREDENTIAL_ENABLED) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const smallScreen = window.matchMedia("(max-width: 1200px)");
    const device = navigator as Navigator & { deviceMemory?: number };
    const deviceIsLowPower =
      (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4) ||
      (device.deviceMemory !== undefined && device.deviceMemory <= 4);

    const hasWebGL = () => {
      try {
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
        context?.getExtension("WEBGL_lose_context")?.loseContext();
        return Boolean(context);
      } catch {
        return false;
      }
    };

    const updateCapability = () => {
      const reduce = reducedMotion.matches;
      setIsReducedMotion(reduce);
      setCanRender3D(!reduce && !smallScreen.matches && !deviceIsLowPower && hasWebGL());
      if (reduce || smallScreen.matches || deviceIsLowPower) setSceneReady(false);
    };

    updateCapability();
    reducedMotion.addEventListener("change", updateCapability);
    smallScreen.addEventListener("change", updateCapability);
    return () => {
      reducedMotion.removeEventListener("change", updateCapability);
      smallScreen.removeEventListener("change", updateCapability);
    };
  }, []);

  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const useInteractiveCard = INTERACTIVE_CREDENTIAL_ENABLED && canRender3D && !isReducedMotion;
  const isLao = language === "lo";

  return (
    <section id="home" ref={heroRef} className={`v3-hero${shouldAnimate ? " has-motion" : ""}`} aria-labelledby="portfolio-title">
      <div className="v3-section-shell v3-hero-grid">
        <div className="v3-hero-copy">
          <p className="v3-eyebrow v3-hero-kicker">
            {isLao ? "ALIC / ວຽງຈັນ, ລາວ" : "●  Vientiane, Laos"}
          </p>
          <h1 id="portfolio-title" tabIndex={-1} className="v3-hero-title">
            <span>ALIC</span>
            <span className="v3-hero-outline">BACKEND</span>
          </h1>
          <div className="v3-hero-intro">
            <p className="v3-hero-name">Sikunya Phommavanh (ALIC)</p>
            <p>
              {isLao
                ? "ນັກສຶກສາ Computer Science ທີ່ສົນໃຈການພັດທະນາ backend ແລະ web systems."
                : "A Computer Science student interested in backend development and web systems."}
            </p>
          </div>
          <div className="v3-hero-actions">
            <a className="v3-button-primary" href="#work">
              {isLao ? "ເບິ່ງຜົນງານ" : "Explore projects"}
              <span aria-hidden="true">↓</span>
            </a>
            <a className="v3-button-secondary" href="#contact">
              {isLao ? "ຕິດຕໍ່" : "Get in touch"}
            </a>
          </div>
        </div>

        <div className="v3-credential-stage" role="group" aria-label={isLao ? "ບັດແນະນຳຕົວ ALIC ທີ່ສາມາດພິກໄດ້" : "ALIC credential card; activate to flip it"}>
          <div className="v3-credential-orbits" aria-hidden="true" />
          <div className="v3-credential-arrival">
            <CredentialCardFallback />
          </div>
          <StoryCat src="/portfolio/cat-wave.webp" className="v3-cat-wave" delay={0.14} />
        </div>
      </div>
      {useInteractiveCard && (
        <div className={`credential-3d-layer${sceneReady ? " is-ready" : ""}`} aria-hidden="true">
          <Credential3DScene eventSource={heroRef} onReady={handleSceneReady} />
        </div>
      )}
    </section>
  );
}
