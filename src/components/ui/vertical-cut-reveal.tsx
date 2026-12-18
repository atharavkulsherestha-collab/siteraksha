"use client";

import * as React from "react";
import { motion } from "motion/react";

interface VerticalCutRevealProps {
  children: string;
  className?: string;
  delay?: number;
}

export function VerticalCutReveal({
  children,
  className = "",
  delay = 0,
}: VerticalCutRevealProps) {
  const words = children.split(" ");

  return (
    <span className={`inline-flex flex-wrap justify-center gap-x-[0.26em] ${className}`}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden">
          <motion.span
            className="inline-block"
            initial={{ y: "100%", opacity: 0 }}
            whileInView={{ y: "0%", opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.45,
              delay: delay + idx * 0.04,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
