"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BatteryFull,
  CircuitBoard,
  Cpu,
  Gauge,
  Layers,
  Lightbulb,
  Monitor,
  Radio,
  ToggleLeft,
  Usb,
  X,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { RFID_COMPONENT_REGISTRY, type RfidComponentCategory } from "./rfidComponentRegistry";
import { RFID_COMPONENT_SUPPLEMENTS } from "./rfidComponentDetails";
import { RFID_COMPONENTS, type RfidComponentId } from "./rfidComponents";

const ICONS: Record<RfidComponentId, LucideIcon> = {
  lcd: Monitor,
  reader: Radio,
  controller: Cpu,
  servo: Gauge,
  "green-led": Lightbulb,
  "red-led": Lightbulb,
  resistors: CircuitBoard,
  breadboard: Layers,
  battery: BatteryFull,
  charger: Usb,
  boost: CircuitBoard,
  switch: ToggleLeft,
};

const CATEGORY: Record<RfidComponentCategory, { en: string; lo: string }> = {
  "access-control": { en: "Access control", lo: "ຄວບຄຸມການເຂົ້າໃຊ້" },
  electronics: { en: "Electronics", lo: "ອຸປະກອນໄຟຟ້າ" },
  power: { en: "Power", lo: "ພະລັງງານ" },
  wiring: { en: "Wiring", lo: "ສາຍໄຟ" },
  structure: { en: "Structure", lo: "ໂຄງສ້າງ" },
  decor: { en: "Decoration", lo: "ຕົກແຕ່ງ" },
  environment: { en: "Environment", lo: "ສິ່ງແວດລ້ອມ" },
};

const LABELS = {
  en: { role: "Responsibility", works: "How it works", project: "Role in this project", notes: "Verified model notes", related: "Related components", meshes: "Mapped meshes", triangles: "Triangles", previous: "Previous component", next: "Next component", close: "Close component details", expand: "Expand details", collapse: "Collapse details" },
  lo: { role: "ໜ້າທີ່", works: "ວິທີເຮັດວຽກ", project: "ບົດບາດໃນໂຄງການ", notes: "ຂໍ້ມູນແບບຈຳລອງທີ່ກວດສອບແລ້ວ", related: "ສ່ວນປະກອບທີ່ກ່ຽວຂ້ອງ", meshes: "ເມຊທີ່ເຊື່ອມໂຍງ", triangles: "ຈຳນວນສາມຫຼ່ຽມ", previous: "ສ່ວນປະກອບກ່ອນໜ້າ", next: "ສ່ວນປະກອບຖັດໄປ", close: "ປິດລາຍລະອຽດ", expand: "ຂະຫຍາຍລາຍລະອຽດ", collapse: "ຫຍໍ້ລາຍລະອຽດ" },
} as const;

type Props = {
  componentId: RfidComponentId;
  index: number;
  total: number;
  language: "en" | "lo";
  reducedMotion: boolean;
  onSelect: (id: RfidComponentId) => void;
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
};

export default function RfidComponentPanel({ componentId, index, total, language, reducedMotion, onSelect, onPrevious, onNext, onClose }: Props) {
  // Desktop keeps the full detail visible; the small-screen CSS uses this
  // initially collapsed state for a compact sheet that visitors can expand.
  const [expanded, setExpanded] = useState(false);
  const component = RFID_COMPONENTS.find((item) => item.id === componentId);
  const registry = component && RFID_COMPONENT_REGISTRY.find((item) => item.id === component.registryId);
  const supplement = RFID_COMPONENT_SUPPLEMENTS[componentId];
  if (!component || !registry) return null;

  const lo = language === "lo";
  const labels = LABELS[language];
  const Icon = ICONS[componentId];
  const name = lo ? registry.nameLo : registry.nameEn;

  return (
    <motion.aside
      className="rfid-component-panel"
      role="region"
      aria-live="polite"
      aria-labelledby="rfid-component-panel-title"
      data-expanded={expanded}
      initial={reducedMotion ? false : { opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, x: 8 }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.22, ease: "easeOut" }}
    >
      <header className="rfid-component-panel__header">
        <span className="rfid-component-panel__icon"><Icon size={19} strokeWidth={1.8} aria-hidden="true" /></span>
        <div className="rfid-component-panel__title-wrap">
          <span className="rfid-component-panel__category">{CATEGORY[registry.category][language]}</span>
          <h2 id="rfid-component-panel-title">{name}</h2>
        </div>
        <span className="rfid-component-panel__count" aria-label={`${index} / ${total}`}>{String(index).padStart(2, "0")}<i>/</i>{String(total).padStart(2, "0")}</span>
        <button className="rfid-component-panel__expand" type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} aria-label={expanded ? labels.collapse : labels.expand}>
          <ChevronDown size={17} aria-hidden="true" />
        </button>
        <button className="rfid-component-panel__close" type="button" onClick={onClose} aria-label={labels.close}><X size={17} aria-hidden="true" /></button>
      </header>

      <AnimatePresence initial={false} mode="wait">
        <motion.div className="rfid-component-panel__body" key={`${componentId}-${language}`} initial={reducedMotion ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={reducedMotion ? undefined : { opacity: 0, y: -3 }} transition={reducedMotion ? { duration: 0 } : { duration: 0.16 }}>
          <p className="rfid-component-panel__lead">{lo ? registry.descriptionLo : registry.descriptionEn}</p>
          <InfoBlock title={labels.role} text={supplement.responsibilities[language]} />
          <InfoBlock title={labels.works} text={supplement.howItWorks[language]} />
          <InfoBlock title={labels.project} text={supplement.projectRole[language]} />
          <InfoBlock title={labels.notes} text={supplement.technicalNotes[language]} />

          <div className="rfid-component-panel__facts" aria-label={labels.notes}>
            <div><span>{labels.meshes}</span><strong>{registry.meshCount}</strong></div>
            <div><span>{labels.triangles}</span><strong>{new Intl.NumberFormat(language).format(registry.triangleCount)}</strong></div>
          </div>

          <section className="rfid-component-panel__related" aria-label={labels.related}>
            <h3>{labels.related}</h3>
            <div>
              {supplement.relatedComponentIds.map((id) => {
                const related = RFID_COMPONENTS.find((item) => item.id === id);
                const metadata = RFID_COMPONENT_REGISTRY.find((item) => item.id === related?.registryId);
                if (!metadata) return null;
                return <button type="button" key={id} onClick={() => onSelect(id)} aria-current={id === componentId ? "true" : undefined}>{lo ? metadata.nameLo : metadata.nameEn}</button>;
              })}
            </div>
          </section>
        </motion.div>
      </AnimatePresence>

      <footer className="rfid-component-panel__footer">
        <button type="button" onClick={onPrevious} aria-label={labels.previous}><ArrowLeft size={15} aria-hidden="true" /><span>{labels.previous}</span></button>
        <button type="button" onClick={onNext} aria-label={labels.next}><span>{labels.next}</span><ArrowRight size={15} aria-hidden="true" /></button>
      </footer>
    </motion.aside>
  );
}

function InfoBlock({ title, text }: { title: string; text: string }) {
  return <section className="rfid-component-panel__block"><h3>{title}</h3><p>{text}</p></section>;
}
