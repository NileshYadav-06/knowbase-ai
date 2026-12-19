import { PaperStack } from "@/components/landing/PaperStack";
import { Reveal } from "@/components/landing/Reveal";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

const facts = ["Free to use", "PDFs up to 20 MB", "Works with a local AI"];

// The dark green panel at the end of the page. It is dark in both themes.
export function CallToAction() {
  return (
    <section className="group relative isolate mb-20 overflow-hidden rounded-lg bg-deep px-6 py-14 text-on-deep sm:px-12 sm:py-20 lg:px-16">
      {/* The same soft shape as at the top of the page */}
      <svg
        viewBox="0 0 1200 400"
        preserveAspectRatio="xMaxYMid slice"
        aria-hidden="true"
        className="absolute inset-0 -z-10 size-full fill-on-deep/6"
      >
        <path d="M620 400C700 230 860 120 1200 90V400Z" />
        <path d="M820 0C860 130 1000 220 1200 240V0Z" />
      </svg>

      <Reveal className="max-w-xl">
        <h2 className="text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.1]">
          Start with a PDF you already have
        </h2>
        <p className="mt-5 max-w-md text-lg text-balance text-on-deep/80">
          Upload it, ask one question, and check the first answer yourself.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/register" variant="light" shape="pill" className="outline-on-deep">
            Get started
            <Icon name="arrow" className="size-4" />
          </Button>
          <Button href="/login" variant="outline" shape="pill" className="outline-on-deep">
            Log in
          </Button>
        </div>
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-on-deep/80">
          {facts.map((fact) => (
            <li key={fact} className="flex items-center gap-2">
              <Icon name="check" className="size-4 text-evidence" />
              {fact}
            </li>
          ))}
        </ul>
      </Reveal>

      <PaperStack />
    </section>
  );
}
