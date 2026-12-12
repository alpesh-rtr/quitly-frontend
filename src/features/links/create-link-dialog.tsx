import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { IconExternalLink } from "@tabler/icons-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CopyButton } from "@/components/ui/copy-button";
import { normalizeApiError } from "@/api/errors";
import { SHORT_DOMAIN_HOST } from "@/lib/env";
import { normalizeUrlInput } from "@/lib/utils";
import { useCreateLinkMutation } from "./use-links";

const createLinkSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "Enter a destination URL.")
    .refine(
      (val) => {
        try {
          const normalized = normalizeUrlInput(val);
          const parsed = new URL(normalized);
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

type CreateLinkFormValues = z.infer<typeof createLinkSchema>;

interface CreateLinkFormBodyProps {
  defaultUrl: string;
  onClose: () => void;
}

function CreateLinkFormBody({ defaultUrl, onClose }: CreateLinkFormBodyProps) {
  const [createdShortUrl, setCreatedShortUrl] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const createMutation = useCreateLinkMutation();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateLinkFormValues>({
    resolver: zodResolver(createLinkSchema),
    defaultValues: {
      url: defaultUrl,
      alias: "",
    },
  });

  const onSubmit = async (values: CreateLinkFormValues) => {
    setServerError(null);
    try {
      const result = await createMutation.mutateAsync({
        url: normalizeUrlInput(values.url),
        alias: values.alias?.trim() ? values.alias.trim() : null,
      });
      setCreatedShortUrl(result.shortUrl);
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
        setServerError(normalized.message);
      }
    }
  };

  if (createdShortUrl) {
    return (
      <div className="mt-5 space-y-4">
        <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg)] p-4">
          <p className="text-[12px] font-medium text-[var(--text-secondary)]">
            Your short link is ready
          </p>
          <a
            href={createdShortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1.5 block break-all font-mono text-[14px] font-medium text-[var(--accent)] hover:underline"
          >
            {createdShortUrl}
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CopyButton value={createdShortUrl} label="Copy link" size="md" />
          <Button asChild variant="secondary" size="md">
            <a href={createdShortUrl} target="_blank" rel="noopener noreferrer">
              Open
              <IconExternalLink className="h-3.5 w-3.5" stroke={1.75} aria-hidden="true" />
            </a>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="md"
            onClick={() => {
              setCreatedShortUrl(null);
              setServerError(null);
            }}
          >
            Create another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
      <div>
        <Label htmlFor="create-link-url">Destination URL</Label>
        <Input
          id="create-link-url"
          type="url"
          inputMode="url"
          placeholder="https://example.com/articles/release-notes"
          error={Boolean(errors.url)}
          className="mt-1.5"
          {...register("url")}
        />
        {errors.url && (
          <p role="alert" className="mt-1.5 text-[12px] text-[var(--danger)]">
            {errors.url.message}
          </p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between">
          <Label htmlFor="create-link-alias">Custom alias</Label>
          <span className="text-[12px] text-[var(--text-muted)]">Optional</span>
        </div>

        <div className="mt-1.5 flex h-9 items-center overflow-hidden rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-subtle)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--primary)]">
          <span className="flex h-full shrink-0 items-center border-r border-[var(--border)] bg-[var(--surface-subtle)] px-3 font-mono text-[12px] text-[var(--text-secondary)]">
            {SHORT_DOMAIN_HOST}/
          </span>
          <input
            id="create-link-alias"
            type="text"
            autoComplete="off"
            spellCheck={false}
            placeholder="my-link"
            aria-invalid={Boolean(errors.alias) || undefined}
            className="h-full min-w-0 flex-1 bg-transparent px-3 font-mono text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            {...register("alias")}
          />
        </div>

        {errors.alias ? (
          <p role="alert" className="mt-1.5 text-[12px] text-[var(--danger)]">
            {errors.alias.message}
          </p>
        ) : (
          <p className="mt-1.5 text-[12px] text-[var(--text-secondary)]">
            Leave blank to generate a short code automatically.
          </p>
        )}
      </div>

      {serverError && (
        <p
          role="alert"
          className="rounded-[var(--radius-control)] border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3 py-2 text-[13px] text-[var(--danger)]"
        >
          {serverError}
        </p>
      )}

      <DialogFooter>
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={createMutation.isPending}>
          {createMutation.isPending ? "Creating..." : "Create link"}
        </Button>
      </DialogFooter>
    </form>
  );
}

interface CreateLinkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultUrl?: string;
}

export function CreateLinkDialog({ open, onOpenChange, defaultUrl = "" }: CreateLinkDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create link</DialogTitle>
          <DialogDescription>
            Paste a destination URL and optionally choose a custom alias.
          </DialogDescription>
        </DialogHeader>

        {open && (
          <CreateLinkFormBody
            key={defaultUrl || "new"}
            defaultUrl={defaultUrl}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
