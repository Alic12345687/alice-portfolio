"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useReveal } from "./useReveal";

interface StoryCatProps {
  src: string;
  className: string;
  priority?: boolean;
  delay?: number;
  disabled?: boolean;
}

const REACTION_IMAGE = "/portfolio/cat-reaction.webp";
const REACTION_TEXT = "ຢ່າມາຈັບ!!!";
const TOUCH_REACTION_DURATION_MS = 1600;

export default function StoryCat({ src, className, priority = false, delay = 0, disabled = false }: StoryCatProps) {
  const { language } = useLanguage();
  const reveal = useReveal(delay, 8);
  const prefersReducedMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const [isKeyboardFocused, setIsKeyboardFocused] = useState(false);
  const [isTouchActive, setIsTouchActive] = useState(false);
  const touchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isActive = !disabled && (isHovered || isKeyboardFocused || isTouchActive);
  const initial = reveal.initial === false
    ? false
    : { opacity: 0, y: 8, rotate: -4, scale: 0.96 };

  const clearTouchTimer = useCallback(() => {
    if (touchTimer.current !== null) {
      clearTimeout(touchTimer.current);
      touchTimer.current = null;
    }
  }, []);

  const activateForTouch = useCallback(() => {
    clearTouchTimer();
    setIsTouchActive(true);
    touchTimer.current = setTimeout(() => {
      setIsTouchActive(false);
      touchTimer.current = null;
    }, TOUCH_REACTION_DURATION_MS);
  }, [clearTouchTimer]);

  useEffect(() => clearTouchTimer, [clearTouchTimer]);

  return (
    <motion.div
      className={`${className} story-cat-shell`}
      initial={initial}
      whileInView={reveal.whileInView ? { opacity: 1, y: 0, rotate: 0, scale: 1 } : undefined}
      viewport={reveal.viewport}
      transition={reveal.transition}
    >
      <button
        type="button"
        className={`story-cat${isActive ? " is-reacting" : ""}`}
        data-no-lanyard-drag
        aria-label={language === "lo" ? "ແຕະເພື່ອເບິ່ງປະຕິກິລິຍາຂອງແມວ" : "Show the kitten reaction"}
        disabled={disabled}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setIsHovered(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setIsHovered(false);
        }}
        onPointerDown={(event) => {
          if (event.pointerType === "touch") activateForTouch();
        }}
        onPointerCancel={() => {
          clearTouchTimer();
          setIsTouchActive(false);
        }}
        onFocus={(event) => setIsKeyboardFocused(event.currentTarget.matches(":focus-visible"))}
        onBlur={() => setIsKeyboardFocused(false)}
      >
        <Image
          src={src}
          alt=""
          aria-hidden="true"
          width={508}
          height={508}
          className="story-cat-image story-cat-original"
          draggable={false}
          priority={priority}
          unoptimized
        />
        <Image
          src={REACTION_IMAGE}
          alt=""
          aria-hidden="true"
          width={1280}
          height={1280}
          className="story-cat-image story-cat-reaction"
          draggable={false}
          priority={false}
          unoptimized
        />
        <motion.span
          className="story-cat-bubble"
          aria-hidden="true"
          animate={isActive ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.82, y: 5 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {REACTION_TEXT}
        </motion.span>
      </button>
    </motion.div>
  );
}
