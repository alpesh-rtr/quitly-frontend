import { useMemo, useState } from "react";
import {
  IconCopy,
  IconDots,
  IconExternalLink,
  IconEye,
  IconRefresh,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";
import type { ShortLink } from "@/api/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useCopy } from "@/hooks/use-copy";
import { cn, formatShortDate } from "@/lib/utils";

type SortKey = "newest" | "oldest" | "code" | "destination";
type FilterKey = "all" | "custom" | "generated";

interface LinksTableProps {
  links: ShortLink[];
  onRequestDelete: (link: ShortLink) => void;
  onInspect: (link: ShortLink) => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

function getDestinationHost(url: string): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./i, "");
  } catch {
    return null;
  }
}

export function LinksTable({
  links,
  onRequestDelete,
  onInspect,
  onRefresh,
  isRefreshing = false,
}: LinksTableProps) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [filter, setFilter] = useState<FilterKey>("all");
  const { copy } = useCopy(1500);

  const counts = useMemo(() => {
    const custom = links.filter((item) => item.isCustom).length;
    return {
      all: links.length,
      custom,
      generated: links.length - custom,
    };
  }, [links]);

  const filteredLinks = useMemo(() => {
    const query = search.trim().toLowerCase();

    const byTab = links.filter((item) => {
      if (filter === "custom") return item.isCustom;
      if (filter === "generated") return !item.isCustom;
      return true;
    });

    const list = query
      ? byTab.filter(
          (item) =>
            item.shortUrl.toLowerCase().includes(query) ||
            item.originalUrl.toLowerCase().includes(query) ||
            item.code.toLowerCase().includes(query) ||
            (item.alias ?? "").toLowerCase().includes(query)
        )
      : [...byTab];

    list.sort((a, b) => {
      if (sort === "code") {
        return a.code.localeCompare(b.code);
      }
      if (sort === "destination") {
        return a.originalUrl.localeCompare(b.originalUrl);
      }
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return sort === "newest" ? timeB - timeA : timeA - timeB;
    });

    return list;
  }, [links, search, sort, filter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          value={filter}
          onValueChange={(value) => setFilter(value as FilterKey)}
          className="w-full lg:w-auto"
        >
          <TabsList className="grid w-full grid-cols-3 sm:inline-flex sm:w-auto">
            <TabsTrigger value="all">
              <span>All</span>
              <span className="font-mono text-[11px] opacity-70">{counts.all}</span>
            </TabsTrigger>
            <TabsTrigger value="custom">
              <span>Custom</span>
              <span className="font-mono text-[11px] opacity-70">{counts.custom}</span>
            </TabsTrigger>
            <TabsTrigger value="generated">
              <span>Auto</span>
              <span className="font-mono text-[11px] opacity-70">{counts.generated}</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-initial">
            <IconSearch
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              stroke={1.75}
              aria-hidden="true"
            />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code or URL..."
              aria-label="Search links"
              className="pl-9"
            />
          </div>

          <div className="flex items-center">
            <label htmlFor="links-sort" className="sr-only">
              Sort links
            </label>
            <select
              id="links-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="h-9 cursor-pointer rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] text-[var(--text-primary)] shadow-[var(--shadow-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="code">Code A–Z</option>
              <option value="destination">URL A–Z</option>
            </select>
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                aria-label="Refresh links"
                onClick={onRefresh}
                disabled={isRefreshing}
              >
                <IconRefresh
                  className={cn("h-4 w-4", isRefreshing && "animate-spin")}
                  stroke={1.75}
                  aria-hidden="true"
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Refresh links</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {filteredLinks.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-[14px] font-medium text-[var(--text-primary)]">No matching links</p>
          <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
            {search.trim()
              ? "Try another search term or clear your search query."
              : "No links match the selected filter."}
          </p>
          {(search.trim() || filter !== "all") && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSearch("");
                setFilter("all");
              }}
            >
              Show all links
            </Button>
          )}
        </Card>
      ) : (
        <>
          {/* Desktop table */}
          <Card className="hidden overflow-hidden md:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-[var(--surface-subtle)]/50 hover:bg-[var(--surface-subtle)]/50">
                  <TableHead>Short link</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Clicks</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLinks.map((link) => {
                  const host = getDestinationHost(link.originalUrl);
                  return (
                    <TableRow key={link.id}>
                      <TableCell className="whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <a
                            href={link.shortUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-[13px] font-medium text-[var(--text-primary)] hover:text-[var(--accent)] hover:underline"
                          >
                            {link.shortUrl}
                          </a>
                          {link.isCustom ? (
                            <Badge variant="accent">Custom</Badge>
                          ) : (
                            <Badge variant="neutral">Auto</Badge>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="max-w-[360px]">
                        <div className="flex items-center gap-2">
                          {host && (
                            <span className="shrink-0 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                              {host}
                            </span>
                          )}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="block truncate font-mono text-[12px] text-[var(--text-secondary)]">
                                {link.originalUrl || "—"}
                              </span>
                            </TooltipTrigger>
                            {link.originalUrl && (
                              <TooltipContent>{link.originalUrl}</TooltipContent>
                            )}
                          </Tooltip>
                        </div>
                      </TableCell>

                      <TableCell className="whitespace-nowrap font-mono text-[13px] tabular-nums text-[var(--text-primary)]">
                        {(link.clicks ?? 0).toLocaleString()}
                      </TableCell>

                      <TableCell className="whitespace-nowrap text-[13px] text-[var(--text-secondary)]">
                        {formatShortDate(link.createdAt)}
                      </TableCell>

                      <TableCell className="whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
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

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`More actions for ${link.shortUrl}`}
                              >
                                <IconDots className="h-4 w-4" stroke={1.75} aria-hidden="true" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onSelect={() => onInspect(link)}>
                                <IconEye
                                  className="h-4 w-4 text-[var(--text-secondary)]"
                                  stroke={1.75}
                                  aria-hidden="true"
                                />
                                View details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={() => void copy(link.shortUrl, "Short link copied")}
                              >
                                <IconCopy
                                  className="h-4 w-4 text-[var(--text-secondary)]"
                                  stroke={1.75}
                                  aria-hidden="true"
                                />
                                Copy short link
                              </DropdownMenuItem>
                              {link.originalUrl && (
                                <DropdownMenuItem
                                  onSelect={() =>
                                    void copy(link.originalUrl, "Destination URL copied")
                                  }
                                >
                                  <IconCopy
                                    className="h-4 w-4 text-[var(--text-secondary)]"
                                    stroke={1.75}
                                    aria-hidden="true"
                                  />
                                  Copy destination
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                destructive
                                onSelect={() => onRequestDelete(link)}
                              >
                                <IconTrash className="h-4 w-4" stroke={1.75} aria-hidden="true" />
                                Delete link
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface-subtle)]/35 px-4 py-2.5 text-[12px] text-[var(--text-secondary)]">
              <span>
                Showing {filteredLinks.length} of {links.length}{" "}
                {links.length === 1 ? "link" : "links"}
              </span>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Sorted by {sort}
              </span>
            </div>
          </Card>

          {/* Mobile stacked cards */}
          <div className="space-y-3 md:hidden">
            {filteredLinks.map((link) => {
              const host = getDestinationHost(link.originalUrl);
              return (
                <Card key={link.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <a
                        href={link.shortUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block break-all font-mono text-[13px] font-medium text-[var(--text-primary)] hover:text-[var(--accent)] hover:underline"
                      >
                        {link.shortUrl}
                      </a>
                      <Badge variant={link.isCustom ? "accent" : "neutral"} className="mt-1.5">
                        {link.isCustom ? "Custom" : "Auto"}
                      </Badge>
                    </div>
                    <CopyButton value={link.shortUrl} iconOnly />
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    {host && (
                      <span className="shrink-0 rounded-md border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                        {host}
                      </span>
                    )}
                    <p className="truncate font-mono text-[12px] text-[var(--text-secondary)]">
                      {link.originalUrl || "—"}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3">
                    <span className="font-mono text-[12px] tabular-nums text-[var(--text-secondary)]">
                      {(link.clicks ?? 0).toLocaleString()} clicks
                    </span>

                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Details for ${link.shortUrl}`}
                        onClick={() => onInspect(link)}
                      >
                        <IconEye className="h-4 w-4" stroke={1.75} aria-hidden="true" />
                      </Button>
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
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete ${link.shortUrl}`}
                        onClick={() => onRequestDelete(link)}
                        className="text-[var(--text-secondary)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                      >
                        <IconTrash className="h-4 w-4" stroke={1.75} aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
