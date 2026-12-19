import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

// Set this in frontend/.env.local. Without it the contact link is hidden,
// so visitors never see a link that goes nowhere.
const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm sm:px-6">
        <Logo />
        <nav aria-label="Footer" className="flex gap-6">
          <Link href="/privacy" className="rounded-sm py-2 hover:text-primary">
            Privacy
          </Link>
          {contactEmail && (
            <a href={`mailto:${contactEmail}`} className="rounded-sm py-2 hover:text-primary">
              Contact
            </a>
          )}
        </nav>
      </div>
    </footer>
  );
}
