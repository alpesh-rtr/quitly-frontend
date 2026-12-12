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
import { cn, formatShortDate, normalizeUrlInput } from "@/lib/utils";

const RECENT_LIMIT = 8;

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

function stripProtocol(url: string): string {
  return url.replace(/^https?:\/\//i, "");
}

function getCreatedTimestamp(value: string | null): number {
  if (!value) return 0;
  const ts = new Date(value).getTime();
  return Number.isNaN(ts) ? 0 : ts;
}

function StatItem({
  label,
  value,
  className,
}: {
  label: string;
  value: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border-b border-r border-[var(--border)] px-5 py-4", className)}>
      <dt className="text-[12px] font-medium text-[var(--text-secondary)]">{label}</dt>
      <dd className="mt-1.5 text-[24px] font-semibold leading-tight tracking-[-0.025em] tabular-nums text-[var(--text-primary)]">
        {value}
      </dd>
    </div>
  );
}

function RecentLinkRow({
  link,
  onInspect,
}: {
  link: ShortLink;
  onInspect: (link: ShortLink) => void;
}) {
  const hasClicks = typeof link.clicks === "number";

  return (
    <li className="flex flex-col justify-between gap-3 px-4 py-3.5 transition-colors duration-150 hover:bg-[var(--surface-subtle)]/40 sm:flex-row sm:items-center sm:px-5">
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

        <div className="mt-1 flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="max-w-[280px] truncate font-mono sm:max-w-[460px]">
                {link.originalUrl ? stripProtocol(link.originalUrl) : "—"}
              </span>
            </TooltipTrigger>
            {link.originalUrl && <TooltipContent>{link.originalUrl}</TooltipContent>}
          </Tooltip>
          <span className="hidden text-[var(--text-muted)] sm:inline">·</span>
          <span className="hidden shrink-0 sm:inline">{formatShortDate(link.createdAt)}</span>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
        <span className="font-mono text-[12px] tabular-nums text-[var(--text-secondary)]">
          {hasClicks ? `${(link.clicks ?? 0).toLocaleString()} clicks` : "—"}
        </span>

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

          <Button type="button" variant="ghost" size="sm" onClick={() => onInspect(link)}>
            Details
          </Button>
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

  const totalClicks = useMemo(() => {
    const withClicks = links.filter((item) => typeof item.clicks === "number");
    if (withClicks.length === 0) return null;
    return withClicks.reduce((sum, item) => sum + (item.clicks ?? 0), 0);
  }, [links]);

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
      subtitle="Overview of your short links"
      primaryAction={
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <IconPlus className="h-4 w-4" stroke={2} aria-hidden="true" />
          <span>Create link</span>
        </Button>
      }
    >
      <div className="space-y-5">
        {/* Compact quick shorten bar */}
        <Card className="p-4">
          <form onSubmit={handleSubmit(onQuickSubmit)} noValidate>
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
                  placeholder="Paste a long URL to shorten..."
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
              <div role="alert" className="mt-2 text-[12px] text-[var(--danger)]">
                {errors.url && <p>{errors.url.message}</p>}
                {quickError && <p>{quickError}</p>}
              </div>
            )}
          </form>

          {quickCreatedUrl && (
            <div
              aria-live="polite"
              className="mt-3 flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2"
            >
              <a
                href={quickCreatedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-w-0 truncate font-mono text-[13px] font-medium text-[var(--accent)] hover:underline"
              >
                {quickCreatedUrl}
              </a>

              <div className="flex shrink-0 items-center gap-1">
                <CopyButton value={quickCreatedUrl} label="Copy" size="sm" />
                <Button asChild variant="ghost" size="icon-sm">
                  <a
                    href={quickCreatedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${quickCreatedUrl}`}
                  >
                    <IconExternalLink className="h-4 w-4" stroke={1.75} aria-hidden="true" />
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

        {/* Clean 3-metric strip */}
        <Card className="overflow-hidden">
          <dl className="-mb-px -mr-px grid grid-cols-1 sm:grid-cols-3">
            <StatItem
              label="Total links"
              value={isLoading ? <Skeleton className="h-7 w-14" /> : counts.all.toLocaleString()}
            />
            <StatItem
              label="Custom / Auto"
              value={
                isLoading ? (
                  <Skeleton className="h-7 w-24" />
                ) : (
                  <span>
                    {counts.custom.toLocaleString()}{" "}
                    <span className="text-[14px] font-normal text-[var(--text-muted)]">custom</span>{" "}
                    <span className="text-[var(--text-muted)]">·</span>{" "}
                    {counts.auto.toLocaleString()}{" "}
                    <span className="text-[14px] font-normal text-[var(--text-muted)]">auto</span>
                  </span>
                )
              }
            />
            <StatItem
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
            />
          </dl>
        </Card>

        {/* Recent links */}
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-[var(--border)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Recent links
            </h2>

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
                <li key={row} className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5">
                  <div className="space-y-2">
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
                No {filter === "custom" ? "custom-alias" : "auto-generated"} links
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="mt-3"
                onClick={() => setFilter("all")}
              >
                Show all links
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {recentLinks.map((link) => (
                <RecentLinkRow
                  key={link.id}
                  link={link}
                  onInspect={setLinkToInspect}
                />
              ))}
            </ul>
          )}
        </Card>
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
