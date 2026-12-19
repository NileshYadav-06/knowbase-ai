import Link from "next/link";

const styles = {
  primary: "bg-primary text-on-solid hover:bg-primary-hover",
  secondary: "border border-border bg-surface text-foreground hover:bg-primary-soft",
  // These two are for the dark green panel on the landing page
  light: "bg-on-deep text-deep hover:bg-white",
  outline: "border border-on-deep/40 text-on-deep hover:bg-on-deep/10",
  danger: "bg-danger-solid text-white hover:bg-danger-solid/85",
};

const shapes = {
  normal: "h-11 rounded-sm px-4",
  // For the public pages
  pill: "h-12 rounded-full px-6",
};

// Give it an href and it becomes a link that looks like a button.
export function Button({ variant = "primary", shape = "normal", className = "", href, type = "button", ...props }) {
  const classes = `inline-flex items-center justify-center gap-2 text-sm font-medium whitespace-nowrap transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 ${shapes[shape]} ${styles[variant]} ${className}`;

  if (href) {
    return <Link href={href} className={classes} {...props} />;
  }
  return <button type={type} className={classes} {...props} />;
}
