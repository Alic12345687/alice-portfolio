"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useReveal } from "./useReveal";

const awardPost = "https://www.facebook.com/share/p/1NM2NE9jqX/?mibextid=wwXIfr";

export default function Achievements() {
  const { language } = useLanguage();
  const isLao = language === "lo";
  const headingReveal = useReveal(0, 14);
  const cardReveal = useReveal(0.06, 18);

  return (
    <section id="achievements" className="v3-section v3-achievement" aria-labelledby="v3-achievement-title">
      <div className="v3-section-shell">
        <motion.div className="v3-section-heading" {...headingReveal}>
          <p className="v3-eyebrow">{isLao ? "ຜົນສຳເລັດ" : "Achievement"}</p>
          <h2 id="v3-achievement-title">ISF <em>2026</em></h2>
        </motion.div>

        <motion.a
          className="v3-award-card"
          href={awardPost}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={isLao
            ? "ເບິ່ງໂພສລາງວັນອັນດັບ 3 ໃນ Facebook, ເປີດໃນແຖບໃໝ່"
            : "View the Third Place award post on Facebook, opens in a new tab"}
          {...cardReveal}
        >
          <span className="v3-award-image-wrap">
            <Image
              src="/portfolio/scholarship-forum-2026-third-place.webp"
              alt=""
              fill
              sizes="(max-width: 760px) 86vw, 540px"
              className="v3-award-image"
              loading="lazy"
              unoptimized
            />
            <span className="v3-award-image-caption" aria-hidden="true">
              <span>ISF 2026</span>
              <span>{isLao ? "ອັນດັບ 3" : "Third Place"}</span>
            </span>
          </span>
          <span className="v3-award-copy">
            <span className="v3-eyebrow">ISF 2026 / {isLao ? "ລາງວັນ" : "Award"}</span>
            <strong>{isLao ? "ລາງວັນອັນດັບ 3" : "Third Place"}</strong>
            <span className="v3-award-competition">
              {isLao
                ? "ການແຂ່ງຂັນໄມໂຄຣ:ບິດ ສ້າງນະວັດຕະກຳເພື່ອສິ່ງແວດລ້ອມ ໃນງານ ISF 2026."
                : "Micro:bit Environmental Innovation Competition"}
            </span>
            <span className="v3-award-link">
              {isLao ? "ເບິ່ງໂພສໃນ Facebook" : "View event post on Facebook"}
              <ArrowUpRight size={18} strokeWidth={1.8} aria-hidden="true" />
            </span>
          </span>
        </motion.a>
      </div>
    </section>
  );
}
