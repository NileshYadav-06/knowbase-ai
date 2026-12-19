import { EvidenceDemo } from "@/components/landing/EvidenceDemo";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { Button } from "@/components/ui/Button";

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

export default function LandingPage() {
  return (
    <>
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="pt-12 pb-20 sm:pt-20 sm:pb-28">
          <h1 className="max-w-3xl text-5xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-7xl">
            {/* "block" starts each sentence on its own line, also on phones */}
            <span className="block">Ask your PDFs. </span>
            <span className="block">Check every answer.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">
            Knowbase AI answers questions from the documents you upload, and shows you the sentence and page
            behind each answer.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/register">Get started</Button>
            <Button href="/#how-it-works" variant="secondary">
              See how it works
            </Button>
          </div>
          <div className="mt-14 sm:mt-20">
            <EvidenceDemo />
          </div>
        </section>

        <section id="features" className="grid gap-10 border-t border-border py-20 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Answers you don&apos;t have to take on trust
          </h2>
          <div className="space-y-12">
            <div>
              <h3 className="text-xl font-semibold">It searches by meaning</h3>
              <p className="mt-2 max-w-prose text-muted">
                Ask about holidays and it finds the section on paid leave. You don&apos;t need to guess the
                exact words the document uses.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold">Every source is a real page</h3>
              <p className="mt-2 max-w-prose text-muted">
                Page numbers come from your PDF, never from the AI. Each source opens the passage that was
                used for the answer.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold">It tells you when the answer isn&apos;t there</h3>
              <p className="mt-2 max-w-prose text-muted">
                If your documents don&apos;t cover a question, you get a plain reply instead of a guess:
              </p>
              <p className="mt-4 w-fit max-w-prose rounded-md border border-border bg-surface px-4 py-3">
                I couldn&apos;t find enough information in the selected documents.
              </p>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-t border-border py-20">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">How it works</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title}>
                <span aria-hidden="true" className="font-serif text-5xl text-primary">
                  {index + 1}
                </span>
                <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 max-w-prose text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="use-cases" className="border-t border-border py-20">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">What people can ask</h2>
          <dl className="mt-10 space-y-6">
            {useCases.map((useCase) => (
              <div key={useCase.who} className="grid gap-1 sm:grid-cols-[11rem_1fr] sm:items-baseline">
                <dt className="text-muted">{useCase.who}</dt>
                <dd className="text-xl text-balance sm:text-2xl">{useCase.question}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="faq" className="grid gap-10 border-t border-border py-20 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Questions</h2>
          {/* <details> opens and closes without any JavaScript */}
          <div className="divide-y divide-border">
            {questions.map((item) => (
              <details key={item.question} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <span aria-hidden="true" className="text-2xl leading-none text-primary group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="max-w-prose pb-5 text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-6 border-t border-border py-16">
          <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
            Start with a PDF you already have
          </h2>
          <Button href="/register">Get started</Button>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
