import { Link } from "react-router-dom";
import { Logo } from "./logo";
import { useAuth } from "@/features/auth/use-auth";
import { SHORT_DOMAIN_HOST } from "@/lib/env";
import { cn } from "@/lib/utils";

export function MarketingFooter() {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-[1120px] px-4 py-12 sm:px-6 sm:py-16">
        <div
          className={cn(
            "grid grid-cols-1 gap-10 sm:grid-cols-2",
            isAuthenticated ? "lg:grid-cols-[2fr_1fr_1fr]" : "lg:grid-cols-[2fr_1fr_1fr_1fr]"
          )}
        >
          <div>
            <Logo to="/" imgClassName="h-6" />
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-[var(--text-secondary)]">
              Short links, custom aliases, and predictable link management on{" "}
              <span className="font-mono text-[var(--text-primary)]">{SHORT_DOMAIN_HOST}</span>.
            </p>
          </div>

          <div>
            <h3 className="text-[12px] font-semibold text-[var(--text-primary)]">Product</h3>
            <ul className="mt-3 space-y-2.5 text-[13px]">
              <li>
                <Link
                  to="/"
                  className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/features"
                  className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  Features
                </Link>
              </li>
              <li>
                <Link
                  to="/faqs"
                  className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  FAQs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-semibold text-[var(--text-primary)]">Workspace</h3>
            <ul className="mt-3 space-y-2.5 text-[13px]">
              <li>
                <Link
                  to="/app/dashboard"
                  className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/app/links"
                  className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  All links
                </Link>
              </li>
              <li>
                <Link
                  to="/app/profile"
                  className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  Account
                </Link>
              </li>
            </ul>
          </div>

          {!isAuthenticated && (
            <div>
              <h3 className="text-[12px] font-semibold text-[var(--text-primary)]">Access</h3>
              <ul className="mt-3 space-y-2.5 text-[13px]">
                <li>
                  <Link
                    to="/sign-in"
                    className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link
                    to="/sign-up"
                    className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    Create account
                  </Link>
                </li>
                <li>
                  <Link
                    to="/forgot-password"
                    className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    Reset password
                  </Link>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
