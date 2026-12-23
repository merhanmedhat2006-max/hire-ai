import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const badgeVariants = cva("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", {
  variants: {
    variant: {
      pending: "bg-amber-400/12 text-amber-400 ring-1 ring-inset ring-amber-400/25",
      hired: "bg-emerald-400/12 text-emerald-400 ring-1 ring-inset ring-emerald-400/25",
      paused: "bg-slate-400/12 text-slate-400 ring-1 ring-inset ring-slate-400/25",
      archived: "bg-rose-400/12 text-rose-400 ring-1 ring-inset ring-rose-400/25",
      neutral: "bg-[var(--surface-strong)] text-[var(--text-secondary)]",
      accent: "bg-[var(--accent-soft)] text-[var(--accent)]",
    },
  },
  defaultVariants: { variant: "neutral" },
});

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
