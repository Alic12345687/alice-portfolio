"use client";

import { useReducedMotion } from "framer-motion";
import { useSyncExternalStore } from "react";
import { useMotionPreferences } from "../context/MotionContext";

const noHydrationSubscription = () => () => undefined;
const getClientHydrationSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

export function useHydrated() {
  return useSyncExternalStore(
    noHydrationSubscription,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot
  );
}

export function useReveal(delay = 0, distance = 16) {
  const hydrated = useHydrated();
  const { shouldAnimate } = useMotionPreferences();
  const prefersReducedMotion = useReducedMotion();

  const active = hydrated && shouldAnimate && !prefersReducedMotion;

  return {
    initial: active ? { opacity: 0, y: distance } : false,
    whileInView: active ? { opacity: 1, y: 0 } : undefined,
    viewport: { once: true, amount: 0.16 },
    transition: {
      duration: active ? 0.46 : 0,
      delay: active ? Math.min(delay, 0.24) : 0,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  };
}
