import { Icon } from "@/components/ui/Icon";

// Shown when a list has nothing in it yet.
// "children" is the place for a button or extra explanation.
export function EmptyState({ icon, title, text, children }) {
  return (
    <section className="rounded-lg border border-dashed border-border-strong/50 px-6 py-12 sm:px-10">
      <Icon name={icon} className="size-7 text-primary" />
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      <p className="mt-1.5 max-w-prose text-muted">{text}</p>
      {children && <div className="mt-6">{children}</div>}
    </section>
  );
}
