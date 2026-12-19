import Link from "next/link";
import { Reveal } from "@/components/landing/Reveal";
import { Icon } from "@/components/ui/Icon";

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

export function Faq() {
  return (
    <section id="faq" className="grid gap-10 border-t border-border py-20 lg:grid-cols-[2fr_3fr] lg:gap-16">
      {/* On wide screens the heading stays visible next to the questions */}
      <Reveal className="lg:sticky lg:top-12 lg:self-start">
        <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl">Good to know before you start</h2>
        <p className="mt-5 max-w-sm text-lg text-muted">
          Want to know exactly what is stored, and what Google gets to see?
        </p>
        <Link
          href="/privacy"
          className="mt-5 inline-flex items-center gap-2 rounded-sm font-medium text-primary hover:text-primary-hover"
        >
          Read the privacy page
          <Icon name="arrow" className="size-4" />
        </Link>
      </Reveal>

      {/* <details> opens and closes without any JavaScript. Because all of them
          have the same name, the browser keeps only one open. */}
      <Reveal className="space-y-3" delay={0.15}>
        {questions.map((item, index) => (
          <details
            key={item.question}
            name="faq"
            open={index === 0}
            className="faq-item group rounded-lg border border-border bg-surface transition-colors open:border-primary/50 open:shadow-card hover:border-primary/50"
          >
            <summary className="flex list-none items-center justify-between gap-4 rounded-lg px-5 py-4 text-lg font-medium sm:px-7 sm:py-5 [&::-webkit-details-marker]:hidden">
              {item.question}
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-hover transition group-open:rotate-45 group-open:bg-primary group-open:text-on-solid">
                <Icon name="plus" className="size-4" />
              </span>
            </summary>
            <p className="max-w-prose px-5 pb-6 text-muted sm:px-7">{item.answer}</p>
          </details>
        ))}
      </Reveal>
    </section>
  );
}
