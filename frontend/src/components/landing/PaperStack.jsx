"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";

// Two sheets of paper that slide up while the panel scrolls into view.
// Only a picture. Paper stays light in both themes, so it has fixed colors.
export function PaperStack() {
  const ref = useRef(null);
  const wantsLessMotion = useReducedMotion();

  // 0 = the place of the stack enters the screen at the bottom, 1 = all of it is visible
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  // The spring makes the paper follow softly instead of sticking to the mouse wheel
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const y = useTransform(progress, [0, 1], [260, 0]);
  const fan = useTransform(progress, [0.4, 1], [-11, 0]);

  const line = "h-2.5 rounded-full bg-[#DDE4DE]";
  const sheet = "h-96 w-72 rounded-md bg-[#FBFCFA] shadow-window transition-[translate,rotate] duration-500 ease-out";

  return (
    <div ref={ref} aria-hidden="true" className="absolute top-14 right-20 hidden h-96 w-72 lg:block">
      <motion.div style={{ y: wantsLessMotion ? 0 : y }}>
        {/* The second sheet comes out from behind the first one */}
        <motion.div style={{ rotate: wantsLessMotion ? 0 : fan }} className="absolute inset-0">
          <div className={`${sheet} translate-x-10 rotate-8 opacity-70 group-hover:translate-x-14 group-hover:rotate-12`} />
        </motion.div>
        <div className={`${sheet} relative -rotate-3 space-y-4 p-8 group-hover:-rotate-6`}>
          <div className="mb-8 h-4 w-32 rounded-full bg-[#B9C7BD]" />
          <div className={line} />
          <div className={`${line} w-4/5`} />
          <div className="flex items-center gap-3">
            <div className="h-5 flex-1 bg-evidence" />
            <span className="flex size-7 items-center justify-center rounded-full bg-evidence text-xs font-semibold text-on-evidence">
              1
            </span>
          </div>
          <div className="h-5 w-3/5 bg-evidence" />
          <div className={line} />
          <div className={`${line} w-11/12`} />
          <div className={`${line} w-2/3`} />
        </div>
      </motion.div>
    </div>
  );
}
