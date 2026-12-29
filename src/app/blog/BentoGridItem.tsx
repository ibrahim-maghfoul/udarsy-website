"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface BentoGridItemProps {
  children: ReactNode;
  className?: string;
  direction?: "left" | "right" | "bottom";
  delay?: number;
}

const OFFSETS = {
  left: { x: -36, y: 48 },
  right: { x: 36, y: 48 },
  bottom: { x: 0, y: 56 },
} as const;

export function BentoGridItem({
  children,
  className = "",
  direction = "bottom",
  delay = 0,
}: BentoGridItemProps) {
  const offset = OFFSETS[direction];

  return (
    <motion.li
      className={className}
      initial={{ opacity: 0, x: offset.x, y: offset.y, scale: 0.94 }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.9,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </motion.li>
  );
}
