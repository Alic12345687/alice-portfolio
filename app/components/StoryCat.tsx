"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useReveal } from "./useReveal";

interface StoryCatProps {
  src: string;
  className: string;
  priority?: boolean;
  delay?: number;
}

export default function StoryCat({ src, className, priority = false, delay = 0 }: StoryCatProps) {
  const reveal = useReveal(delay, 8);
  const initial = reveal.initial === false
    ? false
    : { opacity: 0, y: 8, rotate: -4, scale: 0.96 };

  return (
    <motion.div
      className={className}
      aria-hidden="true"
      initial={initial}
      whileInView={reveal.whileInView ? { opacity: 1, y: 0, rotate: 0, scale: 1 } : undefined}
      viewport={reveal.viewport}
      transition={reveal.transition}
    >
      <Image
        src={src}
        alt=""
        aria-hidden="true"
        width={508}
        height={508}
        className="story-cat-image"
        draggable={false}
        priority={priority}
      />
    </motion.div>
  );
}
