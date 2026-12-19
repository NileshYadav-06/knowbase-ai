"use client";

import { motion, useReducedMotion } from "motion/react";

// Moves its content in softly, once, when it is scrolled into view.
// "delay" (in seconds) lets neighbours arrive one after another.
// data-reveal: without JavaScript, layout.jsx makes everything visible.
export function Reveal({ as = "div", delay = 0, children, ...props }) {
  const Element = motion[as];
  // Some people get dizzy from moving things and turn animations off on their device
  const wantsLessMotion = useReducedMotion();

  return (
    <Element
      data-reveal
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={wantsLessMotion ? { duration: 0 } : { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay }}
      {...props}
    >
      {children}
    </Element>
  );
}
