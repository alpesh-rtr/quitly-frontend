
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  AtSign,
  BarChart3,
  Globe,
  Link2,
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

const RECENT_LIMIT = 5;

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

  const recentLinks = useMemo(
    () => links.slice(0, RECENT_LIMIT),
    [links]
  );

  const customAliasCount = useMemo(
    () => links.filter((item) => Boolean(item.alias)).length,
    [links]
  );

  const totalClicks = useMemo(() => {
    const withClicks = links.filter(
      (item) => typeof item.clicks === "number"
    );

    if (withClicks.length === 0) return null;

    return withClicks.reduce(
      (sum, item) => sum + (item.clicks ?? 0),
      0
    );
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
          <Plus
            className="h-4 w-4"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span>Create link</span>
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Dashboard metrics */}
        <div
          className={
            totalClicks !== null
              ? "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
              : "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3"
          }
        >
          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-medium text-[var(--text-secondary)]">
                Links created
              </p>

              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[var(--accent-soft)] text-[var(--accent)]">
                <Link2
                  className="h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </span>
            </div>

            <div className="mt-3 text-[26px] font-semibold leading-[1.1] tracking-[-0.02em] text-[var(--text-primary)] sm:text-[32px]">
              {isLoading ? (
                <Skeleton className="h-8 w-14" />
              ) : (
                links.length
              )}
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-medium text-[var(--text-secondary)]">
                Custom aliases
              </p>

              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)]">
                <AtSign
                  className="h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </span>
            </div>

            <div className="mt-3 text-[26px] font-semibold leading-[1.1] tracking-[-0.02em] text-[var(--text-primary)] sm:text-[32px]">
              {isLoading ? (
                <Skeleton className="h-8 w-14" />
              ) : (
                customAliasCount
              )}
            </div>
          </Card>

          <Card className="col-span-2 p-4 sm:p-5 lg:col-span-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-medium text-[var(--text-secondary)]">
                Short domain
              </p>

              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)]">
                <Globe
                  className="h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="truncate font-mono text-[14px] font-medium text-[var(--text-primary)]">
                {SHORT_DOMAIN_HOST}
              </span>

              <Badge variant="success">Active</Badge>
            </div>
          </Card>

          {totalClicks !== null && (
            <Card className="col-span-2 p-4 sm:p-5 lg:col-span-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12px] font-medium text-[var(--text-secondary)]">
                  Total clicks
                </p>

                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)]">
                  <BarChart3
                    className="h-4 w-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </span>
              </div>

              <div className="mt-3 text-[26px] font-semibold leading-[1.1] tracking-[-0.02em] text-[var(--text-primary)] sm:text-[32px]">
                {isLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  totalClicks.toLocaleString()
                )}
              </div>
            </Card>
          )}
        </div>

        {/* Recently created links */}
        <section
          aria-labelledby="recent-links-heading"
          className="space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="recent-links-heading"
                className="text-[16px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]"
              >
                Recently created
              </h2>

              <p className="text-[13px] text-[var(--text-secondary)]">
                Your latest shortened links.
              </p>
            </div>

            {links.length > 0 && (
              <Button asChild variant="secondary" size="sm">
                <Link to="/app/links">
                  <span>All links ({links.length})</span>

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
            <Card className="divide-y divide-[var(--border)] overflow-hidden">
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="flex items-center justify-between gap-4 p-4"
                >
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
                  <h3 className="text-[16px] font-semibold text-[var(--text-primary)]">
                    Unable to load recent links
                  </h3>

                  <p
                    role="alert"
                    className="mt-1 text-[14px] text-[var(--danger)]"
                  >
                    {getErrorMessage(
                      error,
                      "Please check your connection and try again."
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
            </Card>
          ) : recentLinks.length === 0 ? (
            <EmptyState
              icon={
                <Link2
                  className="h-5 w-5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              }
              title="No links created yet"
              description="Create your first short link to start sharing clean, memorable URLs."
              action={
                <Button onClick={() => setCreateOpen(true)}>
                  Create link
                </Button>
              }
            />
          ) : (
            <Card className="divide-y divide-[var(--border)] overflow-hidden">
              {recentLinks.map((link) => {
                const host = getDestinationHost(link.originalUrl);

                return (
                  <div
                    key={link.id}
                    className="flex flex-col justify-between gap-3 p-4 transition-colors duration-150 hover:bg-[var(--bg)] sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={link.shortUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="break-all font-mono text-[14px] font-medium text-[var(--text-primary)] hover:text-[var(--accent)] hover:underline"
                        >
                          {link.shortUrl}
                        </a>

                        {link.alias && (
                          <Badge variant="accent">Custom</Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[var(--text-secondary)]">
                        {host && (
                          <span className="rounded-[6px] border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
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
                            <TooltipContent>
                              {link.originalUrl}
                            </TooltipContent>
                          )}
                        </Tooltip>

                        <span className="text-[var(--text-muted)]">
                          ·
                        </span>

                        <span>
                          {formatShortDate(link.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-end gap-1.5">
                      <CopyButton
                        value={link.shortUrl}
                        label="Copy"
                        size="sm"
                      />

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            asChild
                            variant="ghost"
                            size="icon-sm"
                          >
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

                        <TooltipContent>
                          Open short link
                        </TooltipContent>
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
