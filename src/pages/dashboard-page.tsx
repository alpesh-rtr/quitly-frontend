import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  IconArrowRight,
  IconExternalLink,
  IconLink,
  IconPlus,
  IconRefresh,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import type { ShortLink } from "@/api/types";
import { getErrorMessage, normalizeApiError } from "@/api/errors";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { CreateLinkDialog } from "@/features/links/create-link-dialog";
import { DeleteLinkDialog } from "@/features/links/delete-link-dialog";
import { LinkDetailsDialog } from "@/features/links/link-details-dialog";
import {
  useCreateLinkMutation,
  useDeleteLinkMutation,
  useLinksQuery,
} from "@/features/links/use-links";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { SHORT_DOMAIN_HOST } from "@/lib/env";
import { cn, formatShortDate, normalizeUrlInput } from "@/lib/utils";

const RECENT_LIMIT = 6;
const TOP_LIMIT = 5;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

type DashboardFilter = "all" | "custom" | "auto";

const quickShortenSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "Enter a destination URL.")
    .refine(
      (val) => {
        try {
          const parsed = new URL(normalizeUrlInput(val));
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      },
      { message: "Enter a valid URL starting with http:// or https://." }
    ),
});

type QuickShortenValues = z.infer<typeof quickShortenSchema>;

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

function getCreatedTimestamp(value: string | null): number {
  if (!value) return 0;
  const ts = new Date(value).getTime();
  return Number.isNaN(ts) ? 0 : ts;
}

interface MetricCellProps {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  className?: string;
}

function MetricCell({ label, value, hint, className }: MetricCellProps) {
  return (
    <div className={cn("border-b border-r border-[var(--border)] p-4 sm:p-5", className)}>
      <dt className="text-[12px] font-medium text-[var(--text-secondary)]">{label}</dt>
      <dd className="mt-2 text-[24px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[var(--text-primary)] sm:text-[28px]">
        {value}
      </dd>
      {hint && <div className="mt-2 text-[12px] text-[var(--text-muted)]">{hint}</div>}
    </div>
  );
}

interface RecentLinkRowProps {
  link: ShortLink;
  onInspect: (link: ShortLink) => void;
  onDelete: (link: ShortLink) => void;
}

