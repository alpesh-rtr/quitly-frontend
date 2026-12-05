import { useState } from "react";
import { Link2, Plus, RefreshCw } from "lucide-react";
import type { ShortLink } from "@/api/types";
import { getErrorMessage } from "@/api/errors";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { CreateLinkDialog } from "@/features/links/create-link-dialog";
import { DeleteLinkDialog } from "@/features/links/delete-link-dialog";
import { LinkDetailsDialog } from "@/features/links/link-details-dialog";
import { LinksTable } from "@/features/links/links-table";
import { useDeleteLinkMutation, useLinksQuery } from "@/features/links/use-links";
import { useDocumentTitle } from "@/hooks/use-document-title";

export function LinksPage() {
  useDocumentTitle("All links");
  const [createOpen, setCreateOpen] = useState(false);
  const [linkToInspect, setLinkToInspect] = useState<ShortLink | null>(null);
  const [linkToDelete, setLinkToDelete] = useState<ShortLink | null>(null);

  const { data: links = [], isLoading, isError, error, refetch, isFetching } = useLinksQuery();
  const deleteMutation = useDeleteLinkMutation();

  const handleConfirmDelete = (id: string) => {
    deleteMutation.mutate(id, {
      onSettled: () => {
        setLinkToDelete(null);
      },
    });
  };

  return (
    <AppShell
      title="All links"
      subtitle="Search, copy, and manage every short link you created"
      primaryAction={
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          <span>Create link</span>
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              Created links
            </h2>
            {!isLoading && (
              <Badge variant="neutral" className="font-mono">
                {links.length}
              </Badge>
            )}
          </div>
          <p className="text-[13px] text-[var(--text-secondary)]">
            All short links saved to your account.
          </p>
        </div>

        {isLoading ? (
          <Card className="divide-y divide-[var(--border)] overflow-hidden">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="flex items-center justify-between gap-4 p-4">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-44" />
                  <Skeleton className="h-3 w-64" />
                </div>
                <div className="flex items-center gap-2">
                  <Skeleton className="h-8 w-8" />
                  <Skeleton className="h-8 w-8" />
                </div>
              </div>
            ))}
          </Card>
        ) : isError ? (
          <Card className="p-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-[16px] font-semibold text-[var(--text-primary)]">
                  Unable to load your links
                </h3>
                <p role="alert" className="mt-1 text-[14px] text-[var(--danger)]">
                  {getErrorMessage(error, "Please check your connection and try again.")}
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                loading={isFetching}
                onClick={() => refetch()}
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Try again
              </Button>
            </div>
          </Card>
        ) : links.length === 0 ? (
          <EmptyState
            icon={<Link2 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />}
            title="No links yet"
            description="Create your first short link to start sharing clean, memorable URLs."
            action={
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                Create link
              </Button>
            }
          />
        ) : (
          <LinksTable
            links={links}
            onRequestDelete={setLinkToDelete}
            onInspect={setLinkToInspect}
            onRefresh={() => void refetch()}
            isRefreshing={isFetching}
          />
        )}
      </div>

      <CreateLinkDialog open={createOpen} onOpenChange={setCreateOpen} />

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
