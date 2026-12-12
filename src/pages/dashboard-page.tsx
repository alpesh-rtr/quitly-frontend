import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { IconExternalLink, IconPlus } from "@tabler/icons-react";
import type { ShortLink } from "@/api/types";
import { getErrorMessage, normalizeApiError } from "@/api/errors";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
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
import { formatShortDate, normalizeUrlInput } from "@/lib/utils";

const RECENT_LIMIT = 5;

const quickCreateSchema = z.object({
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
  alias: z
    .string()
    .trim()
    .max(50, "Alias must be 50 characters or fewer.")
    .regex(/^[a-zA-Z0-9_-]*$/, "Use only letters, numbers, hyphens, and underscores.")
    .optional()
    .or(z.literal("")),
});

type QuickCreateValues = z.infer<typeof quickCreateSchema>;

function getDestinationHost(url: string): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./i, "");
  } catch {
    return null;
  }
}

export function DashboardPage() {
  useDocumentTitle("Dashboard");

  const [searchParams, setSearchParams] = useSearchParams();
  const initialUrlParam = searchParams.get("url") || "";

  const [prefilledUrl, setPrefilledUrl] = useState(initialUrlParam);
  const [createOpen, setCreateOpen] = useState(Boolean(initialUrlParam));
  const [linkToInspect, setLinkToInspect] = useState<ShortLink | null>(null);
  const [linkToDelete, setLinkToDelete] = useState<ShortLink | null>(null);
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
  } = useForm<QuickCreateValues>({
    resolver: zodResolver(quickCreateSchema),
    defaultValues: { url: "", alias: "" },
  });

  const onQuickSubmit = async (values: QuickCreateValues) => {
    setQuickError(null);
    setQuickCreatedUrl(null);
    try {
      const result = await createMutation.mutateAsync({
        url: normalizeUrlInput(values.url),
        alias: values.alias?.trim() ? values.alias.trim() : null,
      });
      setQuickCreatedUrl(result.shortUrl);
      reset({ url: "", alias: "" });
    } catch (err) {
      const normalized = normalizeApiError(err, "Unable to create short link.");
      if (normalized.fieldErrors?.url) {
        setError("url", { message: normalized.fieldErrors.url });
      }
      if (normalized.fieldErrors?.alias) {
        setError("alias", { message: normalized.fieldErrors.alias });
      } else if (
        normalized.status === 409 ||
        /alias|taken|exists|duplicate/i.test(normalized.message)
      ) {
        setError("alias", { message: normalized.message });
      } else if (!normalized.fieldErrors) {
        setQuickError(normalized.message);
      }
    }
  };

  const recentLinks = useMemo(() => links.slice(0, RECENT_LIMIT), [links]);

  const customAliasCount = useMemo(
    () => links.filter((item) => Boolean(item.alias)).length,
    [links]
  );

  const customAliasRatio = useMemo(() => {
    if (links.length === 0) return "0% of links";
    const pct = Math.round((customAliasCount / links.length) * 100);
    return `${pct}% of total`;
  }, [customAliasCount, links.length]);

  const totalClicks = useMemo(() => {
    const withClicks = links.filter((item) => typeof item.clicks === "number");
    if (withClicks.length === 0) return null;
    return withClicks.reduce((sum, item) => sum + (item.clicks ?? 0), 0);
  }, [links]);

  const handleConfirmDelete = (id: string) => {
    deleteMutation.mutate(id, {
      onSettled: () => {
        setLinkToDelete(null);
      },
    });
  };

  return (
    <AppShell
      title="Dashboard"
      subtitle="Overview of your short links and recent activity"
      primaryAction={
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <IconPlus className="h-4 w-4" stroke={2} aria-hidden="true" />
          <span>Create link</span>
        </Button>
      }
    >
      <div className="space-y-6">
        {/* KPI cards — clean typography, no decorative icon boxes */}
        <div
          className={
            totalClicks !== null
              ? "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
              : "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3"
          }
        >
          <Card className="p-4 sm:p-5">
            <p className="text-[12px] font-medium text-[var(--text-secondary)]">Links created</p>
            <div className="mt-2.5 text-[28px] font-semibold leading-none tracking-[-0.025em] tabular-nums text-[var(--text-primary)]">
              {isLoading ? <Skeleton className="h-7 w-14" /> : links.length.toLocaleString()}
            </div>
            <p className="mt-2 text-[12px] text-[var(--text-muted)]">Saved in workspace</p>
          </Card>

          <Card className="p-4 sm:p-5">
            <p className="text-[12px] font-medium text-[var(--text-secondary)]">Custom aliases</p>
            <div className="mt-2.5 text-[28px] font-semibold leading-none tracking-[-0.025em] tabular-nums text-[var(--text-primary)]">
              {isLoading ? <Skeleton className="h-7 w-14" /> : customAliasCount.toLocaleString()}
            </div>
            <p className="mt-2 text-[12px] text-[var(--text-muted)]">{customAliasRatio}</p>
          </Card>

          <Card className="col-span-2 p-4 sm:p-5 lg:col-span-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-medium text-[var(--text-secondary)]">Short domain</p>
              <Badge variant="success">Active</Badge>
            </div>
            <div className="mt-2.5 truncate font-mono text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
              {SHORT_DOMAIN_HOST}
            </div>
            <p className="mt-2 text-[12px] text-[var(--text-muted)]">Direct 302 redirects</p>
          </Card>

          {totalClicks !== null && (
            <Card className="col-span-2 p-4 sm:p-5 lg:col-span-1">
              <p className="text-[12px] font-medium text-[var(--text-secondary)]">Total clicks</p>
              <div className="mt-2.5 text-[28px] font-semibold leading-none tracking-[-0.025em] tabular-nums text-[var(--text-primary)]">
                {isLoading ? <Skeleton className="h-7 w-20" /> : totalClicks.toLocaleString()}
              </div>
              <p className="mt-2 text-[12px] text-[var(--text-muted)]">Across all saved links</p>
            </Card>
          )}
        </div>

        {/* Inline quick shorten bar */}
        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                Quick shorten
              </h2>
              <p className="text-[12px] text-[var(--text-secondary)]">
                Paste a destination URL and optionally claim a custom alias.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onQuickSubmit)} className="mt-3.5" noValidate>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1.5fr_1fr_auto]">
              <div>
                <label htmlFor="quick-url" className="sr-only">
                  Destination URL
                </label>
                <Input
                  id="quick-url"
                  type="url"
                  inputMode="url"
                  placeholder="https://example.com/your-destination"
                  error={Boolean(errors.url)}
                  {...register("url")}
                />
              </div>

              <div>
                <label htmlFor="quick-alias" className="sr-only">
                  Custom alias (optional)
                </label>
                <div
                  className={`flex h-9 items-center overflow-hidden rounded-[var(--radius-control)] border bg-[var(--surface)] shadow-[var(--shadow-subtle)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--primary)] ${
                    errors.alias ? "border-[var(--danger)]" : "border-[var(--border)]"
                  }`}
                >
                  <span className="flex h-full shrink-0 items-center border-r border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 font-mono text-[12px] text-[var(--text-secondary)]">
                    /
                  </span>
                  <input
                    id="quick-alias"
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="custom-alias (optional)"
                    aria-invalid={Boolean(errors.alias) || undefined}
                    className="h-full min-w-0 flex-1 bg-transparent px-2.5 font-mono text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                    {...register("alias")}
                  />
                </div>
              </div>

              <Button type="submit" loading={createMutation.isPending} className="shrink-0">
                {createMutation.isPending ? "Creating..." : "Shorten"}
              </Button>
            </div>

            {(errors.url || errors.alias || quickError) && (
              <div role="alert" className="mt-2 space-y-1 text-[12px] text-[var(--danger)]">
                {errors.url && <p>{errors.url.message}</p>}
                {errors.alias && <p>{errors.alias.message}</p>}
                {quickError && <p>{quickError}</p>}
              </div>
            )}
          </form>

          {quickCreatedUrl && (
            <div
              aria-live="polite"
              className="mt-3 flex flex-col justify-between gap-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 sm:flex-row sm:items-center"
            >
              <a
                href={quickCreatedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate font-mono text-[13px] font-medium text-[var(--accent)] hover:underline"
              >
                {quickCreatedUrl}
              </a>
              <div className="flex shrink-0 items-center gap-1.5">
                <CopyButton value={quickCreatedUrl} label="Copy" size="sm" />
                <Button asChild variant="ghost" size="sm">
                  <a href={quickCreatedUrl} target="_blank" rel="noopener noreferrer">
                    Open
                    <IconExternalLink className="h-3.5 w-3.5" stroke={1.75} aria-hidden="true" />
                  </a>
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Recently created links */}
        <section aria-labelledby="recent-links-heading" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="recent-links-heading"
                className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]"
              >
                Recently created
              </h2>
              <p className="text-[12px] text-[var(--text-secondary)]">
                Your latest shortened links.
              </p>
            </div>

            {links.length > 0 && (
              <Button asChild variant="secondary" size="sm">
                <Link to="/app/links">View all ({links.length})</Link>
              </Button>
            )}
          </div>

          {isLoading ? (
            <Card className="divide-y divide-[var(--border)] overflow-hidden">
              {[1, 2, 3].map((row) => (
                <div key={row} className="flex items-center justify-between gap-4 p-4">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-44" />
                    <Skeleton className="h-3 w-64" />
                  </div>
                  <Skeleton className="h-8 w-20" />
                </div>
              ))}
            </Card>
          ) : isError ? (
            <Card className="p-6">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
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
            </Card>
          ) : recentLinks.length === 0 ? (
            <EmptyState
              title="No links created yet"
              description="Create your first short link above to start sharing clean, memorable URLs."
              action={<Button onClick={() => setCreateOpen(true)}>Create link</Button>}
            />
          ) : (
            <Card className="divide-y divide-[var(--border)] overflow-hidden">
              {recentLinks.map((link) => {
                const host = getDestinationHost(link.originalUrl);

                return (
                  <div
                    key={link.id}
                    className="flex flex-col justify-between gap-3 p-4 transition-colors duration-150 hover:bg-[var(--surface-subtle)]/45 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={link.shortUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="break-all font-mono text-[13px] font-medium text-[var(--text-primary)] hover:text-[var(--accent)] hover:underline"
                        >
                          {link.shortUrl}
                        </a>
                        {link.alias && <Badge variant="accent">Custom</Badge>}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[var(--text-secondary)]">
                        {host && (
                          <span className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                            {host}
                          </span>
                        )}

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="max-w-[260px] truncate font-mono sm:max-w-md">
                              {link.originalUrl || "—"}
                            </span>
                          </TooltipTrigger>
                          {link.originalUrl && (
                            <TooltipContent>{link.originalUrl}</TooltipContent>
                          )}
                        </Tooltip>

                        <span className="text-[var(--text-muted)]">·</span>
                        <span>{formatShortDate(link.createdAt)}</span>
                        {typeof link.clicks === "number" && (
                          <>
                            <span className="text-[var(--text-muted)]">·</span>
                            <span className="font-mono tabular-nums text-[var(--text-primary)]">
                              {link.clicks.toLocaleString()} clicks
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-end gap-1.5">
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
                              <IconExternalLink
                                className="h-4 w-4"
                                stroke={1.75}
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
                        onClick={() => setLinkToInspect(link)}
                      >
                        Details
                      </Button>
                    </div>
                  </div>
                );
              })}
            </Card>
          )}
        </section>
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
