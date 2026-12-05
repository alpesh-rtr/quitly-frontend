import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/use-auth";

export function MarketingNavbar() {
  const { pathname } = useLocation();
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const menuOpen = openPathname === pathname;
  const { isAuthenticated } = useAuth();

  const setMenuOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    setOpenPathname((prev) => {
      const currentOpen = prev === pathname;
      const target = typeof next === "function" ? next(currentOpen) : next;
      return target ? pathname : null;
    });
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPathname(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/95">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-4 sm:px-6">
        <Logo to="/" />

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <a
            href="/#features"
            className="text-[14px] font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)] rounded-[8px] px-1 py-1"
          >
            Features
          </a>
          <a
            href="/#how-it-works"
            className="text-[14px] font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)] rounded-[8px] px-1 py-1"
          >
            How it works
          </a>
          <a
            href="/#faq"
            className="text-[14px] font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)] rounded-[8px] px-1 py-1"
          >
            FAQ
          </a>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <Button asChild size="sm">
              <Link to="/app/dashboard">Open dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/sign-in">Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/sign-up">Get started</Link>
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] md:hidden"
        >
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <a
              href="/#features"
              onClick={() => setMenuOpen(false)}
              className="rounded-[8px] px-3 py-2.5 text-[15px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg)] hover:text-[var(--text-primary)]"
            >
              Features
            </a>
            <a
              href="/#how-it-works"
              onClick={() => setMenuOpen(false)}
              className="rounded-[8px] px-3 py-2.5 text-[15px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg)] hover:text-[var(--text-primary)]"
            >
              How it works
            </a>
            <a
              href="/#faq"
              onClick={() => setMenuOpen(false)}
              className="rounded-[8px] px-3 py-2.5 text-[15px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg)] hover:text-[var(--text-primary)]"
            >
              FAQ
            </a>
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-[var(--border)] pt-4">
            {isAuthenticated ? (
              <Button asChild>
                <Link to="/app/dashboard">Open dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="secondary">
                  <Link to="/sign-in">Sign in</Link>
                </Button>
                <Button asChild>
                  <Link to="/sign-up">Get started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
