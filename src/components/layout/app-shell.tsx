import { useState, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import {
  IconLayoutDashboard,
  IconLink,
  IconMenu2,
  IconUser,
  IconX,
} from "@tabler/icons-react";
import { Logo } from "./logo";
import { useAuth } from "@/features/auth/use-auth";
import { cn } from "@/lib/utils";

interface AppShellProps {
  title: string;
  subtitle?: string;
  primaryAction?: ReactNode;
  children: ReactNode;
}

const WORKSPACE_NAV_ITEMS = [
  { to: "/app/dashboard", label: "Dashboard", icon: IconLayoutDashboard },
  { to: "/app/links", label: "All links", icon: IconLink },
];

const MOBILE_NAV_ITEMS = [
  ...WORKSPACE_NAV_ITEMS,
  { to: "/app/profile", label: "Profile", icon: IconUser },
];

export function AppShell({ title, subtitle, primaryAction, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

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
        {WORKSPACE_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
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
      </nav>

      <div className="border-t border-[var(--border)] p-2.5">
        <NavLink
          to="/app/profile"
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-2.5 rounded-[var(--radius-control)] px-2.5 py-2 transition-colors duration-150 ease-out",
              isActive
                ? "bg-[var(--surface-subtle)] text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)]/60 hover:text-[var(--text-primary)]"
            )
          }
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)]">
            <IconUser className="h-4 w-4" stroke={1.75} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium leading-tight text-[var(--text-primary)]">
              Profile
            </p>
            <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
              {user?.email || "Account details"}
            </p>
          </div>
        </NavLink>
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
              className="absolute right-3 top-3 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--radius-control)] text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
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
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] lg:hidden"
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
          {MOBILE_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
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
