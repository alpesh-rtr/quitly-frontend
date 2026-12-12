import { useState, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  IconLayoutDashboard,
  IconLink,
  IconLogout,
  IconMenu2,
  IconUser,
  IconX,
} from "@tabler/icons-react";
import { Logo } from "./logo";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/features/auth/use-auth";
import { cn } from "@/lib/utils";

interface AppShellProps {
  title: string;
  subtitle?: string;
  primaryAction?: ReactNode;
  children: ReactNode;
}

const NAV_ITEMS = [
  { to: "/app/dashboard", label: "Dashboard", icon: IconLayoutDashboard },
  { to: "/app/links", label: "All links", icon: IconLink },
  { to: "/app/profile", label: "Account", icon: IconUser },
];

export function AppShell({ title, subtitle, primaryAction, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { user, logout } = useAuth();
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
      <div className="flex h-14 items-center justify-between border-b border-[var(--border)] px-4">
        <Logo to="/app/dashboard" imgClassName="h-6" />
        <span className="rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--text-secondary)]">
          App
        </span>
      </div>

      <div className="px-4 pb-1 pt-4">
        <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
          Workspace
        </p>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 space-y-0.5 px-2.5 pt-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                "flex h-9 items-center gap-2.5 rounded-[var(--radius-control)] px-3 text-[13px] font-medium transition-colors duration-150 ease-out",
                isActive
                  ? "bg-[var(--surface-subtle)] text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)]/60 hover:text-[var(--text-primary)]"
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" stroke={1.75} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}

        <div className="pt-5">
          <p className="px-2 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Resources
          </p>
          <div className="space-y-0.5">
            <Link
              to="/features"
              onClick={() => setMobileOpen(false)}
              className="flex h-8 items-center rounded-[var(--radius-control)] px-3 text-[13px] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)]/60 hover:text-[var(--text-primary)]"
            >
              Features
            </Link>
            <Link
              to="/faqs"
              onClick={() => setMobileOpen(false)}
              className="flex h-8 items-center rounded-[var(--radius-control)] px-3 text-[13px] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)]/60 hover:text-[var(--text-primary)]"
            >
              FAQs
            </Link>
          </div>
        </div>
      </nav>

      <div className="border-t border-[var(--border)] p-3">
        {user?.email && (
          <div className="mb-2 px-2">
            <p className="truncate text-[12px] font-medium text-[var(--text-primary)]">
              {user.email}
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">Personal workspace</p>
          </div>
        )}
        <Separator className={user?.email ? "mb-2" : "hidden"} />
        <button
          type="button"
          disabled={signingOut}
          onClick={handleSignOut}
          className="flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[var(--radius-control)] px-2.5 text-[13px] font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] disabled:opacity-50"
        >
          <IconLogout className="h-4 w-4 shrink-0" stroke={1.75} aria-hidden="true" />
          <span>{signingOut ? "Signing out..." : "Sign out"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[14px] text-[var(--text-primary)]">
      {/* Desktop sidebar */}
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
            className="fixed inset-0 bg-[#09090b]/40 backdrop-blur-[2px] transition-opacity duration-150"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[264px] border-r border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-popover)]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
            >
              <IconX className="h-4 w-4" stroke={1.75} />
            </button>
            {sidebarBody}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="lg:pl-[240px]">
        <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] lg:hidden"
              >
                <IconMenu2 className="h-4 w-4" stroke={1.75} />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-[16px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-[17px]">
                  {title}
                </h1>
                {subtitle && (
                  <p className="hidden truncate text-[12px] text-[var(--text-muted)] sm:block">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            {primaryAction && <div className="shrink-0">{primaryAction}</div>}
          </div>
        </header>

        <main className="mx-auto max-w-[1120px] px-4 pb-24 pt-6 sm:px-6 sm:py-8 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile workspace navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid h-16 max-w-md grid-cols-3 px-2">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center justify-center gap-1 rounded-[var(--radius-control)] text-[11px] font-medium transition-colors duration-150",
                  isActive
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )
              }
            >
              <Icon className="h-4 w-4" stroke={1.75} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
