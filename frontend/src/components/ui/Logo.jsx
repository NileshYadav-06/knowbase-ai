import Link from "next/link";

// A page with one highlighted line: the idea of the product in one small picture
export function Logo({ href = "/", ...props }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 rounded-sm font-semibold" {...props}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7 shrink-0">
        <rect x="3" y="1" width="18" height="22" rx="3" className="fill-primary" />
        <path d="M7 7h10M7 17h6" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <path d="M7 12h10" strokeWidth="3.5" strokeLinecap="round" className="stroke-evidence" />
      </svg>
      Knowbase AI
    </Link>
  );
}
