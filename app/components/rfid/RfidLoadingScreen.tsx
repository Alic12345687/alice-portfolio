"use client";

import { useLanguage } from "../../context/LanguageContext";

export default function RfidLoadingScreen() {
  const { language } = useLanguage();
  const label = language === "lo" ? "ກຳລັງໂຫຼດປະສົບການ RFID…" : "Loading the interactive RFID experience…";

  return (
    <div className="rfid-portal-loading" role="status" aria-live="polite">
      <span className="rfid-portal-loading-mark" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
