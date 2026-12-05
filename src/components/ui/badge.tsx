import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-[8px] border px-2 py-0.5 text-[12px] font-medium leading-4",
  {
    variants: {
      variant: {
        neutral: "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]",
        accent: "border-[var(--accent-soft)] bg-[var(--accent-soft)] text-[var(--accent)]",
        success: "border-[#bbf7d0] bg-[var(--success-soft)] text-[var(--success)]",
        warning: "border-[#fde68a] bg-[var(--warning-soft)] text-[var(--warning)]",
        danger: "border-[#fecaca] bg-[var(--danger-soft)] text-[var(--danger)]",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}
