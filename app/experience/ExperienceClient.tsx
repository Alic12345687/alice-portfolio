"use client";

import { motion } from "framer-motion";
import { useLanguage } from "../context/LanguageContext";
import { useReveal } from "../components/useReveal";
import { formatEducationPeriod } from "../utils/formatEducationPeriod";
import type { ExperienceItem } from "./page";

interface ExperienceClientProps {
  experiences: ExperienceItem[];
  includeEducation?: boolean;
}

export default function ExperienceClient({
  experiences,
  includeEducation = true,
}: ExperienceClientProps) {
  const { language } = useLanguage();
  const isLao = language === "lo";
  const reveal = useReveal(0, 14);
  const education = experiences.filter((item) => /student/i.test(item.title)).slice(0, 2);

  return (
    <section id="experience" className="v3-section v3-experience" aria-labelledby="v3-experience-title">
      <div className="v3-section-shell">
        <motion.div className="v3-section-heading" {...reveal}>
          <p className="v3-eyebrow">{isLao ? "ປະສົບການ" : "Experience"}</p>
          <h2 id="v3-experience-title">
            {includeEducation
              ? (isLao ? <>ການສຶກສາ ແລະ <em>ປະສົບການ</em></> : <>Education &amp; <em>experience</em></>)
              : (isLao ? <>ກຳລັງຮຽນຮູ້. <em>ກຳລັງສ້າງ.</em></> : <>Always learning. <em>Always building.</em></>)}
          </h2>
        </motion.div>

        {includeEducation && (
          <div className="v3-experience-education">
            {education.map((item, index) => (
              <EducationRecord key={item.id} item={item} index={index} isLao={isLao} />
            ))}
          </div>
        )}

        <motion.aside className="v3-experience-note" {...useReveal(0.08, 12)}>
          <span className="v3-experience-label">{isLao ? "ລາຍລະອຽດທີ່ລໍຢືນຢັນ" : "Details awaiting confirmation"}</span>
          <h3>
            {isLao
              ? "ຂໍ້ມູນການຝຶກງານຍັງບໍ່ຄົບຖ້ວນ"
              : "Internship details need confirmation"}
          </h3>
          <p>
            {isLao
              ? "ແຫຼ່ງຂໍ້ມູນກ່າວເຖິງຕຳແໜ່ງ Backend Developer Intern ຄຽງຄູ່ກັບ Soutsaka Institute of Technology, ແຕ່ບໍ່ມີຊື່ນາຍຈ້າງ ຫຼືໄລຍະຝຶກງານແຍກຕ່າງຫາກທີ່ຢືນຢັນໄດ້. ຈຶ່ງບໍ່ສະແດງຕຳແໜ່ງນີ້ເປັນປະສົບການທີ່ຢືນຢັນແລ້ວ."
              : "The source lists a Backend Developer Intern title alongside Soutsaka Institute of Technology, but gives no separate employer or internship period. The role is not presented as confirmed work experience."}
          </p>
        </motion.aside>
      </div>
    </section>
  );
}

function EducationRecord({ item, index, isLao }: { item: ExperienceItem; index: number; isLao: boolean }) {
  const reveal = useReveal(index * 0.05, 12);
  const isComputerScience = /computer science/i.test(item.title);
  return (
    <motion.article className="v3-experience-record" {...reveal}>
      <div className="v3-experience-meta">
        <span>{formatEducationPeriod(item.period, isLao)}</span>
        <span>{isLao ? "ການສຶກສາ" : "Education"}</span>
      </div>
      <h3>
        {isComputerScience
          ? (isLao ? "ນັກສຶກສາ Computer Science" : "Computer Science Student")
          : (isLao ? "ນັກສຶກສາພາສາອັງກິດ" : "English Language Student")}
      </h3>
      <p className="v3-experience-institution">{item.company}</p>
      <p>
        {isComputerScience
          ? (isLao ? "ສົນໃຈການພັດທະນາ backend, software engineering ແລະການສ້າງລະບົບທີ່ໃຊ້ງານໄດ້ຈິງ." : "Studying Computer Science with interests in backend development, software engineering, and reliable systems.")
          : (isLao ? "ຮຽນພາສາອັງກິດຄວບຄູ່ກັບວຽກດ້ານເຕັກນິກ ເພື່ອພັດທະນາການສື່ສານ ແລະການຮ່ວມມື." : "Studying English alongside technical work to improve communication and collaboration.")}
      </p>
    </motion.article>
  );
}
