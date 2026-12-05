import type { ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import { Card } from "@/components/ui/card";

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthShell({ title, description, children, footer }: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-4 py-12">
      <div className="w-full max-w-[420px]">
        <div className="mb-8 flex justify-center">
          <Logo to="/" imgClassName="h-8" />
        </div>

        <Card className="p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--text-primary)]">
              {title}
            </h1>
            <p className="mt-1.5 text-[14px] text-[var(--text-secondary)]">{description}</p>
          </div>

          {children}
        </Card>

        {footer && (
          <p className="mt-6 text-center text-[14px] text-[var(--text-secondary)]">{footer}</p>
        )}
      </div>
    </div>
  );
}
