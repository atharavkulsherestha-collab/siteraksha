"use client";

import * as React from "react";
import { motion } from "motion/react";

interface TimelineContentProps {
  children: React.ReactNode;
  animationNum?: number;
  className?: string;
  as?: "div" | "section" | "article";
}

export function TimelineContent({
  children,
  animationNum = 0,
  className = "",
  as = "div",
}: TimelineContentProps) {
  const Component =
    as === "section"
      ? motion.section
      : as === "article"
      ? motion.article
      : motion.div;

  return (
    <Component
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.45,
        delay: Math.min(animationNum * 0.08, 0.4),
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </Component>
  );
}
