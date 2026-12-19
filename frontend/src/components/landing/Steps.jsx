"use client";

import { motion, useReducedMotion } from "motion/react";
import { Reveal } from "@/components/landing/Reveal";

const steps = [
  {
    title: "Upload",
    text: "Add a PDF with readable text, up to 20 MB. Knowbase AI reads it page by page.",
  },
  {
    title: "Ask",
    text: "Write a question in your own words, about one document or all of them.",
  },
  {
    title: "Verify",
    text: "Open the numbered sources and read the original sentences on their page.",
  },
];

// Seconds between one step and the next
const PAUSE = 0.45;

export function Steps() {
  const wantsLessMotion = useReducedMotion();

  return (
    <ol className="mt-12 grid gap-10 md:grid-cols-3">
      {steps.map((step, index) => (
        <Reveal as="li" key={step.title} delay={index * PAUSE}>
          <div aria-hidden="true" className="flex items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-semibold text-on-solid">
              {index + 1}
            </span>
            {/* The line grows towards the next step and arrives together with it */}
            {index < steps.length - 1 && (
              <motion.span
                data-reveal
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={wantsLessMotion ? { duration: 0 } : { duration: 0.6, delay: index * PAUSE + 0.2 }}
                className="hidden h-px flex-1 origin-left bg-border-strong md:block"
              />
            )}
          </div>
          <h3 className="mt-5 text-2xl font-semibold">{step.title}</h3>
          <p className="mt-2 max-w-sm text-muted">{step.text}</p>
        </Reveal>
      ))}
    </ol>
  );
}
