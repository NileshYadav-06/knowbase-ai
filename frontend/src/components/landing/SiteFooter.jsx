import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

// Set this in frontend/.env.local. Without it the contact link is hidden,
// so visitors never see a link that goes nowhere.
const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

const groups = [
  {
    title: "Product",
    links: [
      { href: "/#features", label: "Features" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#use-cases", label: "Use cases" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/register", label: "Create an account" },
      { href: "/login", label: "Log in" },
    ],
  },
  {
    title: "About",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "https://github.com/NileshYadav-06/knowbase-ai", label: "Source code" },
      ...(contactEmail ? [{ href: `mailto:${contactEmail}`, label: "Contact" }] : []),
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-12 py-14 lg:grid-cols-[2fr_3fr] lg:gap-16 lg:py-16">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-muted">
              Answers from your own PDFs, with the sentence and page behind each one.
            </p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
            {groups.map((group) => (
              <div key={group.title}>
                <h2 className="font-semibold">{group.title}</h2>
                <ul className="mt-3">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-block rounded-sm py-1.5 text-muted transition-colors hover:text-primary"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-border py-6 text-sm text-muted">
          <p>© {new Date().getFullYear()} Knowbase AI</p>
          <p>AI can make mistakes. Check the highlighted source.</p>
        </div>
      </div>
    </footer>
  );
}
