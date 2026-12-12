import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Link2,
  MousePointerClick,
  Plus,
} from "lucide-react";
import type { ShortLink } from "@/api/types";
import { getErrorMessage } from "@/api/errors";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { CreateLinkDialog } from "@/features/links/create-link-dialog";
import { DeleteLinkDialog } from "@/features/links/delete-link-dialog";
import { LinkDetailsDialog } from "@/features/links/link-details-dialog";
import { useDeleteLinkMutation, useLinksQuery } from "@/features/links/use-links";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { SHORT_DOMAIN_HOST } from "@/lib/env";
import { formatShortDate } from "@/lib/utils";

const RECENT_LIMIT = 6;
const TOP_LIMIT = 5;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function getDestinationHost(url: string): string | null {
  if (!url) return null;

  try {
    return new URL(url).hostname.replace(/^www\./i, "");
  } catch {
    return null;
  }
}

function stripProtocol(url: string): string {
  return url.replace(/^https?:\/\//i, "");
}

/* ---------------------------------- Stats --------------------------------- */

type Stat = {
  label: string;
  value: ReactNode;
  hint?: string;
};

function StatStrip({ stats }: { stats: Stat[] }) {
  const gridCols = stats.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";

  return (
    <Card className="overflow-hidden">
      {/* -mr-px / -mb-px hide the outer edge of the cell borders */}
      <dl className={`-mb-px -mr-px grid grid-cols-2 ${gridCols}`}>
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={[
              "border-b border-r border-[var(--border)] p-4 sm:p-5",
              stats.length === 3 && index === 2
                ? "col-span-2 lg:col-span-1"
                : "",
            ].join(" ")}
          >
            <dt className="text-[12px] font-medium text-[var(--text-secondary)]">
              {stat.label}
            </dt>
            <dd className="mt-2 text-[26px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[var(--text-primary)] sm:text-[30px]">
              {stat.value}
            </dd>
            {stat.hint && (
              <p className="mt-2 text-[12px] text-[var(--text-muted)]">
                {stat.hint}
              </p>
            )}
          </div>
        ))}
      </dl>
    </Card>
  );
}

/* ------------------------------ Quick create ------------------------------ */

function QuickCreate({ onSubmit }: { onSubmit: (url: string) => void }) {
  const [value, setValue] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(value.trim());
    setValue("");
  };

  return (
    <Card className="p-4 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-8">
        <div className="lg:w-64 lg:shrink-0">
          <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Shorten a link
          </h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[var(--text-secondary)]">
            <span>
              Goes live on{" "}
              <span className="font-mono text-[var(--text-primary)]">
                {SHORT_DOMAIN_HOST}
              </span>
            </span>
            <Badge variant="success">Active</Badge>
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col gap-2 sm:flex-row"
        >
          <label className="sr-only" htmlFor="quick-create-url">
            Destination URL
          </label>

          <div className="relative flex-1">
            <Link2
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              id="quick-create-url"
              type="text"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="Paste a long URL"
              className="h-11 w-full rounded-[10px] border border-[var(--border)] bg-[var(--bg)] pl-10 pr-3 font-mono text-[14px] text-[var(--text-primary)] outline-none transition-colors placeholder:font-sans placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent-soft)]"
            />
          </div>

          <Button type="submit" className="h-11 px-5">
            <span>Shorten</span>
            <ArrowRight
              className="h-4 w-4"
              strokeWidth={2}
              aria-hidden="true"
            />
          </Button>
        </form>
      </div>
    </Card>
  );
}

/* ------------------------------- Link rows -------------------------------- */

