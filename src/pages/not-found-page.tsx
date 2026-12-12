import { Link } from "react-router-dom";
import { IconArrowLeft } from "@tabler/icons-react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/use-document-title";

export function NotFoundPage() {
  useDocumentTitle("Page not found");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-4 py-16 text-center">
      <Logo to="/" imgClassName="h-7" />
      <p className="mt-10 font-mono text-[12px] font-medium uppercase tracking-wider text-[var(--accent)]">
        404
      </p>
      <h1 className="mt-2 text-[28px] font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[32px]">
        Page not found
      </h1>
      <p className="mt-2 max-w-sm text-[14px] text-[var(--text-secondary)]">
        The page you requested does not exist or has moved.
      </p>
      <div className="mt-6 flex items-center gap-2.5">
        <Button asChild variant="secondary">
          <Link to="/">
            <IconArrowLeft className="h-4 w-4" stroke={1.75} aria-hidden="true" />
            Back home
          </Link>
        </Button>
        <Button asChild>
          <Link to="/app/links">Open links</Link>
        </Button>
      </div>
    </div>
  );
}
