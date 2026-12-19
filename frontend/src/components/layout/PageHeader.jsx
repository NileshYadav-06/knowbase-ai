// The title at the top of a page. Buttons go in "children".
export function PageHeader({ title, text, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold tracking-tight wrap-anywhere">{title}</h1>
        {text && <p className="mt-1.5 text-muted">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}
