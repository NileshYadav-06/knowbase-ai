"use client";

import { useState } from "react";

// A small working example of the main idea: every claim in an answer has a
// number, and the number opens the page it came from.
// The handbook is made up, and the caption says so.
const sources = [
  {
    page: 12,
    heading: "Paid leave",
    before: "This section applies to everyone with a permanent contract. ",
    evidence: "Full-time employees receive 24 days of paid leave in each calendar year.",
    after:
      " Part-time employees receive a share of this based on their weekly hours. Public holidays are not counted as leave.",
  },
  {
    page: 13,
    heading: "Unused leave",
    before: "Please plan your leave early, so your team can arrange cover. ",
    evidence: "Up to 5 unused days may be moved to the next year and must be taken before 31 March.",
    after: " Days that are not taken by then expire. Managers can approve exceptions after a long illness.",
  },
];

export function EvidenceDemo() {
  const [selected, setSelected] = useState(0);
  const source = sources[selected];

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
        className={`relative mx-0.5 inline-flex size-6 items-center justify-center rounded-full align-text-bottom text-xs font-semibold transition-colors after:absolute after:-inset-2.5 ${
          isSelected ? "bg-evidence" : "bg-primary-soft text-primary-hover hover:bg-evidence"
        }`}
      >
        {index + 1}
      </button>
    );
  }

  return (
    <figure>
      <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-card lg:grid lg:grid-cols-2">
        <div className="p-6 sm:p-10">
          <p className="ml-auto w-fit max-w-sm rounded-md bg-primary-soft px-4 py-3">
            How much paid leave do I get, and can I keep unused days?
          </p>
          <p className="mt-8 text-lg leading-relaxed">
            Full-time employees get 24 days of paid leave a year. {renderCitation(0)} You can move up to 5
            unused days into the next year, but you have to take them before 31 March. {renderCitation(1)}
          </p>
        </div>

        {/* aria-live: screen readers read the new page text after a click */}
        <div aria-live="polite" className="border-t border-border bg-background px-4 pt-6 sm:px-10 sm:pt-10 lg:border-t-0 lg:border-l">
          <div className="min-h-80 rounded-t-sm border border-b-0 border-border bg-surface px-6 py-7 font-serif shadow-card sm:px-9">
            <div className="flex justify-between gap-4 text-sm text-muted">
              <span>Employee handbook</span>
              <span>Page {source.page}</span>
            </div>
            <p className="mt-6 text-xl font-semibold">{source.heading}</p>
            <p className="mt-3 leading-loose">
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
      <figcaption className="mt-4 text-sm text-muted">
        An example with a made-up handbook. Select number 1 or 2 to see where each sentence comes from.
      </figcaption>
    </figure>
  );
}
