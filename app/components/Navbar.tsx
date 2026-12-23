"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useMotionPreferences } from "../context/MotionContext";

const navItems = [
  { id: "about", en: "About", lo: "ກ່ຽວກັບ" },
  { id: "education", en: "Education", lo: "ການສຶກສາ" },
  { id: "skills", en: "Skills", lo: "ທັກສະ" },
  { id: "work", en: "Projects", lo: "ຜົນງານ" },
  { id: "achievements", en: "Achievements", lo: "ຜົນສຳເລັດ" },
  { id: "contact", en: "Contact", lo: "ຕິດຕໍ່" },
];

export default function Navbar({
  inert = false,
  "aria-hidden": ariaHidden = false,
}: {
  inert?: boolean;
  "aria-hidden"?: boolean;
}) {
  const { language, toggleLanguage } = useLanguage();
  const { shouldAnimate } = useMotionPreferences();
  const prefersReducedMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const isLao = language === "lo";

  return (
    <header className="v3-nav-header" inert={inert} aria-hidden={ariaHidden}>
      <nav className="v3-nav-shell" aria-label={isLao ? "ເມນູຫຼັກ" : "Main navigation"}>
        <a href="#home" className="v3-brand-mark" aria-label={isLao ? "ALIC ໜ້າຫຼັກ" : "ALIC home"} onClick={() => setMenuOpen(false)}>
          ALIC<span>®</span>
        </a>

        <div className="v3-nav-links">
          {navItems.map((item) => (
            <a key={item.id} href={`#${item.id}`}>
              {isLao ? item.lo : item.en}
            </a>
          ))}
        </div>

        <div className="v3-nav-actions">
          <button
            type="button"
            className="v3-language-toggle"
            onClick={toggleLanguage}
            aria-label={isLao ? "Switch to English" : "ປ່ຽນເປັນພາສາລາວ"}
          >
            <span className={!isLao ? "is-active" : ""}>EN</span>
            <span aria-hidden="true">/</span>
            <span className={isLao ? "is-active" : ""}>ລາວ</span>
          </button>
          <button
            type="button"
            className="v3-menu-toggle"
            aria-label={menuOpen ? (isLao ? "ປິດເມນູ" : "Close menu") : (isLao ? "ເປີດເມນູ" : "Open menu")}
            aria-expanded={menuOpen}
            aria-controls="v3-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="v3-mobile-menu"
            className="v3-mobile-menu"
            initial={{ opacity: 0, y: shouldAnimate && !prefersReducedMotion ? -8 : 0 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: shouldAnimate && !prefersReducedMotion ? -8 : 0 }}
            transition={{ duration: shouldAnimate && !prefersReducedMotion ? 0.18 : 0 }}
          >
            {navItems.map((item) => (
              <a key={item.id} href={`#${item.id}`} onClick={() => setMenuOpen(false)}>
                {isLao ? item.lo : item.en}
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
