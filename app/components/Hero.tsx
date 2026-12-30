"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { SiGithub, SiNodedotjs, SiPostgresql, SiReact } from "react-icons/si";
import { useLanguage } from "../context/LanguageContext";
import { useMotionPreferences } from "../context/MotionContext";
import type { LanyardTuning } from "./LanyardElasticScene";
import StoryCat from "./StoryCat";

const LanyardElasticScene = dynamic(() => import("./LanyardElasticScene"), {
  ssr: false,
  loading: () => null,
});

const HERO_3D_BUILD_ENABLED = process.env.NEXT_PUBLIC_ALIC_HERO_3D_ENABLED !== "false" && process.env.NEXT_PUBLIC_ALIC_HERO_3D_ENABLED !== "0";

const HERO_TUNING: LanyardTuning = {
  gravity: 9.81,
  linearDamping: 0.72,
  angularDamping: 1.65,
  ropeLength: 1.45,
  maxExtensionPercent: 60,
  springStiffness: 20,
  springDamping: 12,
  cardMass: 0.62,
  debug: false,
};

class CredentialSceneErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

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

export default function Hero({ introComplete, logoTransitioning = false, pauseInteractive3d = false }: { introComplete: boolean; logoTransitioning?: boolean; pauseInteractive3d?: boolean }) {
  const { language } = useLanguage();
  const { shouldAnimate } = useMotionPreferences();
  const heroRef = useRef<HTMLElement | null>(null);
  const cardTouchTargetRef = useRef<HTMLButtonElement | null>(null);
  const strapTouchTargetRef = useRef<SVGPathElement | null>(null);
  const flipActionRef = useRef<(() => void) | null>(null);
  const [isReducedMotion, setIsReducedMotion] = useState(true);
  const [canRender3D, setCanRender3D] = useState(false);
  const [runtime3DEnabled, setRuntime3DEnabled] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(false);
  const [hasEnteredHero, setHasEnteredHero] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [isCredentialDragging, setIsCredentialDragging] = useState(false);

  useEffect(() => {
    if (!HERO_3D_BUILD_ENABLED) return;

    const isRuntimeEnabled = () => {
      const urlFlag = new URLSearchParams(window.location.search).get("hero3d");
      if (urlFlag === "off") return false;
      if (urlFlag === "on") return true;
      try {
        return window.localStorage.getItem("alic:hero3d") !== "off";
      } catch {
        return true;
      }
    };
    const updateRuntimeFlag = () => setRuntime3DEnabled(isRuntimeEnabled());
    updateRuntimeFlag();
    window.addEventListener("storage", updateRuntimeFlag);
    return () => window.removeEventListener("storage", updateRuntimeFlag);
  }, []);

  useEffect(() => {
    const target = heroRef.current;
    if (!target) return;
    if (typeof IntersectionObserver === "undefined") {
      const frame = window.requestAnimationFrame(() => {
        setIsHeroVisible(true);
        if (introComplete) setHasEnteredHero(true);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(([entry]) => {
      const visible = Boolean(entry?.isIntersecting && entry.intersectionRatio > 0);
      setIsHeroVisible(visible);
      if (visible && introComplete) setHasEnteredHero(true);
    }, { threshold: 0.01 });
    observer.observe(target);
    return () => observer.disconnect();
  }, [introComplete]);

  useEffect(() => {
    if (!HERO_3D_BUILD_ENABLED) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hasWebGL = () => {
      try {
        const canvas = document.createElement("canvas");
        const options = { failIfMajorPerformanceCaveat: true };
        const context = (canvas.getContext("webgl2", options) ?? canvas.getContext("webgl", options)) as WebGL2RenderingContext | WebGLRenderingContext | null;
        context?.getExtension("WEBGL_lose_context")?.loseContext();
        return Boolean(context);
      } catch {
        return false;
      }
    };

    const updateCapability = () => {
      const reduce = reducedMotion.matches;
      setIsReducedMotion(reduce);
      setCanRender3D(!reduce && hasWebGL());
    };

    updateCapability();
    reducedMotion.addEventListener("change", updateCapability);
    return () => {
      reducedMotion.removeEventListener("change", updateCapability);
    };
  }, []);

  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const handleSceneFailure = useCallback(() => {
    setSceneReady(false);
    setSceneFailed(true);
  }, []);
  const useInteractiveCard = HERO_3D_BUILD_ENABLED && runtime3DEnabled && canRender3D && !isReducedMotion && hasEnteredHero && !sceneFailed;
  const liveSceneReady = useInteractiveCard && sceneReady;
  const isLao = language === "lo";

  useEffect(() => {
    if (!liveSceneReady) return;
    const canvas = heroRef.current?.querySelector("canvas");
    if (!canvas) return;
    canvas.addEventListener("webglcontextlost", handleSceneFailure);
    return () => canvas.removeEventListener("webglcontextlost", handleSceneFailure);
  }, [handleSceneFailure, liveSceneReady]);

  useEffect(() => {
    const stage = heroRef.current?.querySelector<HTMLElement>(".v3-credential-stage");
    if (!stage) return;
    stage.classList.toggle("has-live-lanyard", liveSceneReady);
    stage.setAttribute("aria-label", liveSceneReady
      ? (isLao ? "ບັດ ALIC ແບບ 3D; ລາກເພື່ອໃຫ້ແກວ່ງ ແລະ ໝຸນ" : "Interactive 3D ALIC credential; drag to swing and rotate")
      : (isLao ? "ບັດແນະນຳຕົວ ALIC ທີ່ສາມາດພິກໄດ້" : "ALIC credential card; activate to flip it"));
    return () => stage.classList.remove("has-live-lanyard");
  }, [isLao, liveSceneReady]);

  return (
    <section id="home" ref={heroRef} className={`v3-hero${shouldAnimate ? " has-motion" : ""}`} aria-labelledby="portfolio-title">
      <div className="v3-section-shell v3-hero-grid">
        <div className="v3-hero-copy">
          <p className="v3-eyebrow v3-hero-kicker">
            {isLao ? "ALIC / ວຽງຈັນ, ລາວ" : "●  Vientiane, Laos"}
          </p>
          <h1 id="portfolio-title" tabIndex={-1} className="v3-hero-title">
            <span data-alic-hero-mark style={{ visibility: logoTransitioning ? "hidden" : undefined }}>ALIC</span>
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
          <div className="v3-hero-kitten-row">
            <StoryCat
              src="/portfolio/cat-wave.webp"
              className="v3-cat-wave"
              delay={0.14}
              disabled={isCredentialDragging}
            />
          </div>
        </div>

        <div className="v3-credential-stage" role="group" aria-label={isLao ? "ບັດແນະນຳຕົວ ALIC ທີ່ສາມາດພິກໄດ້" : "ALIC credential card; activate to flip it"}>
          <div className="v3-credential-orbits" aria-hidden="true" />
          <div className="v3-credential-arrival">
            <CredentialCardFallback />
          </div>
          {liveSceneReady && (
            <>
              <svg className="hero-lanyard-touch-path" aria-hidden="true" focusable="false">
                <path
                  ref={strapTouchTargetRef}
                  data-lanyard-touch="strap"
                  data-lanyard-strap-touch
                  d=""
                  fill="none"
                  stroke="rgba(0,0,0,0.001)"
                  strokeWidth="48"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <button
                ref={cardTouchTargetRef}
                type="button"
                className="hero-lanyard-touch-card"
                data-lanyard-touch="card"
                data-lanyard-card-touch
                aria-label={isLao ? "ປິ້ນບັດ ALIC ເພື່ອສະແດງອີກດ້ານໜຶ່ງ" : "Flip the ALIC credential to show its other side"}
                onClick={(event) => {
                  if (event.detail === 0) flipActionRef.current?.();
                }}
              />
            </>
          )}
        </div>
      </div>
      {useInteractiveCard && (
        <div
          className={`credential-3d-layer v3-hero-credential-layer${sceneReady ? " is-ready" : ""}`}
          role="group"
          aria-label={isLao ? "ບັດ ALIC ແຂວນກັບສາຍຜ້າສີດຳ ສາມາດລາກເພື່ອຫມຸນໄດ້" : "ALIC credential hanging from a black fabric lanyard; drag the card or strap to swing and rotate it"}
          aria-hidden="true"
        >
          <CredentialSceneErrorBoundary onError={handleSceneFailure}>
            <LanyardElasticScene
              eventSource={heroRef}
              cardTouchTargetRef={cardTouchTargetRef}
              strapTouchTargetRef={strapTouchTargetRef}
              flipActionRef={flipActionRef}
              tuning={HERO_TUNING}
              layout="hero"
              active={isHeroVisible && !pauseInteractive3d}
              onReady={handleSceneReady}
              onDragState={setIsCredentialDragging}
            />
          </CredentialSceneErrorBoundary>
        </div>
      )}
    </section>
  );
}
