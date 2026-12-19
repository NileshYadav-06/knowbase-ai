import { CallToAction } from "@/components/landing/CallToAction";
import { Faq } from "@/components/landing/Faq";
import { Features } from "@/components/landing/Features";
import { Hero } from "@/components/landing/Hero";
import { HeroBackground } from "@/components/landing/HeroBackground";
import { Reveal } from "@/components/landing/Reveal";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { Steps } from "@/components/landing/Steps";

const useCases = [
  { who: "Students", question: "What is the difference between mitosis and meiosis in these notes?" },
  { who: "Developers", question: "How do I refresh an expired access token with this API?" },
  { who: "Researchers", question: "Which of these papers measured sleep quality, and how?" },
  { who: "Professionals", question: "What did the audit report recommend about suppliers?" },
];

// All sections have the same width
const container = "mx-auto max-w-7xl px-4 sm:px-6";

export default function LandingPage() {
  return (
    // "isolate" and "overflow-clip" keep the background shapes behind and inside the page
    <div className="relative isolate overflow-clip">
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
              <Reveal>
                <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">How it works</h2>
              </Reveal>
              <Steps />
            </div>
          </div>
        </section>

        <div className={container}>
          <section id="use-cases" className="py-20">
            <Reveal>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">What people can ask</h2>
            </Reveal>
            <dl className="mt-12 grid gap-x-8 gap-y-10 md:grid-cols-2">
              {useCases.map((useCase, index) => (
                // The right one of two neighbours comes a moment later
                <Reveal key={useCase.who} delay={(index % 2) * 0.15}>
                  <dt className="pl-1 font-medium text-primary-hover">{useCase.who}</dt>
                  {/* One square corner makes it look like a message in a chat */}
                  <dd className="mt-2 rounded-lg rounded-tl-none border border-border bg-surface px-6 py-5 text-xl text-pretty shadow-card">
                    {useCase.question}
                  </dd>
                </Reveal>
              ))}
            </dl>
          </section>

          <Faq />
          <CallToAction />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
