"use client";

import { motion, useReducedMotion } from "framer-motion";
import { GraduationCap } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useMotionPreferences } from "../context/MotionContext";
import { formatEducationPeriod } from "../utils/formatEducationPeriod";
import type { ExperienceItem } from "../page";
import { useReveal } from "./useReveal";

interface EducationJourneyProps {
  experiences: ExperienceItem[];
}

export default function EducationJourney({ experiences }: EducationJourneyProps) {
  const { language } = useLanguage();
  const { shouldAnimate } = useMotionPreferences();
  const prefersReducedMotion = useReducedMotion();
  const isLao = language === "lo";
  const reveal = useReveal(0, 14);
  const animate = shouldAnimate && !prefersReducedMotion;
  const verifiedEducation = experiences.filter((item) => /student/i.test(item.title)).slice(0, 2);

  return (
    <section id="education" className="v3-section v3-education" aria-labelledby="v3-education-title">
      <div className="v3-section-shell">
        <motion.div className="v3-section-heading" {...reveal}>
          <p className="v3-eyebrow">{isLao ? "ການສຶກສາ" : "Education"}</p>
          <h2 id="v3-education-title">
            {isLao ? <>ເສັ້ນທາງ<br /><em>ການຮຽນຮູ້</em></> : <>Education <em>journey</em></>}
          </h2>
        </motion.div>

        <div className="v3-education-path">
          {verifiedEducation.map((item, index) => {
            const isComputerScience = /computer science/i.test(item.title);
            const title = isComputerScience
              ? (isLao ? "ນັກສຶກສາ Computer Science" : "Computer Science Student")
              : (isLao ? "ນັກສຶກສາພາສາອັງກິດ" : "English Language Student");
            const description = isComputerScience
              ? (isLao
                ? "ສຶກສາດ້ານ Computer Science ໂດຍສົນໃຈການພັດທະນາ backend ແລະ software engineering."
                : "Studying Computer Science with interests in backend development and software engineering.")
              : (isLao
                ? "ຮຽນພາສາອັງກິດຄວບຄູ່ກັບການຮຽນດ້ານເຕັກນິກ."
                : "Studying English alongside technical work to improve communication and collaboration.");

            return (
              <motion.article
                key={item.id}
                className={`v3-education-card${index % 2 === 1 ? " is-right" : " is-left"}`}
                initial={animate ? { opacity: 0, y: 16 } : false}
                whileInView={animate ? { opacity: 1, y: 0 } : undefined}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.46, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
              >
                {index === 0 && verifiedEducation.length > 1 && (
                  <svg className="v3-education-connector v3-connector-forward" viewBox="0 0 200 100" aria-hidden="true">
                    <path d="M0 6 C70 6 150 25 194 94 M176 82 L194 94 190 74" />
                  </svg>
                )}
                <div className="v3-education-card-top">
                  <span className="v3-education-icon"><GraduationCap size={20} aria-hidden="true" /></span>
                  <span className="v3-education-period">{formatEducationPeriod(item.period, isLao)}</span>
                </div>
                <h3>{title}</h3>
                <p className="v3-education-institution">{item.company}</p>
                <p>{description}</p>
              </motion.article>
            );
          })}
        </div>
        <p className="v3-education-note">
          {isLao
            ? "ສະແດງສະເພາະຂໍ້ມູນການສຶກສາທີ່ມີການບັນທຶກໄວ້."
            : "Only education details already recorded in the portfolio are shown here."}
        </p>
      </div>
    </section>
  );
}
