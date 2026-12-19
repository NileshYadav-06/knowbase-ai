"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

// The soft shapes behind the header and the first screen. They scroll a bit
// slower than the page, which makes them look further away.
export function HeroBackground() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 800], [0, 240]);
  const wantsLessMotion = useReducedMotion();

  return (
    <motion.svg
      viewBox="0 0 1440 800"
      preserveAspectRatio="xMaxYMin slice"
      aria-hidden="true"
      style={{ y: wantsLessMotion ? 0 : y }}
      className="absolute inset-x-0 top-0 -z-10 h-[50rem] w-full"
    >
      <defs>
        <linearGradient id="hero-shape" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--color-primary)" stopOpacity="0.04" />
          <stop offset="1" stopColor="var(--color-primary)" stopOpacity="0.24" />
        </linearGradient>
      </defs>
      <path d="M1090 0C1050 110 960 170 830 205C980 330 1260 350 1440 560V0Z" fill="url(#hero-shape)" />
      <path d="M1000 215C1110 90 1290 60 1440 130V500C1340 350 1180 250 1000 215Z" fill="url(#hero-shape)" />
    </motion.svg>
  );
}
