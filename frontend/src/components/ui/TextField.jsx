// A label, an input and an optional hint or error message.
export function TextField({ label, name, error, hint, ...inputProps }) {
  const messageId = `${name}-message`;
  const message = error || hint;

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        // These two let screen readers announce the error with the field
        aria-invalid={error ? "true" : undefined}
        aria-describedby={message ? messageId : undefined}
        className={`mt-1.5 h-11 w-full rounded-sm border bg-surface px-3 text-base sm:text-sm ${
          error ? "border-danger" : "border-border-strong"
        }`}
        {...inputProps}
      />
      {message && (
        <p id={messageId} className={`mt-1.5 text-sm ${error ? "text-danger" : "text-muted"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
