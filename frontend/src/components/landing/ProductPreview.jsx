"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

// A small working copy of the app: every claim in an answer has a number, and
// the number opens the page it came from.
// The handbook is made up, and the caption says so.
const sources = [
  {
    page: 12,
    heading: "Paid leave",
    before: "This section applies to everyone with a permanent contract. ",
    evidence: "Full-time employees receive 24 days of paid leave in each calendar year.",
    after: " Part-time employees receive a share of this based on their weekly hours.",
  },
  {
    page: 13,
    heading: "Unused leave",
    before: "Please plan your leave early, so your team can arrange cover. ",
    evidence: "Up to 5 unused days may be moved to the next year and must be taken before 31 March.",
    after: " Days that are not taken by then expire.",
  },
];

const menu = [
  { label: "Dashboard", icon: "home" },
  { label: "Documents", icon: "file" },
  { label: "Chat", icon: "chat" },
  { label: "Settings", icon: "settings" },
];

export function ProductPreview() {
  const [selected, setSelected] = useState(0);
  const source = sources[selected];

  // The window is tilted by 9 degrees and turns to the front while scrolling
  const { scrollY } = useScroll();
  const tilt = useTransform(scrollY, [0, 350], [9, 0]);
  const wantsLessMotion = useReducedMotion();

  // The round number after a sentence
  function renderCitation(index) {
    const isSelected = index === selected;
    return (
      <button
        type="button"
        onClick={() => setSelected(index)}
        aria-pressed={isSelected}
        aria-label={`Show source ${index + 1}, page ${sources[index].page}`}
        // The invisible "after" area makes the small circle easier to tap
        className={`relative mx-0.5 inline-flex size-6 items-center justify-center rounded-full align-text-bottom text-xs font-semibold transition-colors after:absolute after:-inset-2 ${
          isSelected
            ? "bg-evidence text-on-evidence"
            : "bg-primary-soft text-primary-hover hover:bg-evidence hover:text-on-evidence"
        }`}
      >
        {index + 1}
      </button>
    );
  }

  return (
    <figure>
      {/* The tilt is only used on wide screens (xl). The window also turns to the
          front when someone points at it or uses it with the keyboard. */}
      <motion.div
        style={{ "--tilt": wantsLessMotion ? 9 : tilt }}
        className="flex overflow-hidden rounded-lg border border-border bg-surface shadow-window transition-transform duration-300 ease-out xl:text-sm xl:[transform:perspective(1600px)_rotateY(calc(var(--tilt)*-1deg))_rotateX(calc(var(--tilt)*0.2deg))] xl:focus-within:transform-none xl:hover:transform-none"
      >
        {/* Only a picture of the menu, so it is hidden from screen readers */}
        <div aria-hidden="true" className="hidden w-32 shrink-0 border-r border-border p-2.5 text-xs font-medium lg:block">
          <span className="mb-4 block px-2 pt-1.5 font-semibold">Knowbase AI</span>
          {menu.map((item) => (
            <span
              key={item.label}
              className={`flex h-9 items-center gap-2 rounded-sm px-2 ${
                item.label === "Chat" ? "bg-primary-soft text-primary-hover" : "text-muted"
              }`}
            >
              <Icon name={item.icon} className="size-4" />
              {item.label}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1 md:grid md:grid-cols-2">
          <div className="flex flex-col p-5">
            <p className="ml-auto w-fit max-w-sm rounded-md bg-primary-soft px-4 py-3">
              How much paid leave do I get, and can I keep unused days?
            </p>
            <p className="mt-6 mb-6 leading-loose">
              Full-time employees get 24 days of paid leave a year. {renderCitation(0)} You can move up to 5
              unused days into the next year, but you have to take them before 31 March. {renderCitation(1)}
            </p>
            <Link
              href="/register"
              className="mt-auto flex h-12 items-center justify-between rounded-md border border-border-strong/60 pr-1.5 pl-4 text-muted transition-colors hover:border-primary hover:text-foreground"
            >
              Ask about your own PDF
              <span className="flex size-9 items-center justify-center rounded-sm bg-primary text-on-solid">
                <Icon name="arrow" className="size-4" />
              </span>
            </Link>
          </div>

          {/* aria-live: screen readers read the new page text after a click */}
          <div aria-live="polite" className="border-t border-border bg-background px-5 pt-5 md:border-t-0 md:border-l">
            <div className="min-h-80 rounded-t-sm border border-b-0 border-border bg-surface px-5 py-6 font-serif shadow-card">
              <div className="flex justify-between gap-4 text-xs text-muted">
                <span>Employee handbook</span>
                <span>Page {source.page}</span>
              </div>
              <p className="mt-5 text-lg font-semibold">{source.heading}</p>
              <p className="mt-2 leading-loose">
                {source.before}
                {/* The key makes React create a new element, so the marker animation plays again */}
                <mark key={selected} className="evidence animate-highlight py-0.5">
                  {source.evidence}
                </mark>
                {source.after}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
      <figcaption className="mt-5 text-sm text-muted">
        Try it: select 1 or 2 in the answer. The handbook is a made-up example.
      </figcaption>
    </figure>
  );
}
