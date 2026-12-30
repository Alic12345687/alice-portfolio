"use client";

import dynamic from "next/dynamic";
import type { ViewerMode } from "./rfidComponents";
import { useLanguage } from "../../context/LanguageContext";
import RfidLoadingScreen from "./RfidLoadingScreen";

export interface RfidExperienceProps {
  mode?: ViewerMode;
  showLabels?: boolean;
  resetCommand?: number;
}

function RfidPortfolioLoading() {
  const { language } = useLanguage();
  return <div className="rfid-portfolio-scene-loading" role="status" aria-live="polite">{language === "lo" ? "ກຳລັງໂຫຼດແບບຈຳລອງ…" : "Loading the model…"}</div>;
}

const RfidPortfolioExperience = dynamic(() => import("./RfidPortfolioExperience"), {
  ssr: false,
  loading: () => <RfidPortfolioLoading />,
});

const RfidLabExperience = dynamic(() => import("./RfidLabExperience"), {
  ssr: false,
  loading: () => <RfidLoadingScreen />,
});

export default function RfidExperience({ mode = "lab", showLabels = true, resetCommand = 0 }: RfidExperienceProps) {
  return mode === "portfolio"
    ? <RfidPortfolioExperience showLabels={showLabels} resetCommand={resetCommand} />
    : <RfidLabExperience mode="lab" />;
}
