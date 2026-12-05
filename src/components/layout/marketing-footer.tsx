import { Link } from "react-router-dom";
import { Logo } from "./logo";

export function MarketingFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-[1120px] px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Logo to="/" />
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-[var(--text-secondary)]">
              Short links without the clutter. Create, customize, and manage every link in one calm workspace.
            </p>
          </div>

          <div>
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Product
            </h3>
            <ul className="mt-4 space-y-3 text-[14px]">
              <li>
                <a
                  href="/#features"
                  className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  Features
                </a>
              </li>
              <li>
                <a
                  href="/#how-it-works"
                  className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  How it works
                </a>
              </li>
              <li>
                <a
                  href="/#faq"
                  className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Account
            </h3>
            <ul className="mt-4 space-y-3 text-[14px]">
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
                  Get started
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
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[var(--border)] pt-6 text-[12px] text-[var(--text-secondary)] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Quitly. All rights reserved.</p>
          <p>Built for clear, reliable link sharing.</p>
        </div>
      </div>
    </footer>
  );
}
