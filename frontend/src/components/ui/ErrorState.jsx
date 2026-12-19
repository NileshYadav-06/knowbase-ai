import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

// Shown when something could not be loaded
export function ErrorState({ title, text, onRetry }) {
  return (
    <section role="alert" className="rounded-lg border border-border bg-surface px-6 py-10 sm:px-10">
      <Icon name="alert" className="size-7 text-danger" />
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      <p className="mt-1.5 max-w-prose text-muted">{text}</p>
      <Button onClick={onRetry} className="mt-6">
        Try again
      </Button>
    </section>
  );
}
