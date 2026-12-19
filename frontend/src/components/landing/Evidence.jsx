"use client";

import { useInView } from "motion/react";
import { useRef } from "react";

// A sentence that gets marked with the highlighter when it is scrolled into view
export function Evidence({ children }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 1, margin: "0px 0px -15% 0px" });

  return (
    <mark ref={ref} className={`py-0.5 ${isInView ? "evidence animate-highlight" : "bg-transparent text-inherit"}`}>
      {children}
    </mark>
  );
}
