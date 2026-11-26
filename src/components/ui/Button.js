import Link from "next/link";

const VARIANTS = {
  primary: "bg-blue-700 text-white hover:bg-blue-800 focus-visible:outline-blue-700",
  secondary: "bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 focus-visible:outline-slate-500",
  danger: "bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600",
  light: "bg-white text-blue-800 hover:bg-blue-50 focus-visible:outline-white",
  ghost: "border border-white/40 text-white hover:bg-white/10 focus-visible:outline-white",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

// Reusable button; renders a <Link> when `href` is passed.
export default function Button({ variant = "primary", href, className = "", children, ...rest }) {
  const classes = `${base} ${VARIANTS[variant]} ${className}`;
  if (href) {
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}
