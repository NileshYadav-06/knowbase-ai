import { ProductPreview } from "@/components/landing/ProductPreview";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

const highlights = [
  { icon: "file", title: "All PDFs in one place", text: "Upload, search and sort them." },
  { icon: "search", title: "Ask in your own words", text: "It searches by meaning." },
  { icon: "shield", title: "Real sources", text: "See the page behind each answer." },
  { icon: "lock", title: "Local AI if you want", text: "Then nothing is sent away." },
];

// The soft shapes behind the header and the first screen
export function HeroBackground() {
  return (
    <svg
      viewBox="0 0 1440 800"
      preserveAspectRatio="xMaxYMin slice"
      aria-hidden="true"
      className="absolute inset-x-0 top-0 -z-10 h-[50rem] w-full"
    >
      <defs>
        <linearGradient id="hero-shape" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--color-primary)" stopOpacity="0.04" />
          <stop offset="1" stopColor="var(--color-primary)" stopOpacity="0.24" />
        </linearGradient>
      </defs>
      <path d="M1090 0C1050 110 960 170 830 205C980 330 1260 350 1440 560V0Z" fill="url(#hero-shape)" />
      <path d="M1000 215C1110 90 1290 60 1440 130V500C1340 350 1180 250 1000 215Z" fill="url(#hero-shape)" />
    </svg>
  );
}

export function Hero() {
  return (
    <section className="pt-10 pb-16 sm:pt-16">
      <div className="grid items-center gap-14 xl:grid-cols-[1fr_1.3fr] xl:gap-12">
        <div>
          <p className="inline-flex items-center gap-2.5 rounded-full bg-primary-soft px-4 py-2 text-sm">
            <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
            Your personal knowledge workspace
          </p>
          <h1 className="mt-6 text-4xl leading-[1.08] font-semibold tracking-tight sm:text-6xl xl:text-[3.4rem]">
            {/* "block" starts each sentence on its own line, also on phones */}
            <span className="block">Ask your PDFs. </span>
            <span className="block">
              Check <em className="text-primary">every</em> answer.
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            Upload your documents, ask questions in plain English, and see the sentence and page behind each
            answer.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/register" shape="pill">
              Get started
              <Icon name="arrow" className="size-4" />
            </Button>
            <Button href="/#how-it-works" variant="secondary" shape="pill">
              See how it works
            </Button>
          </div>
          <p className="mt-6 flex items-center gap-2 text-sm text-muted">
            <Icon name="lock" className="size-4" />
            Other users can&apos;t open your documents
          </p>
        </div>

        {/* A little wider than the text column on big screens */}
        <div className="2xl:-mr-16">
          <ProductPreview />
        </div>
      </div>

      <ul className="mt-16 grid gap-x-8 gap-y-6 border-t border-border pt-10 sm:grid-cols-2 xl:grid-cols-4">
        {highlights.map((item) => (
          <li key={item.title} className="flex items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-hover">
              <Icon name={item.icon} />
            </span>
            <span>
              <span className="block font-medium">{item.title}</span>
              <span className="block text-sm text-muted">{item.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
