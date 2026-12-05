import { useState, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, Link2, LogOut, Menu, User, X } from "lucide-react";
import { Logo } from "./logo";
import { useAuth } from "@/features/auth/use-auth";
import { cn } from "@/lib/utils";

interface AppShellProps {
  title: string;
  subtitle?: string;
  primaryAction?: ReactNode;
  children: ReactNode;
}

const NAV_ITEMS = [
  { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/links", label: "All links", icon: Link2 },
  { to: "/app/profile", label: "Profile", icon: User },
];

export function AppShell({ title, subtitle, primaryAction, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await logout();
      navigate("/sign-in", { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  const sidebarBody = (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center px-4">
        <Logo to="/app/dashboard" imgClassName="h-7" />
      </div>

      <div className="px-4 pt-3 pb-1">
        <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
          Workspace
        </p>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 space-y-1 px-2.5 pt-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                "flex h-9 items-center gap-2.5 rounded-[8px] px-3 text-[14px] font-medium transition-colors duration-150 ease-out",
                isActive
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg)] hover:text-[var(--text-primary)]"
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-[var(--border)] p-2.5">
        <button
          type="button"
          disabled={signingOut}
          onClick={handleSignOut}
          className="flex h-9 w-full items-center gap-2.5 rounded-[8px] px-3 text-[14px] font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--bg)] hover:text-[var(--text-primary)] disabled:opacity-50"
        >
          <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{signingOut ? "Signing out..." : "Sign out"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[14px] text-[var(--text-primary)]">
      {/* Desktop sidebar (240px) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] border-r border-[var(--border)] bg-[var(--surface)] lg:block">
        {sidebarBody}
      </aside>

      {/* Mobile slide-over sheet */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#0c0a09]/35 transition-opacity duration-150"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[264px] border-r border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-popover)]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
            {sidebarBody}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="lg:pl-[240px]">
        <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--surface)]/95">
          <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] hover:bg-[var(--bg)] lg:hidden"
              >
                <Menu className="h-4 w-4" strokeWidth={1.75} />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-[16px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-[18px]">
                  {title}
                </h1>
                {subtitle && (
                  <p className="hidden truncate text-[12px] text-[var(--text-secondary)] sm:block">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            {primaryAction && <div className="shrink-0">{primaryAction}</div>}
          </div>
        </header>

        <main className="mx-auto max-w-[1120px] px-4 pb-24 pt-5 sm:px-6 sm:py-8 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile-first bottom navigation bar */}
      <nav
        aria-label="Mobile workspace navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[var(--surface)] lg:hidden"
      >
        <div className="mx-auto grid h-16 max-w-md grid-cols-3 px-2">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center justify-center gap-1 rounded-[8px] text-[11px] font-medium transition-colors duration-150",
                  isActive
                    ? "text-[var(--accent)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )
              }
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
