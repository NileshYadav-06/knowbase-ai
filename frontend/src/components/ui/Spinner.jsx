export function Spinner({ label = "Loading" }) {
  return (
    <div role="status" className="flex items-center justify-center p-10">
      <span className="size-7 animate-spin rounded-full border-2 border-border border-t-primary" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
