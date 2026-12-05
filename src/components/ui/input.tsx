import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", error = false, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        aria-invalid={error || undefined}
        className={cn(
          "flex h-10 w-full rounded-[8px] border bg-[var(--surface)] px-3 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-[border-color,box-shadow] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:bg-[var(--surface-subtle)] disabled:opacity-60",
          error
            ? "border-[var(--danger)] focus-visible:outline-[var(--danger)]"
            : "border-[var(--border)] hover:border-[var(--border-strong)] focus:border-[var(--accent)]",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
