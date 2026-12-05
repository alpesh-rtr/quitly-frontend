import type * as React from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[12px] border border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center",
        className
      )}
    >
      {icon && (
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-[12px] border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)]">
          {icon}
        </div>
      )}
      <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-[14px] text-[var(--text-secondary)]">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
