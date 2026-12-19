import Link from "next/link";

const styles = {
  primary: "bg-primary text-white hover:bg-primary-hover",
  secondary: "border border-border bg-surface text-foreground hover:bg-primary-soft",
  danger: "bg-danger text-white hover:bg-danger/90",
};

// Give it an href and it becomes a link that looks like a button.
export function Button({ variant = "primary", className = "", href, type = "button", ...props }) {
  const classes = `inline-flex h-11 items-center justify-center gap-2 rounded-sm px-4 text-sm font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`;

  if (href) {
    return <Link href={href} className={classes} {...props} />;
  }
  return <button type={type} className={classes} {...props} />;
}
