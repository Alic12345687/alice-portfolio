"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RfidCard, RfidState } from "./rfidComponents";

const IDLE_LCD = {
  en: ["Scan your card", "Door closed"] as [string, string],
  lo: ["ສະແກນບັດຂອງທ່ານ", "ປະຕູປິດ"] as [string, string],
};

export function useRfidSimulation(language: "en" | "lo") {
  const [state, setState] = useState<RfidState>("IDLE");
  const stateRef = useRef<RfidState>("IDLE");
  const [doorOpen, setDoorOpen] = useState(false);
  const [activeLed, setActiveLed] = useState<"off" | "green" | "red">("off");
  const [lcdLines, setLcdLines] = useState<[string, string]>(IDLE_LCD[language]);
  const [resetKey, setResetKey] = useState(0);
  const timerRef = useRef<number | null>(null);

  const setCurrentState = useCallback((next: RfidState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const returnToIdle = useCallback(() => {
    clearTimer();
    setCurrentState("IDLE");
    setDoorOpen(false);
    setActiveLed("off");
    setLcdLines(IDLE_LCD[language]);
  }, [clearTimer, language, setCurrentState]);

  const startScan = useCallback((card: RfidCard) => {
    if (stateRef.current !== "IDLE") return;
    clearTimer();
    setCurrentState("SCANNING");
    setActiveLed("off");
    setLcdLines(language === "lo"
      ? ["ກຳລັງອ່ານບັດ", "ກະລຸນາລໍຖ້າ"]
      : ["Scanning card", "Please wait"]);

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      if (card === "authorized") {
        setCurrentState("ACCESS_GRANTED");
        setActiveLed("green");
        setLcdLines(["WELCOME", "Access Granted"]);
        setDoorOpen(true);
      } else {
        setCurrentState("ACCESS_DENIED");
        setActiveLed("red");
        setLcdLines(["BLOCKED!", "Card Rejected"]);
        timerRef.current = window.setTimeout(returnToIdle, 2000);
      }
    }, 500);
  }, [clearTimer, language, returnToIdle, setCurrentState]);

  const setDragging = useCallback((dragging: boolean) => {
    if (dragging && stateRef.current === "IDLE") setCurrentState("DRAGGING");
    if (!dragging && stateRef.current === "DRAGGING") setCurrentState("IDLE");
  }, [setCurrentState]);

  const onDoorSettled = useCallback((open: boolean) => {
    if (open && stateRef.current === "ACCESS_GRANTED") {
      setCurrentState("DOOR_OPEN");
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        if (stateRef.current !== "DOOR_OPEN") return;
        setCurrentState("DOOR_CLOSING");
        setDoorOpen(false);
      }, 5000);
    } else if (!open && stateRef.current === "DOOR_CLOSING") {
      returnToIdle();
    }
  }, [clearTimer, returnToIdle, setCurrentState]);

  const reset = useCallback(() => {
    clearTimer();
    setCurrentState("IDLE");
    setDoorOpen(false);
    setActiveLed("off");
    setLcdLines(IDLE_LCD[language]);
    setResetKey((key) => key + 1);
  }, [clearTimer, language, setCurrentState]);

  useEffect(() => {
    if (stateRef.current === "IDLE") setLcdLines(IDLE_LCD[language]);
  }, [language]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  return {
    state,
    doorOpen,
    activeLed,
    lcdLines,
    resetKey,
    canInteract: state === "IDLE" || state === "DRAGGING",
    startScan,
    setDragging,
    onDoorSettled,
    reset,
  };
}

