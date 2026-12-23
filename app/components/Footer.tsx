"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import StoryCat from "./StoryCat";
import { useReveal } from "./useReveal";

export default function Footer() {
  const { language } = useLanguage();
  const isLao = language === "lo";
  const copyReveal = useReveal(0, 16);
  const linksReveal = useReveal(0.08, 14);

  return (
    <>
      <section id="contact" className="v3-section v3-contact" aria-labelledby="v3-contact-title">
        <div className="v3-section-shell v3-contact-grid">
          <motion.div className="v3-contact-copy" {...copyReveal}>
            <p className="v3-eyebrow">{isLao ? "ຕິດຕໍ່" : "Contact"}</p>
            <h2 id="v3-contact-title">
              {isLao ? <>ມາເລີ່ມ<br /><em>ສົນທະນາກັນ.</em></> : <>Let’s start a<br /><em>conversation.</em></>}
            </h2>
            <p>
              {isLao
                ? "ສຳລັບໂອກາດຝຶກງານ ຫຼືຕຳແໜ່ງ junior backend, ສາມາດຕິດຕໍ່ຂ້ອຍໄດ້."
                : "For internship opportunities or junior backend roles, feel free to get in touch."}
            </p>
          </motion.div>

          <motion.address className="v3-contact-links" {...linksReveal}>
            <span className="v3-contact-location">Vientiane, Laos</span>
            <a href="mailto:sikunyaphommavanh@gmail.com">
              sikunyaphommavanh@gmail.com
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <a href="tel:+8562097570974">
              +856 20 97 570 974
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </motion.address>
        </div>
        <StoryCat src="/portfolio/cat-yellow-hood.webp" className="v3-cat-yellow-hood" delay={0.1} />
      </section>

      <footer className="v3-footer v3-section-shell">
        <a href="#home" className="v3-brand-mark" aria-label={isLao ? "ກັບໄປໜ້າຫຼັກ" : "Back to top"}>
          ALIC<span>®</span>
        </a>
        <p>© {new Date().getFullYear()} Sikunya Phommavanh</p>
        <a className="v3-back-to-top" href="#home">
          {isLao ? "ກັບຂຶ້ນເທິງ" : "Back to top"}
          <span aria-hidden="true">↑</span>
        </a>
        <StoryCat src="/portfolio/cat-sleeping.webp" className="v3-cat-sleeping" delay={0.04} />
      </footer>
    </>
  );
}