function RecentLinkRow({ link, onInspect, onDelete }: RecentLinkRowProps) {
  const host = getDestinationHost(link.originalUrl);
  const hasClicks = typeof link.clicks === "number";

  return (
    <li className="flex flex-col justify-between gap-3 px-4 py-3.5 transition-colors duration-150 hover:bg-[var(--surface-subtle)]/45 sm:flex-row sm:items-center sm:px-5">
      <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
        <span
          aria-hidden="true"
          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)] text-[12px] font-semibold uppercase text-[var(--text-secondary)] sm:mt-0"
        >
          {host ? host[0] : "#"}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={link.shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="truncate font-mono text-[13px] font-medium text-[var(--text-primary)] hover:text-[var(--accent)] hover:underline"
            >
              {stripProtocol(link.shortUrl)}
            </a>

            <Badge variant={link.isCustom ? "accent" : "neutral"}>
              {link.isCustom ? "Custom" : "Auto"}
            </Badge>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[var(--text-secondary)]">
            {host && (
              <span className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                {host}
              </span>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="max-w-[240px] truncate font-mono sm:max-w-[360px]">
                  {link.originalUrl ? stripProtocol(link.originalUrl) : "—"}
                </span>
              </TooltipTrigger>
              {link.originalUrl && <TooltipContent>{link.originalUrl}</TooltipContent>}
            </Tooltip>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 pl-12 sm:justify-end sm:pl-0">
        <div className="flex items-center gap-3 text-[12px] text-[var(--text-secondary)] sm:text-right">
          <span className="font-mono tabular-nums text-[var(--text-primary)]">
            {hasClicks ? `${(link.clicks ?? 0).toLocaleString()} clicks` : "—"}
          </span>
          <span className="hidden text-[var(--text-muted)] md:inline">·</span>
          <span className="hidden md:inline">{formatShortDate(link.createdAt)}</span>
        </div>

        <div className="flex items-center gap-1">
          <CopyButton value={link.shortUrl} iconOnly />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button asChild variant="ghost" size="icon-sm">
                <a
                  href={link.shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${link.shortUrl}`}
                >
                  <IconExternalLink className="h-4 w-4" stroke={1.75} aria-hidden="true" />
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

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Delete ${link.shortUrl}`}
                onClick={() => onDelete(link)}
                className="text-[var(--text-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
              >
                <IconTrash className="h-4 w-4" stroke={1.75} aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Delete link</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </li>
  );
}

export function DashboardPage() {
  useDocumentTitle("Dashboard");

  const [searchParams, setSearchParams] = useSearchParams();
  const initialUrlParam = searchParams.get("url") || "";

  const [prefilledUrl, setPrefilledUrl] = useState(initialUrlParam);
  const [createOpen, setCreateOpen] = useState(Boolean(initialUrlParam));
  const [linkToInspect, setLinkToInspect] = useState<ShortLink | null>(null);
  const [linkToDelete, setLinkToDelete] = useState<ShortLink | null>(null);
  const [filter, setFilter] = useState<DashboardFilter>("all");
  const [quickCreatedUrl, setQuickCreatedUrl] = useState<string | null>(null);
  const [quickError, setQuickError] = useState<string | null>(null);
  const [weekCutoff] = useState(() => Date.now() - WEEK_MS);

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

  const createMutation = useCreateLinkMutation();
  const deleteMutation = useDeleteLinkMutation();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<QuickShortenValues>({
    resolver: zodResolver(quickShortenSchema),
    defaultValues: { url: "" },
  });

  const onQuickSubmit = async (values: QuickShortenValues) => {
    setQuickError(null);
    setQuickCreatedUrl(null);
    try {
      const result = await createMutation.mutateAsync({
        url: normalizeUrlInput(values.url),
        alias: null,
      });
      setQuickCreatedUrl(result.shortUrl);
      reset({ url: "" });
    } catch (err) {
      const normalized = normalizeApiError(err, "Unable to create short link.");
      if (normalized.fieldErrors?.url) {
        setError("url", { message: normalized.fieldErrors.url });
      } else {
        setQuickError(normalized.message);
      }
    }
  };

  const sortedLinks = useMemo(() => {
    return links
      .map((item, idx) => ({ item, idx }))
      .sort((a, b) => {
        const diff =
          getCreatedTimestamp(b.item.createdAt) - getCreatedTimestamp(a.item.createdAt);
        return diff !== 0 ? diff : a.idx - b.idx;
      })
      .map((entry) => entry.item);
  }, [links]);

  const counts = useMemo(() => {
    const custom = links.filter((item) => item.isCustom).length;
    return {
      all: links.length,
      custom,
      auto: links.length - custom,
    };
  }, [links]);

  const recentLinks = useMemo(() => {
    const matching = sortedLinks.filter((item) => {
      if (filter === "custom") return item.isCustom;
      if (filter === "auto") return !item.isCustom;
      return true;
    });
    return matching.slice(0, RECENT_LIMIT);
  }, [sortedLinks, filter]);

  const linksThisWeek = useMemo(() => {
    return links.filter((item) => {
      const time = getCreatedTimestamp(item.createdAt);
      return time > 0 && time >= weekCutoff;
    }).length;
  }, [links, weekCutoff]);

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

  const topPerformer = topLinks[0] ?? null;
  const maxTopClicks = topPerformer ? Math.max(topPerformer.clicks ?? 0, 1) : 1;
  const customSharePct =
    counts.all > 0 ? Math.round((counts.custom / counts.all) * 100) : 0;

  const handleConfirmDelete = (code: string) => {
    deleteMutation.mutate(code, {
      onSettled: () => {
        setLinkToDelete(null);
      },
    });
  };

  return (
    <AppShell
      title="Dashboard"
      subtitle="Shorten links, track clicks, and monitor custom vs auto routes"
      primaryAction={
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <IconPlus className="h-4 w-4" stroke={2} aria-hidden="true" />
          <span>Create link</span>
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Quick shorten bar — destination URL only; custom aliases via Create link dialog */}
        <Card className="p-4 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            <div className="lg:w-72 lg:shrink-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                  Quick shorten
                </h2>
                <Badge variant="success">Active</Badge>
              </div>
              <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                Generates an auto short link on{" "}
                <span className="font-mono text-[var(--text-primary)]">
                  {SHORT_DOMAIN_HOST}
                </span>
                .{" "}
                <button
                  type="button"
                  onClick={() => setCreateOpen(true)}
                  className="cursor-pointer font-medium text-[var(--accent)] hover:underline"
                >
                  Use custom alias
                </button>
              </p>
            </div>

            <form
              onSubmit={handleSubmit(onQuickSubmit)}
              className="flex-1"
              noValidate
            >
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <div className="relative min-w-0 flex-1">
                  <label htmlFor="quick-url" className="sr-only">
                    Destination URL
                  </label>
                  <IconLink
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                    stroke={1.75}
                    aria-hidden="true"
                  />
                  <input
                    id="quick-url"
                    type="url"
                    inputMode="url"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="https://example.com/your-long-url"
                    aria-invalid={Boolean(errors.url) || undefined}
                    className={cn(
                      "flex h-10 w-full rounded-[var(--radius-control)] border bg-[var(--bg)] pl-9 pr-3 font-mono text-[13px] text-[var(--text-primary)] shadow-[var(--shadow-subtle)] transition-colors placeholder:font-sans placeholder:text-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]",
                      errors.url
                        ? "border-[var(--danger)] focus-visible:outline-[var(--danger)]"
                        : "border-[var(--border)]"
                    )}
                    {...register("url")}
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  loading={createMutation.isPending}
                  className="shrink-0"
                >
                  <span>{createMutation.isPending ? "Shortening..." : "Shorten"}</span>
                  {!createMutation.isPending && (
                    <IconArrowRight className="h-4 w-4" stroke={2} aria-hidden="true" />
                  )}
                </Button>
              </div>

              {(errors.url || quickError) && (
                <div role="alert" className="mt-2 space-y-1 text-[12px] text-[var(--danger)]">
                  {errors.url && <p>{errors.url.message}</p>}
                  {quickError && <p>{quickError}</p>}
                </div>
              )}
            </form>
          </div>

          {quickCreatedUrl && (
            <div
              aria-live="polite"
              className="mt-4 flex flex-col justify-between gap-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Auto link created
                </p>
                <a
                  href={quickCreatedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 block truncate font-mono text-[13px] font-medium text-[var(--accent)] hover:underline"
                >
                  {quickCreatedUrl}
                </a>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <CopyButton value={quickCreatedUrl} label="Copy" size="sm" />
                <Button asChild variant="secondary" size="sm">
                  <a href={quickCreatedUrl} target="_blank" rel="noopener noreferrer">
                    Open
                    <IconExternalLink className="h-3.5 w-3.5" stroke={1.75} aria-hidden="true" />
                  </a>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Dismiss created link"
                  onClick={() => setQuickCreatedUrl(null)}
                >
                  <IconX className="h-4 w-4" stroke={1.75} aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Unified workspace metrics strip */}
        <Card className="overflow-hidden">
          <dl className="-mb-px -mr-px grid grid-cols-2 lg:grid-cols-4">
            <MetricCell
              label="Total links"
              value={isLoading ? <Skeleton className="h-7 w-14" /> : counts.all.toLocaleString()}
              hint={
                isLoading
                  ? "Loading..."
                  : `${linksThisWeek.toLocaleString()} created in last 7 days`
              }
            />

            <MetricCell
              label="Total clicks"
              value={
                isLoading ? (
                  <Skeleton className="h-7 w-16" />
                ) : totalClicks !== null ? (
                  totalClicks.toLocaleString()
                ) : (
                  "—"
                )
              }
              hint={
                isLoading
                  ? "Loading..."
                  : totalClicks !== null && counts.all > 0
                    ? `${Math.round(totalClicks / counts.all).toLocaleString()} avg per link`
                    : "Redirects tracked automatically"
              }
            />

            <MetricCell
              label="Link mix"
              value={
                isLoading ? (
                  <Skeleton className="h-7 w-24" />
                ) : (
                  <span className="flex items-baseline gap-2 text-[20px] sm:text-[22px]">
                    <span>{counts.custom}</span>
                    <span className="text-[12px] font-normal text-[var(--text-muted)]">custom</span>
                    <span className="text-[var(--text-muted)]">/</span>
                    <span>{counts.auto}</span>
                    <span className="text-[12px] font-normal text-[var(--text-muted)]">auto</span>
                  </span>
                )
              }
              hint={
                <div className="mt-1 space-y-1">
                  <div
                    className="flex h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]"
                    role="presentation"
                  >
                    <div
                      className="h-full bg-[var(--accent)] transition-all duration-300"
                      style={{ width: `${customSharePct}%` }}
                    />
                  </div>
                </div>
              }
            />

            <MetricCell
              label="Top link"
              value={
                isLoading ? (
                  <Skeleton className="h-7 w-24" />
                ) : topPerformer ? (
                  <button
                    type="button"
                    onClick={() => setLinkToInspect(topPerformer)}
                    className="max-w-full cursor-pointer truncate font-mono text-[18px] font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] hover:underline sm:text-[20px]"
                  >
                    /{topPerformer.code}
                  </button>
                ) : (
                  "—"
                )
              }
              hint={
                isLoading
                  ? "Loading..."
                  : topPerformer
                    ? `${(topPerformer.clicks ?? 0).toLocaleString()} clicks · ${
                        topPerformer.isCustom ? "Custom" : "Auto"
                      }`
                    : "No clicks recorded yet"
              }
            />
          </dl>
        </Card>

        {/* Main workspace grid */}
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          {/* Recent links */}
          <section aria-labelledby="recent-links-heading">
            <Card className="overflow-hidden">
              <div className="flex flex-col gap-3 border-b border-[var(--border)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div>
                  <h2
                    id="recent-links-heading"
                    className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]"
                  >
                    Recent links
                  </h2>
                  <p className="text-[12px] text-[var(--text-secondary)]">
                    Latest custom-alias and auto-generated links
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Tabs
                    value={filter}
                    onValueChange={(value) => setFilter(value as DashboardFilter)}
                    className="w-auto"
                  >
                    <TabsList>
                      <TabsTrigger value="all">
                        <span>All</span>
                        <span className="font-mono text-[11px] opacity-70">{counts.all}</span>
                      </TabsTrigger>
                      <TabsTrigger value="custom">
                        <span>Custom</span>
                        <span className="font-mono text-[11px] opacity-70">{counts.custom}</span>
                      </TabsTrigger>
                      <TabsTrigger value="auto">
                        <span>Auto</span>
                        <span className="font-mono text-[11px] opacity-70">{counts.auto}</span>
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="secondary"
                        size="icon-sm"
                        aria-label="Refresh links"
                        onClick={() => void refetch()}
                        disabled={isFetching}
                      >
                        <IconRefresh
                          className={cn("h-4 w-4", isFetching && "animate-spin")}
                          stroke={1.75}
                          aria-hidden="true"
                        />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Refresh links</TooltipContent>
                  </Tooltip>

                  {links.length > 0 && (
                    <Button asChild variant="secondary" size="sm">
                      <Link to="/app/links">View all</Link>
                    </Button>
                  )}
                </div>
              </div>

              {isLoading ? (
                <ul className="divide-y divide-[var(--border)]">
                  {[1, 2, 3, 4].map((row) => (
                    <li key={row} className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
                      <Skeleton className="h-9 w-9 rounded-[var(--radius-control)]" />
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
                      Unable to load recent links
                    </h3>
                    <p role="alert" className="mt-1 text-[13px] text-[var(--danger)]">
                      {getErrorMessage(error, "Please check your connection and try again.")}
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    loading={isFetching}
                    onClick={() => refetch()}
                  >
                    Try again
                  </Button>
                </div>
              ) : links.length === 0 ? (
                <div className="p-4 sm:p-6">
                  <EmptyState
                    title="No links created yet"
                    description="Paste a long URL above to create an auto short link, or click Create link to set a custom alias."
                    action={<Button onClick={() => setCreateOpen(true)}>Create link</Button>}
                  />
                </div>
              ) : recentLinks.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-[14px] font-medium text-[var(--text-primary)]">
                    No {filter === "custom" ? "custom-alias" : "auto-generated"} links yet
                  </p>
                  <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                    {filter === "custom"
                      ? "Create a link with a custom alias to see it listed here."
                      : "Use Quick shorten above to generate an automatic short code."}
                  </p>
                  <div className="mt-4 flex justify-center gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setFilter("all")}
                    >
                      Show all links
                    </Button>
                    {filter === "custom" && (
                      <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
                        Create custom link
                      </Button>
                    )}
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-[var(--border)]">
                  {recentLinks.map((link) => (
                    <RecentLinkRow
                      key={link.id}
                      link={link}
                      onInspect={setLinkToInspect}
                      onDelete={setLinkToDelete}
                    />
                  ))}
                </ul>
              )}
            </Card>
          </section>

          {/* Right rail: Top performing + Domain info */}
          <aside className="space-y-6">
            <Card className="overflow-hidden">
              <div className="border-b border-[var(--border)] px-4 py-3.5 sm:px-5">
                <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                  Top performing
                </h2>
                <p className="text-[12px] text-[var(--text-secondary)]">
                  Most clicked links in your workspace
                </p>
              </div>

              {isLoading ? (
                <div className="space-y-4 p-4 sm:p-5">
                  {[1, 2, 3].map((row) => (
                    <div key={row} className="space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-1.5 w-3/4" />
                    </div>
                  ))}
                </div>
              ) : topLinks.length === 0 ? (
                <div className="p-5 text-center">
                  <p className="text-[13px] font-medium text-[var(--text-primary)]">
                    No click activity yet
                  </p>
                  <p className="mt-1 text-[12px] text-[var(--text-secondary)]">
                    Once visitors open your short links, top performers appear here.
                  </p>
                </div>
              ) : (
                <ol className="space-y-3.5 p-4 sm:p-5">
                  {topLinks.map((item) => {
                    const clicks = item.clicks ?? 0;
                    const width = Math.max((clicks / maxTopClicks) * 100, 6);

                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => setLinkToInspect(item)}
                          className="group w-full cursor-pointer text-left"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-1.5">
                              <span className="truncate font-mono text-[13px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] group-hover:underline">
                                /{item.code}
                              </span>
                              <span
                                className={cn(
                                  "shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium",
                                  item.isCustom
                                    ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                                    : "bg-[var(--surface-subtle)] text-[var(--text-secondary)]"
                                )}
                              >
                                {item.isCustom ? "Custom" : "Auto"}
                              </span>
                            </div>
                            <span className="shrink-0 font-mono text-[12px] font-medium tabular-nums text-[var(--text-primary)]">
                              {clicks.toLocaleString()}
                            </span>
                          </div>

                          <div
                            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--surface-subtle)]"
                            role="presentation"
                          >
                            <div
                              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                              style={{ width: `${width}%` }}
                            />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              )}
            </Card>

            <Card className="p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12px] font-medium text-[var(--text-secondary)]">
                  Routing domain
                </p>
                <Badge variant="success">302 Direct</Badge>
              </div>
              <p className="mt-2 truncate font-mono text-[14px] font-semibold text-[var(--text-primary)]">
                {SHORT_DOMAIN_HOST}
              </p>
              <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                All custom aliases and auto-generated codes redirect immediately without interstitials.
              </p>
              <Button asChild variant="secondary" size="sm" className="mt-4 w-full">
                <Link to="/app/links">Manage all links ({counts.all})</Link>
              </Button>
            </Card>
          </aside>
        </div>
      </div>

      <CreateLinkDialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open);
          if (!open) setPrefilledUrl("");
        }}
        defaultUrl={prefilledUrl}
      />

      <LinkDetailsDialog
        link={linkToInspect}
        onOpenChange={(open) => {
          if (!open) setLinkToInspect(null);
        }}
        onRequestDelete={setLinkToDelete}
      />

      <DeleteLinkDialog
        link={linkToDelete}
        onOpenChange={(open) => {
          if (!open) setLinkToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        loading={deleteMutation.isPending}
      />
    </AppShell>
  );
}
