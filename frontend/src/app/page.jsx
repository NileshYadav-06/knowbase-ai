import { Features } from "@/components/landing/Features";
import { Hero, HeroBackground } from "@/components/landing/Hero";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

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

const useCases = [
  { who: "Students", question: "What is the difference between mitosis and meiosis in these notes?" },
  { who: "Developers", question: "How do I refresh an expired access token with this API?" },
  { who: "Researchers", question: "Which of these papers measured sleep quality, and how?" },
  { who: "Professionals", question: "What did the audit report recommend about suppliers?" },
];

const questions = [
  {
    question: "Which files can I use?",
    answer:
      "PDF files with text you can select, up to 20 MB each. Scanned pages and photos of text don't work yet, because there is no text to read in them.",
  },
  {
    question: "Who can see my documents?",
    answer:
      "Only you. Documents and chats belong to your account, and the server checks this on every request.",
  },
  {
    question: "Is my text sent to an AI company?",
    answer:
      "Your files are read and indexed on the computer that runs Knowbase AI. To write an answer, the few passages that match your question can be sent to Google Gemini. You can switch to a local AI model, and then nothing is sent.",
  },
  {
    question: "Can an answer still be wrong?",
    answer:
      "Yes. AI can misread a passage, and that is the reason for the sources. Check the highlighted text before you rely on an answer.",
  },
  {
    question: "Does it cost anything?",
    answer: "No. Knowbase AI uses free and open-source tools, and there are no paid plans.",
  },
];

// All sections have the same width
const container = "mx-auto max-w-7xl px-4 sm:px-6";

export default function LandingPage() {
  return (
    // "isolate" and "overflow-hidden" keep the background shapes behind and inside the page
    <div className="relative isolate overflow-hidden">
      <HeroBackground />
      <SiteHeader />

      <main>
        <div className={container}>
          <Hero />
          <Features />
        </div>

        {/* A colored band with a curved top edge */}
        <section id="how-it-works" className="mt-8">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true" className="block h-10 w-full sm:h-20">
            <path d="M0 80C380 -5 1060 -5 1440 80Z" className="fill-primary-soft" />
          </svg>
          {/* -mt-px: no thin line between the curve and the band */}
          <div className="-mt-px bg-primary-soft pt-8 pb-20">
            <div className={container}>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">How it works</h2>
              <ol className="mt-12 grid gap-10 md:grid-cols-3">
                {steps.map((step, index) => (
                  <li key={step.title}>
                    <div aria-hidden="true" className="flex items-center gap-4">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-semibold text-on-solid">
                        {index + 1}
                      </span>
                      {/* The line to the next step */}
                      {index < steps.length - 1 && <span className="hidden h-px flex-1 bg-border-strong md:block" />}
                    </div>
                    <h3 className="mt-5 text-2xl font-semibold">{step.title}</h3>
                    <p className="mt-2 max-w-sm text-muted">{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <div className={container}>
          <section id="use-cases" className="py-20">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">What people can ask</h2>
            <dl className="mt-12 grid gap-x-8 gap-y-10 md:grid-cols-2">
              {useCases.map((useCase) => (
                <div key={useCase.who}>
                  <dt className="pl-1 font-medium text-primary-hover">{useCase.who}</dt>
                  {/* One square corner makes it look like a message in a chat */}
                  <dd className="mt-2 rounded-lg rounded-tl-none border border-border bg-surface px-6 py-5 text-xl text-pretty shadow-card">
                    {useCase.question}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section id="faq" className="grid gap-10 border-t border-border py-20 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">Questions</h2>
            {/* <details> opens and closes without any JavaScript */}
            <div className="divide-y divide-border">
              {questions.map((item) => (
                <details key={item.question} className="group py-1">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <span aria-hidden="true" className="text-2xl leading-none text-primary transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="max-w-prose pb-5 text-muted">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="mb-20 flex flex-wrap items-center justify-between gap-8 rounded-lg bg-primary-soft px-6 py-12 sm:px-12 sm:py-16">
            <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Start with a PDF you already have
            </h2>
            <Button href="/register" shape="pill">
              Get started
              <Icon name="arrow" className="size-4" />
            </Button>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
