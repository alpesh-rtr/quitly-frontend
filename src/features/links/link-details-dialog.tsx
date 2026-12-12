import { IconExternalLink, IconTrash } from "@tabler/icons-react";
import type { ShortLink } from "@/api/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatShortDate } from "@/lib/utils";

interface LinkDetailsDialogProps {
  link: ShortLink | null;
  onOpenChange: (open: boolean) => void;
  onRequestDelete: (link: ShortLink) => void;
}

export function LinkDetailsDialog({
  link,
  onOpenChange,
  onRequestDelete,
}: LinkDetailsDialogProps) {
  return (
    <Dialog open={Boolean(link)} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Link details</DialogTitle>
          <DialogDescription>
            Inspect and copy the short link or destination URL.
          </DialogDescription>
        </DialogHeader>

        {link && (
          <div className="mt-5 space-y-4">
            <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-[var(--text-secondary)]">
                  Short link
                </span>
                <Badge variant={link.isCustom ? "accent" : "neutral"}>
                  {link.isCustom ? "Custom alias" : "Auto-generated"}
                </Badge>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <a
                  href={link.shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 break-all font-mono text-[14px] font-medium text-[var(--accent)] hover:underline"
                >
                  {link.shortUrl}
                </a>
                <CopyButton value={link.shortUrl} label="Copy" size="sm" className="shrink-0" />
              </div>
            </div>

            <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-[var(--text-secondary)]">
                  Destination URL
                </span>
                {link.originalUrl && (
                  <CopyButton
                    value={link.originalUrl}
                    label="Copy"
                    size="sm"
                    toastMessage="Destination URL copied"
                  />
                )}
              </div>
              <p className="mt-2 break-all font-mono text-[13px] text-[var(--text-primary)]">
                {link.originalUrl || "—"}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 text-[13px]">
              <div>
                <dt className="text-[12px] text-[var(--text-secondary)]">Short code</dt>
                <dd className="mt-1 font-mono font-medium text-[var(--text-primary)]">
                  {link.code || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[var(--text-secondary)]">Created</dt>
                <dd className="mt-1 text-[var(--text-primary)]">
                  {formatShortDate(link.createdAt)}
                </dd>
              </div>
              {typeof link.clicks === "number" && (
                <div>
                  <dt className="text-[12px] text-[var(--text-secondary)]">Total clicks</dt>
                  <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                    {(link.clicks ?? 0).toLocaleString()}
                  </dd>
                </div>
              )}
            </dl>

            <DialogFooter className="sm:justify-between">
              <Button
                type="button"
                variant="ghost"
                className="text-[var(--danger)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                onClick={() => {
                  onOpenChange(false);
                  onRequestDelete(link);
                }}
              >
                <IconTrash className="h-4 w-4" stroke={1.75} aria-hidden="true" />
                Delete link
              </Button>

              <div className="flex items-center gap-2">
                <Button asChild variant="secondary">
                  <a href={link.shortUrl} target="_blank" rel="noopener noreferrer">
                    Open link
                    <IconExternalLink className="h-3.5 w-3.5" stroke={1.75} aria-hidden="true" />
                  </a>
                </Button>
                <Button type="button" onClick={() => onOpenChange(false)}>
                  Done
                </Button>
              </div>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
