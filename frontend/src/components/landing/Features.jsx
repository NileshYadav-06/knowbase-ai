import { Evidence } from "@/components/landing/Evidence";
import { Reveal } from "@/components/landing/Reveal";

const panel = "flex flex-col rounded-lg border border-border bg-surface p-6 sm:p-8";
const question = "w-fit rounded-md bg-primary-soft px-4 py-3";
const page = "rounded-sm border border-border bg-background px-5 py-4 font-serif shadow-card";

// Three promises, each with a small example that shows it
export function Features() {
  return (
    <section id="features" className="py-20">
      <Reveal>
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
          Answers you don&apos;t have to take on trust
        </h2>
      </Reveal>

      <div className="mt-12 grid gap-5 lg:grid-cols-2">
        <Reveal className={`${panel} lg:row-span-2`}>
          <h3 className="text-2xl font-semibold">It searches by meaning</h3>
          <p className="mt-2 max-w-prose text-muted">
            Ask about holidays and it finds the section on paid leave. You don&apos;t need to guess the exact
            words the document uses.
          </p>
          <div className="my-auto pt-10 pb-4">
            <p className={`${question} ml-auto`}>
              How many <strong>holidays</strong> do I get?
            </p>
            {/* The line that connects the question with the passage */}
            <div aria-hidden="true" className="mr-24 ml-auto h-12 w-px bg-border-strong" />
            <div className={page}>
              <p className="text-sm text-muted">Employee handbook, page 2</p>
              <p className="mt-3 text-lg leading-loose">
                <Evidence>
                  Full-time employees receive 24 days of <strong>paid leave</strong> in each calendar year.
                </Evidence>{" "}
                Part-time employees receive a share of this based on their weekly hours.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal className={panel} delay={0.15}>
          <h3 className="text-2xl font-semibold">Every source is a real page</h3>
          <p className="mt-2 max-w-prose text-muted">
            Page numbers come from your PDF, never from the AI. Each source opens the passage that was used for
            the answer.
          </p>
          <div className={`${page} mt-6`}>
            <p className="text-sm text-muted">Coffee machine manual, page 4</p>
            <p className="mt-2">
              <Evidence>
                A blinking orange light means that the machine needs descaling.
              </Evidence>
            </p>
          </div>
        </Reveal>

        <Reveal className={panel}>
          <h3 className="text-2xl font-semibold">It tells you when the answer isn&apos;t there</h3>
          <p className="mt-2 max-w-prose text-muted">
            If your documents don&apos;t cover a question, you get a plain reply instead of a guess.
          </p>
          <p className={`${question} mt-6 ml-auto`}>How much does the coffee machine cost?</p>
          <p className="mt-4">I couldn&apos;t find enough information in the selected documents.</p>
        </Reveal>
      </div>
    </section>
  );
}
