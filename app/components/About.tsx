"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  CircleDot,
  Gamepad2,
  Goal,
  Lightbulb,
} from "lucide-react";
import { useRef, useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useReveal } from "./useReveal";

const interests = [
  { icon: Gamepad2, en: "Gaming", lo: "ຫຼິ້ນເກມ" },
  { icon: Goal, en: "Football", lo: "ບານເຕະ" },
  { icon: CircleDot, en: "Badminton", lo: "ແບດມິນຕັນ" },
  { icon: BookOpen, en: "Continuous learning", lo: "ຮຽນຮູ້ຢ່າງຕໍ່ເນື່ອງ" },
  { icon: Lightbulb, en: "Problem solving", lo: "ແກ້ໄຂບັນຫາ" },
  { icon: ArrowUpRight, en: "Embracing new challenges", lo: "ກ້າຮັບສິ່ງທ້າທາຍໃໝ່" },
];

export default function About() {
  const { language } = useLanguage();
  const [showSuit, setShowSuit] = useState(false);
  const pointerType = useRef<string>("");
  const prefersReducedMotion = useReducedMotion();
  const copyReveal = useReveal(0, 18);
  const photoReveal = useReveal(0.08, 18);
  const interestsReveal = useReveal(0.04, 18);
  const isLao = language === "lo";

  function toggleFromPointerOrKeyboard() {
    if (pointerType.current !== "mouse") setShowSuit((value) => !value);
    pointerType.current = "";
  }

  return (
    <section id="about" className="v3-section v3-about" aria-labelledby="v3-about-title">
      <div className="v3-section-shell v3-about-grid">
        <motion.div className="v3-about-copy" {...copyReveal}>
          <p className="v3-eyebrow">{isLao ? "ກ່ຽວກັບຂ້ອຍ" : "About me"}</p>
          <h2 id="v3-about-title">
            {isLao ? <>ສົນໃຈວິທີທີ່ລະບົບ<br />ເຮັດວຽກຢູ່ເບື້ອງຫຼັງ.</> : <>Curious about the systems<br />behind the interface.</>}
          </h2>
          <p className="v3-lead">
            {isLao
              ? "ຂ້ອຍກຳລັງຮຽນ Computer Science ຢູ່ Soutsaka Institute of Technology."
              : "I’m studying Computer Science at Soutsaka Institute of Technology."}
          </p>
          <p>
            {isLao
              ? "ຂ້ອຍສົນໃຈການພັດທະນາ backend, software engineering ແລະການສ້າງລະບົບທີ່ໂຄງສ້າງຊັດເຈນ ແລະໃຊ້ງານໄດ້ຈິງ."
              : "I’m interested in backend development, software engineering, and building reliable systems with clear structure and practical functionality."}
          </p>
        </motion.div>

        <motion.figure className="v3-about-photo-wrap" {...photoReveal}>
          <motion.button
            type="button"
            className="v3-portrait-control"
            aria-label={showSuit
              ? (isLao ? "ສະແດງຮູບໃສ່ຊຸດນັກຮຽນ" : "Show the original student portrait")
              : (isLao ? "ສະແດງຮູບໃສ່ຊຸດສູດ" : "Show the black suit portrait")}
            aria-pressed={showSuit}
            animate={{ scale: showSuit && !prefersReducedMotion ? 1.025 : 1 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.4, ease: "easeInOut" }}
            onPointerDown={(event) => { pointerType.current = event.pointerType; }}
            onPointerEnter={(event) => { if (event.pointerType === "mouse") setShowSuit(true); }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") {
                setShowSuit(false);
                pointerType.current = "";
              }
            }}
            onClick={toggleFromPointerOrKeyboard}
          >
            <motion.span
              className="v3-portrait-layer v3-student-portrait-layer"
              initial={false}
              animate={{ opacity: showSuit ? 0 : 1 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.4, ease: "easeInOut" }}
            >
              <Image
                src="/portfolio/alic-portrait.webp"
                alt=""
                fill
                sizes="(max-width: 700px) 76vw, 34vw"
                className="v3-portrait-image"
                unoptimized
                priority={false}
              />
            </motion.span>
            <motion.span
              className="v3-portrait-layer v3-suit-portrait-layer"
              initial={false}
              animate={{ opacity: showSuit ? 1 : 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.4, ease: "easeInOut" }}
              aria-hidden="true"
            >
              <Image
                src="/portfolio/alic-suit.webp"
                alt=""
                fill
                sizes="(max-width: 700px) 76vw, 34vw"
                className="v3-portrait-image"
                loading="lazy"
                unoptimized
              />
            </motion.span>
          </motion.button>
          <figcaption className="v3-photo-caption">Sikunya Phommavanh / ALIC</figcaption>
        </motion.figure>
      </div>

      <motion.div className="v3-section-shell v3-interests" {...interestsReveal}>
        <div className="v3-interests-copy">
          <p className="v3-eyebrow">{isLao ? "ນອກເໜືອຈາກການຂຽນໂຄ້ດ" : "Beyond coding"}</p>
          <h3>{isLao ? "ສິ່ງທີ່ຂ້ອຍມັກ" : "What keeps me curious"}</h3>
          <p>
            {isLao
              ? "ນອກຈາກການຂຽນໂຄ້ດແລ້ວ, ຂ້ອຍມັກຫຼິ້ນເກມ, ຫຼິ້ນບານເຕະ ແລະ ແບດມິນຕັນ, ພ້ອມທັງຮຽນຮູ້ເຕັກໂນໂລຊີໃໝ່ໆ. ຂ້ອຍເປັນຄົນຢາກຮູ້ຢາກເຫັນ, ມັກແກ້ໄຂບັນຫາ ແລະ ຍອມຮັບສິ່ງທ້າທາຍເປັນໂອກາດໃນການຮຽນຮູ້ແລະເຕີບໂຕ."
              : "Beyond coding, I enjoy gaming, playing football and badminton, and exploring new technologies. I am naturally curious, enjoy solving problems, and embrace challenges as opportunities to learn and grow."}
          </p>
        </div>
        <ul className="v3-interest-list" aria-label={isLao ? "ຄວາມສົນໃຈສ່ວນຕົວ" : "Personal interests"}>
          {interests.map(({ icon: Icon, en, lo }, index) => (
            <InterestItem key={en} icon={Icon} en={en} lo={lo} index={index} isLao={isLao} />
          ))}
        </ul>
      </motion.div>
    </section>
  );
}

function InterestItem({
  icon: Icon,
  en,
  lo,
  index,
  isLao,
}: {
  icon: (typeof interests)[number]["icon"];
  en: string;
  lo: string;
  index: number;
  isLao: boolean;
}) {
  const reveal = useReveal(index * 0.035, 8);
  return (
    <motion.li {...reveal}>
      <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
      <span>{isLao ? lo : en}</span>
    </motion.li>
  );
}
