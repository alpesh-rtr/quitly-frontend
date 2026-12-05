import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { ShortLink } from "@/api/types";

interface DeleteLinkDialogProps {
  link: ShortLink | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (id: string) => void;
  loading?: boolean;
}

export function DeleteLinkDialog({
  link,
  onOpenChange,
  onConfirm,
  loading = false,
}: DeleteLinkDialogProps) {
  return (
    <AlertDialog open={Boolean(link)} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete link</AlertDialogTitle>
          <AlertDialogDescription>
            This removes{" "}
            <span className="font-mono font-medium text-[var(--text-primary)]">
              {link?.shortUrl}
            </span>{" "}
            and stops redirecting visitors. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={loading || !link}
            onClick={() => {
              if (link) onConfirm(link.id);
            }}
          >
            {loading ? "Deleting..." : "Delete link"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
