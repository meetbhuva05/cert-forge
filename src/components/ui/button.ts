type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-on-accent hover:bg-accent-hover border border-transparent shadow-sm hover:shadow-md",
  secondary: "bg-surface text-fg border border-line-strong/60 hover:bg-subtle",
  ghost: "text-fg border border-transparent hover:bg-subtle",
  danger: "bg-surface text-bad border border-bad/50 hover:bg-bad-soft",
};
const sizes: Record<Size, string> = {
  sm: "min-h-9 px-3 text-sm",
  md: "min-h-10 px-4 text-sm",
  lg: "min-h-12 px-5 text-base",
};

export function button(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all active:translate-y-px disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${extra}`;
}
