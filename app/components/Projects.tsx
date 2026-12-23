"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CarFront, LockKeyhole, Utensils } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useMotionPreferences } from "../context/MotionContext";
import StoryCat from "./StoryCat";
import { useReveal } from "./useReveal";

const projects = [
  {
    key: "restaurant",
    title: "Restaurant Web Application",
    category: "WEB APP",
    description: {
      en: "A restaurant management web application using Node.js and PostgreSQL, with a focus on backend logic and practical workflows.",
      lo: "ເວັບແອັບຈັດການຮ້ານອາຫານທີ່ໃຊ້ Node.js ແລະ PostgreSQL ໂດຍເນັ້ນ backend logic ແລະ workflow ທີ່ໃຊ້ງານໄດ້ຈິງ.",
    },
    technologies: ["Node.js", "PostgreSQL", "GitHub"],
  },
  {
    key: "lock",
    title: "RFID Door Lock",
    category: "HARDWARE / RFID",
    description: {
      en: "An Arduino access-control system using RFID card registration, verification, and door unlocking.",
      lo: "ລະບົບຄວບຄຸມການເຂົ້າອອກດ້ວຍ Arduino ແລະ RFID ສຳລັບລົງທະບຽນ, ກວດສອບ ແລະປົດລັອກປະຕູ.",
    },
    technologies: ["Arduino", "RFID", "Access control"],
  },
  {
    key: "car",
    title: "Bluetooth RC Car",
    category: "ROBOTICS / BLUETOOTH",
    description: {
      en: "A remote-controlled vehicle powered by Arduino and paired with a Bluetooth module and mobile app.",
      lo: "ລົດບັງຄັບທີ່ໃຊ້ Arduino ເຊື່ອມຕໍ່ກັບ Bluetooth module ແລະ mobile app.",
    },
    technologies: ["Arduino", "Bluetooth", "Mobile app"],
  },
] as const;

export default function Projects() {
  const { language } = useLanguage();
  const { shouldAnimate } = useMotionPreferences();
  const prefersReducedMotion = useReducedMotion();
  const animate = shouldAnimate && !prefersReducedMotion;
  const headingReveal = useReveal(0, 16);
  const isLao = language === "lo";

  return (
    <section id="work" className="v3-section v3-projects" aria-labelledby="v3-projects-title">
      <div className="v3-section-shell">
        <motion.div className="v3-section-heading" {...headingReveal}>
          <p className="v3-eyebrow">{isLao ? "ຜົນງານທີ່ເລືອກ" : "Selected projects"}</p>
          <h2 id="v3-projects-title">
            {isLao ? <>ຈາກແນວຄິດສູ່<br /><em>ລະບົບທີ່ໃຊ້ງານໄດ້</em></> : <>From ideas to <em>useful systems</em>.</>}
          </h2>
          <p>
            {isLao
              ? "ຜົນງານດ້ານ web development ແລະ connected devices."
              : "Academic and personal work across web development and connected devices."}
          </p>
        </motion.div>

        <div className="v3-project-grid">
          {projects.map((project, index) => (
            <motion.article
              key={project.key}
              className="v3-project-card"
              initial={animate ? { opacity: 0, y: 18 } : false}
              whileInView={animate ? { opacity: 1, y: 0 } : undefined}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.46, delay: Math.min(index * 0.055, 0.11), ease: [0.16, 1, 0.3, 1] }}
            >
              <div className={`v3-project-cover v3-cover-${project.key}`} aria-hidden="true">
                {project.key === "restaurant" && (
                  <>
                    <span className="v3-cover-table">Table<br />for two.</span>
                    <span className="v3-cover-plate"><Utensils size={30} strokeWidth={1.2} /></span>
                  </>
                )}
                {project.key === "lock" && (
                  <span className="v3-cover-lock-panel">
                    <LockKeyhole size={42} strokeWidth={1.45} />
                    <strong>RFID</strong>
                    <small>ACCESS CONTROL</small>
                  </span>
                )}
                {project.key === "car" && (
                  <>
                    <span className="v3-cover-car-title">RC <i>{"// DRIVE"}</i></span>
                    <CarFront className="v3-cover-car-icon" size={96} strokeWidth={1.3} />
                  </>
                )}
              </div>
              <div className="v3-project-info">
                <div className="v3-project-meta">
                  <span>{project.category}</span>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </div>
                <h3>{project.title}</h3>
                <p>{project.description[isLao ? "lo" : "en"]}</p>
                <ul className="v3-project-tags" aria-label={isLao ? "ເຕັກໂນໂລຊີ" : "Technologies"}>
                  {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
                </ul>
              </div>
            </motion.article>
          ))}
        </div>
        <p className="v3-project-note">
          {isLao
            ? "ຮູບປະກອບໂຄງການເປັນພາບສະໄຕລ໌ປະກອບ; ບໍ່ມີຮູບພາບໜ້າຈໍໂຄງການຈິງຢູ່ໃນ repository."
            : "The cover art is illustrative; no verified project screenshots are in the repository."}
        </p>
      </div>
      <StoryCat src="/portfolio/cat-blep.webp" className="v3-cat-blep" delay={0.08} />
    </section>
  );
}