function LinkRow({
  link,
  onInspect,
}: {
  link: ShortLink;
  onInspect: (link: ShortLink) => void;
}) {
  const host = getDestinationHost(link.originalUrl);
  const hasClicks = typeof link.clicks === "number";

  return (
    <li className="flex items-center gap-3 px-4 py-3.5 transition-colors duration-150 hover:bg-[var(--bg)] sm:gap-4 sm:px-5">
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--bg)] text-[13px] font-semibold uppercase text-[var(--text-secondary)]"
      >
        {host ? host[0] : "?"}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <a
            href={link.shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="truncate font-mono text-[14px] font-medium text-[var(--text-primary)] hover:text-[var(--accent)] hover:underline"
          >
            {stripProtocol(link.shortUrl)}
          </a>

          {link.alias && <Badge variant="accent">Custom</Badge>}
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <p className="mt-0.5 truncate text-[12px] text-[var(--text-secondary)]">
              {link.originalUrl ? stripProtocol(link.originalUrl) : "—"}
            </p>
          </TooltipTrigger>

          {link.originalUrl && (
            <TooltipContent>{link.originalUrl}</TooltipContent>
          )}
        </Tooltip>
      </div>

      <div className="hidden w-20 shrink-0 text-right sm:block">
        <p className="text-[14px] font-medium tabular-nums text-[var(--text-primary)]">
          {hasClicks ? (link.clicks ?? 0).toLocaleString() : "—"}
        </p>
        <p className="text-[12px] text-[var(--text-muted)]">clicks</p>
      </div>

      <div className="hidden w-24 shrink-0 text-right text-[12px] text-[var(--text-secondary)] md:block">
        {formatShortDate(link.createdAt)}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <CopyButton value={link.shortUrl} label="Copy" size="sm" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button asChild variant="ghost" size="icon-sm">
              <a
                href={link.shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${link.shortUrl}`}
              >
                <ArrowUpRight
                  className="h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </a>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Open short link</TooltipContent>
        </Tooltip>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onInspect(link)}
        >
          Details
        </Button>
      </div>
    </li>
  );
}

/* -------------------------------- Top links ------------------------------- */

function TopLinks({ links }: { links: ShortLink[] }) {
  const max = Math.max(...links.map((item) => item.clicks ?? 0), 1);

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-[var(--border)] px-4 py-3.5 sm:px-5">
        <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
          Top performing
        </h2>
        <p className="text-[12px] text-[var(--text-secondary)]">
          Ranked by total clicks
        </p>
      </div>

      <ol className="space-y-4 p-4 sm:p-5">
        {links.map((item) => {
          const clicks = item.clicks ?? 0;
          const width = Math.max((clicks / max) * 100, 4);

          return (
            <li key={item.id}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="truncate font-mono text-[13px] text-[var(--text-primary)]">
                  {stripProtocol(item.shortUrl)}
                </span>
                <span className="shrink-0 text-[13px] font-medium tabular-nums text-[var(--text-primary)]">
                  {clicks.toLocaleString()}
                </span>
              </div>

              <div
                className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--bg)]"
                role="presentation"
              >
                <div
                  className="h-full rounded-full bg-[var(--accent)]"
                  style={{ width: `${width}%` }}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

/* ---------------------------------- Page ---------------------------------- */

export function DashboardPage() {
  useDocumentTitle("Dashboard");

  const [searchParams, setSearchParams] = useSearchParams();
  const initialUrlParam = searchParams.get("url") || "";

  const [prefilledUrl, setPrefilledUrl] = useState(initialUrlParam);
  const [createOpen, setCreateOpen] = useState(Boolean(initialUrlParam));
  const [linkToInspect, setLinkToInspect] = useState<ShortLink | null>(null);
  const [linkToDelete, setLinkToDelete] = useState<ShortLink | null>(null);

  useEffect(() => {
    if (searchParams.has("url")) {
      const next = new URLSearchParams(searchParams);
      next.delete("url");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const {
    data: links = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useLinksQuery();

  const deleteMutation = useDeleteLinkMutation();

  const recentLinks = useMemo(() => links.slice(0, RECENT_LIMIT), [links]);

  const customAliasCount = useMemo(
    () => links.filter((item) => Boolean(item.alias)).length,
    [links]
  );

  const linksThisWeek = useMemo(() => {
    const cutoff = Date.now() - WEEK_MS;
    return links.filter((item) => {
      const time = new Date(item.createdAt).getTime();
      return !Number.isNaN(time) && time >= cutoff;
    }).length;
  }, [links]);

  const totalClicks = useMemo(() => {
    const withClicks = links.filter((item) => typeof item.clicks === "number");
    if (withClicks.length === 0) return null;
    return withClicks.reduce((sum, item) => sum + (item.clicks ?? 0), 0);
  }, [links]);

  const topLinks = useMemo(
    () =>
      links
        .filter((item) => (item.clicks ?? 0) > 0)
        .sort((a, b) => (b.clicks ?? 0) - (a.clicks ?? 0))
        .slice(0, TOP_LIMIT),
    [links]
  );

  const stats: Stat[] = [
    {
      label: "Total links",
      value: isLoading ? <Skeleton className="h-7 w-14" /> : links.length,
    },
    {
      label: "Created this week",
      value: isLoading ? <Skeleton className="h-7 w-10" /> : linksThisWeek,
      hint: "Last 7 days",
    },
    {
      label: "Custom aliases",
      value: isLoading ? <Skeleton className="h-7 w-10" /> : customAliasCount,
    },
  ];

  if (totalClicks !== null) {
    stats.push({
      label: "Total clicks",
      value: isLoading ? (
        <Skeleton className="h-7 w-20" />
      ) : (
        totalClicks.toLocaleString()
      ),
    });
  }

  const handleQuickCreate = (url: string) => {
    setPrefilledUrl(url);
    setCreateOpen(true);
  };

  const handleConfirmDelete = (id: string) => {
    deleteMutation.mutate(id, {
      onSettled: () => {
        setLinkToDelete(null);
      },
    });
  };

  const showSidebar = !isLoading && !isError && topLinks.length > 0;

  return (
    <AppShell
      title="Dashboard"
      subtitle="Overview of your short links and recent activity"
      primaryAction={
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          <span>Create link</span>
        </Button>
      }
    >
      <div className="space-y-5 sm:space-y-6">
        <QuickCreate onSubmit={handleQuickCreate} />

        <StatStrip stats={stats} />

        <div
          className={
            showSidebar
              ? "grid items-start gap-5 sm:gap-6 xl:grid-cols-[minmax(0,1fr)_340px]"
              : "grid gap-5 sm:gap-6"
          }
        >
          {/* Recently created links */}
          <section aria-labelledby="recent-links-heading">
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3.5 sm:px-5">
                <div>
                  <h2
                    id="recent-links-heading"
                    className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]"
                  >
                    Recently created
                  </h2>
                  <p className="text-[12px] text-[var(--text-secondary)]">
                    Your latest shortened links
                  </p>
                </div>

                {links.length > 0 && (
                  <Button asChild variant="secondary" size="sm">
                    <Link to="/app/links">
                      <span>View all ({links.length})</span>
                      <ArrowRight
                        className="h-3.5 w-3.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </Link>
                  </Button>
                )}
              </div>

              {isLoading ? (
                <ul className="divide-y divide-[var(--border)]">
                  {[1, 2, 3, 4].map((row) => (
                    <li
                      key={row}
                      className="flex items-center gap-4 px-4 py-3.5 sm:px-5"
                    >
                      <Skeleton className="h-9 w-9 rounded-[10px]" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-44" />
                        <Skeleton className="h-3 w-64 max-w-full" />
                      </div>
                      <Skeleton className="h-8 w-20" />
                    </li>
                  ))}
                </ul>
              ) : isError ? (
                <div className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
                      Couldn’t load your links
                    </h3>
                    <p
                      role="alert"
                      className="mt-1 text-[14px] text-[var(--danger)]"
                    >
                      {getErrorMessage(
                        error,
                        "Check your connection and try again."
                      )}
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="secondary"
                    loading={isFetching}
                    onClick={() => refetch()}
                  >
                    Try again
                  </Button>
                </div>
              ) : recentLinks.length === 0 ? (
                <div className="p-4 sm:p-6">
                  <EmptyState
                    icon={
                      <MousePointerClick
                        className="h-5 w-5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    }
                    title="No links yet"
                    description="Paste a long URL above to create your first short link."
                    action={
                      <Button onClick={() => setCreateOpen(true)}>
                        Create link
                      </Button>
                    }
                  />
                </div>
              ) : (
                <ul className="divide-y divide-[var(--border)]">
                  {recentLinks.map((link) => (
                    <LinkRow
                      key={link.id}
                      link={link}
                      onInspect={setLinkToInspect}
                    />
                  ))}
                </ul>
              )}
            </Card>
          </section>

          {showSidebar && <TopLinks links={topLinks} />}
        </div>
      </div>

      <CreateLinkDialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open);

          if (!open) {
            setPrefilledUrl("");
          }
        }}
        defaultUrl={prefilledUrl}
      />

      <LinkDetailsDialog
        link={linkToInspect}
        onOpenChange={(open) => {
          if (!open) {
            setLinkToInspect(null);
          }
        }}
        onRequestDelete={setLinkToDelete}
      />

      <DeleteLinkDialog
        link={linkToDelete}
        onOpenChange={(open) => {
          if (!open) {
            setLinkToDelete(null);
          }
        }}
        onConfirm={handleConfirmDelete}
        loading={deleteMutation.isPending}
      />
    </AppShell>
  );
}