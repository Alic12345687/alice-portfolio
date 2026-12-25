"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import type { LanyardFrameMetrics, LanyardReleaseReason, LanyardTuning } from "../../components/LanyardElasticScene";

const LanyardElasticScene = dynamic(() => import("../../components/LanyardElasticScene"), {
  ssr: false,
  loading: () => <p className="lanyard-lab-loading">Preparing the elastic Rapier tether…</p>,
});

const INITIAL_TUNING: LanyardTuning = {
  gravity: 9.81,
  linearDamping: 0.72,
  angularDamping: 1.65,
  ropeLength: 3.35,
  maxExtensionPercent: 60,
  springStiffness: 20,
  springDamping: 12,
  cardMass: 0.62,
  debug: false,
};

function Slider({
  id,
  label,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="lanyard-lab-control" htmlFor={id}>
      <span className="lanyard-lab-control-heading">
        <span>{label}</span>
        <output htmlFor={id}>{value.toFixed(step < 1 ? 2 : 1)}{suffix}</output>
      </span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
    </label>
  );
}

export default function LanyardPlayground() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [tuning, setTuning] = useState(INITIAL_TUNING);
  const [draft, setDraft] = useState(INITIAL_TUNING);
  const [sceneKey, setSceneKey] = useState(0);
  const [resetToken, setResetToken] = useState(0);
  const [metrics, setMetrics] = useState<LanyardFrameMetrics | null>(null);
  const [ready, setReady] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragCount, setDragCount] = useState(0);
  const [pointerDownCount, setPointerDownCount] = useState(0);
  const [releaseCounts, setReleaseCounts] = useState({ pointerup: 0, pointercancel: 0, lostpointercapture: 0, other: 0 });

  const receiveMetrics = useCallback((next: LanyardFrameMetrics) => {
    setMetrics(next);
  }, []);
  const markReady = useCallback(() => setReady(true), []);
  const trackDrag = useCallback((active: boolean) => {
    setDragging(active);
    if (active) setDragCount((count) => count + 1);
  }, []);
  const trackRelease = useCallback((reason: LanyardReleaseReason) => {
    setReleaseCounts((current) => {
      if (reason === "pointerup") return { ...current, pointerup: current.pointerup + 1 };
      if (reason === "pointercancel") return { ...current, pointercancel: current.pointercancel + 1 };
      if (reason === "lostpointercapture") return { ...current, lostpointercapture: current.lostpointercapture + 1 };
      return { ...current, other: current.other + 1 };
    });
  }, []);

  const applyTuning = () => {
    setTuning(draft);
    setReady(false);
    setMetrics(null);
    setSceneKey((key) => key + 1);
  };

  const resetDefaults = () => {
    setDraft(INITIAL_TUNING);
    setTuning(INITIAL_TUNING);
    setReady(false);
    setMetrics(null);
    setSceneKey((key) => key + 1);
  };

  const resetCard = () => {
    setResetToken((token) => token + 1);
  };

  const changeDraft = <K extends keyof LanyardTuning>(key: K, value: LanyardTuning[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const toggleDebug = () => {
    const debug = !draft.debug;
    const next = { ...draft, debug };
    setDraft(next);
    setTuning((current) => ({ ...current, debug }));
  };

  return (
    <main className="lanyard-lab">
      <header className="lanyard-lab-header">
        <Link className="lanyard-lab-back" href="/">← Portfolio</Link>
        <div>
          <p className="lanyard-lab-eyebrow">ALIC / DEVELOPMENT LAB</p>
          <h1>Interactive lanyard</h1>
        </div>
        <span className="lanyard-lab-badge">DEV ONLY</span>
      </header>

      <p className="lanyard-lab-intro">
        Pull the card or strap downward to stretch the tether beyond its resting length. Resistance increases with extension; release to retract and swing. Horizontal dragging moves and rotates the card; hold Shift while dragging to flip or twist it.
      </p>

      <div className="lanyard-lab-layout">
        <section className="lanyard-lab-stage-panel" aria-label="Interactive lanyard test area">
          <div className="lanyard-lab-stage-topline">
            <span>FIXED OVERHEAD ANCHOR</span>
            <span>{dragging ? "DRAGGING" : ready ? "PHYSICS READY" : "INITIALIZING"}</span>
          </div>
          <div className="lanyard-lab-stage" ref={stageRef} onPointerDownCapture={() => setPointerDownCount((count) => count + 1)}>
            <div className="lanyard-lab-stage-grid" aria-hidden="true" />
            <LanyardElasticScene
              key={sceneKey}
              eventSource={stageRef}
              tuning={tuning}
              resetToken={resetToken}
              onReady={markReady}
              onMetrics={receiveMetrics}
              onDragState={trackDrag}
              onRelease={trackRelease}
            />
            <span className="lanyard-lab-anchor-label" aria-hidden="true">ANCHOR / FIXED</span>
          </div>
          <div className="lanyard-lab-metrics" aria-live="polite">
            <div>
              <span>FPS</span>
              <strong>{metrics ? metrics.fps : "—"}</strong>
            </div>
            <div>
              <span>FRAME TIME</span>
              <strong>{metrics ? `${metrics.frameTimeMs} ms` : "—"}</strong>
            </div>
            <div>
              <span>EXTENSION</span>
              <strong>{metrics ? `${metrics.extensionMeters.toFixed(2)} m` : "—"}</strong>
            </div>
            <div>
              <span>TETHER / CARD Y</span>
              <strong>{metrics ? `${metrics.tetherLengthMeters.toFixed(2)} / ${metrics.cardHeightMeters.toFixed(2)} m` : "—"}</strong>
            </div>
            <div>
              <span>BODY / RENDER Y</span>
              <strong>{metrics ? `${metrics.cardHeightMeters.toFixed(2)} / ${metrics.renderedCardHeightMeters.toFixed(2)} m` : "—"}</strong>
            </div>
            <div>
              <span>TRANSFORM GAP</span>
              <strong>{metrics ? `${metrics.transformGapMeters.toFixed(2)} m` : "—"}</strong>
            </div>
            <div>
              <span>PROJECTED CARD Y</span>
              <strong>{metrics ? `${metrics.projectedCardYpx.toFixed(1)} px` : "—"}</strong>
            </div>
            <div>
              <span>PHYSICS STEPS</span>
              <strong>{metrics ? metrics.physicsSteps : "—"}</strong>
            </div>
            <div>
              <span>SPRING LOAD</span>
              <strong>{metrics ? `${metrics.springLoadNewtons.toFixed(1)} N` : "—"}</strong>
            </div>
            <div>
              <span>STAGE INPUT / GRABS</span>
              <strong>{pointerDownCount} / {dragCount}</strong>
            </div>
            <p>
              Last active render sample. Releases: up {releaseCounts.pointerup}, cancel {releaseCounts.pointercancel}, lost capture {releaseCounts.lostpointercapture}.
            </p>
          </div>
        </section>

        <aside className="lanyard-lab-controls" aria-label="Physics controls">
          <div className="lanyard-lab-controls-heading">
            <p className="lanyard-lab-eyebrow">RAPIER / WORLD TUNING</p>
            <h2>Test settings</h2>
          </div>

          <Slider
            id="lanyard-gravity"
            label="Gravity"
            value={draft.gravity}
            min={2}
            max={18}
            step={0.1}
            suffix=" m/s²"
            onChange={(value) => changeDraft("gravity", value)}
          />
          <Slider
            id="lanyard-linear-damping"
            label="Linear damping"
            value={draft.linearDamping}
            min={0}
            max={5}
            step={0.05}
            suffix=""
            onChange={(value) => changeDraft("linearDamping", value)}
          />
          <Slider
            id="lanyard-angular-damping"
            label="Angular damping"
            value={draft.angularDamping}
            min={0}
            max={6}
            step={0.05}
            suffix=""
            onChange={(value) => changeDraft("angularDamping", value)}
          />
          <Slider
            id="lanyard-rope-length"
            label="Resting rope length"
            value={draft.ropeLength}
            min={2.2}
            max={4.6}
            step={0.05}
            suffix=" m"
            onChange={(value) => changeDraft("ropeLength", value)}
          />
          <Slider
            id="lanyard-maximum-extension"
            label="Maximum extension"
            value={draft.maxExtensionPercent}
            min={50}
            max={70}
            step={5}
            suffix="%"
            onChange={(value) => changeDraft("maxExtensionPercent", value)}
          />
          <Slider
            id="lanyard-spring-stiffness"
            label="Spring stiffness"
            value={draft.springStiffness}
            min={10}
            max={60}
            step={1}
            suffix=" N/m"
            onChange={(value) => changeDraft("springStiffness", value)}
          />
          <Slider
            id="lanyard-spring-damping"
            label="Spring damping"
            value={draft.springDamping}
            min={0}
            max={24}
            step={1}
            suffix=" Ns/m"
            onChange={(value) => changeDraft("springDamping", value)}
          />
          <Slider
            id="lanyard-card-mass"
            label="Card mass"
            value={draft.cardMass}
            min={0.2}
            max={2}
            step={0.02}
            suffix=" kg"
            onChange={(value) => changeDraft("cardMass", value)}
          />

          <button className="lanyard-lab-debug-toggle" type="button" aria-pressed={tuning.debug} onClick={toggleDebug}>
            <span>Physics collider debug</span>
            <strong>{tuning.debug ? "ON" : "OFF"}</strong>
          </button>
          <div className="lanyard-lab-actions">
            <button className="lanyard-lab-apply" type="button" onClick={applyTuning}>Apply settings</button>
            <button className="lanyard-lab-reset" type="button" onClick={resetCard}>Reset card</button>
            <button className="lanyard-lab-reset" type="button" onClick={resetDefaults}>Reset defaults</button>
          </div>
          <p className="lanyard-lab-note">
            Settings apply to a fresh simulation so constraints never change mid-step. The 3.35 m lab rest length is preserved, with 60% default stretch. The production Hero uses this same scene on supported desktop devices; these controls remain local to the lab.
          </p>
        </aside>
      </div>

      <footer className="lanyard-lab-footer">
        <span>Fixed 60 Hz Rapier step · one capped rope joint · progressive spring-damper return</span>
        <Link href="/">Return to portfolio</Link>
      </footer>
    </main>
  );
}
