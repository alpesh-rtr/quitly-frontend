import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { IconExternalLink } from "@tabler/icons-react";

import {
  createPublicShortLink,
  createShortLink,
} from "@/api/links";
import { normalizeApiError } from "@/api/errors";

import { MarketingNavbar } from "@/components/layout/marketing-navbar";
import { MarketingFooter } from "@/components/layout/marketing-footer";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";

import { useAuth } from "@/features/auth/use-auth";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { SHORT_DOMAIN_HOST } from "@/lib/env";
import { normalizeUrlInput } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* Validation                                                                 */
/* -------------------------------------------------------------------------- */

const publicShortenSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "Enter a URL to shorten.")
    .refine(
      (val) => {
        try {
          const parsed = new URL(normalizeUrlInput(val));

          return (
            parsed.protocol === "http:" ||
            parsed.protocol === "https:"
          );
        } catch {
          return false;
        }
      },
      {
        message:
          "Enter a valid URL starting with http:// or https://.",
      }
    ),

  alias: z
    .string()
    .trim()
    .max(50, "Alias cannot exceed 50 characters.")
    .regex(
      /^[a-zA-Z0-9_-]*$/,
      "Use only letters, numbers, hyphens, and underscores."
    )
    .optional(),
});

type PublicShortenValues = z.infer<typeof publicShortenSchema>;

/* -------------------------------------------------------------------------- */
/* Static Data                                                                */
/* -------------------------------------------------------------------------- */

const PREVIEW_LINKS = [
  {
    short: `${SHORT_DOMAIN_HOST}/launch`,
    destination: "notion.so/product/q4-release-notes",
    clicks: "1,428",
    custom: true,
  },
  {
    short: `${SHORT_DOMAIN_HOST}/docs`,
    destination: "docs.company.com/api/authentication",
    clicks: "892",
    custom: true,
  },
  {
    short: `${SHORT_DOMAIN_HOST}/x9k4p`,
    destination: "figma.com/file/design-system-v3",
    clicks: "214",
    custom: false,
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Paste your destination",
    description:
      "Submit any long http or https URL directly from the home page or workspace. Quitly validates the destination before generating a code.",
    spec: "POST /url/shorten",
  },
  {
    step: "02",
    title: "Generate or claim an alias",
    description:
      "Receive a compact random code immediately, or sign in to assign a readable custom path like /launch or /docs.",
    spec: `${SHORT_DOMAIN_HOST}/launch`,
  },
  {
    step: "03",
    title: "Route and manage links",
    description:
      "Every short link resolves via direct HTTP redirect with no interstitial page. Search, filter, inspect, and remove saved links anytime.",
    spec: "GET /{code} -> 302",
  },
];

const CORE_FAQS = [
  {
    id: "account-required",
    question: "Do I need an account to shorten a link?",
    answer:
      "No. You can shorten standard URLs right from the home page. A free account unlocks custom aliases, saved link history, search, and click counts.",
  },
  {
    id: "redirect-behavior",
    question: "How do Quitly short links redirect?",
    answer:
      "When someone opens a Quitly link, the backend resolves the code and issues a direct redirect to your destination URL with no interstitial screen.",
  },
  {
    id: "custom-domain",
    question: "Can Quitly run on my own short domain?",
    answer:
      "Yes. The frontend reads VITE_SHORT_DOMAIN so every generated link and preview matches whichever short domain your backend serves.",
  },
  {
    id: "session-security",
    question: "How are workspace sessions protected?",
    answer:
      "Quitly supports verified email accounts and Google sign-in, keeping access tokens in memory and refreshing sessions through HttpOnly cookies.",
  },
];

/* -------------------------------------------------------------------------- */
/* Landing Page                                                               */
/* -------------------------------------------------------------------------- */

export function LandingPage() {
  useDocumentTitle("Quitly — Short links & workspace management");

  const { isAuthenticated } = useAuth();

  const [shortUrl, setShortUrl] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PublicShortenValues>({
    resolver: zodResolver(publicShortenSchema),
    defaultValues: {
      url: "",
      alias: "",
    },
  });

  /* ------------------------------------------------------------------------ */
  /* Shortening Logic                                                         */
  /* ------------------------------------------------------------------------ */

  const onSubmit = async (values: PublicShortenValues) => {
    setServerError(null);
    setShortUrl(null);

    try {
      const url = normalizeUrlInput(values.url);
      const alias = values.alias?.trim();

      let result;

      if (isAuthenticated && alias) {
        // Authenticated user creating a custom alias.
        result = await createShortLink({
          url,
          alias,
        });
      } else {
        // Public shortening or authenticated user without an alias.
        result = await createPublicShortLink(url);
      }

      setShortUrl(result.shortUrl);

      reset({
        url: "",
        alias: "",
      });
    } catch (err) {
      const normalized = normalizeApiError(
        err,
        "We could not shorten this URL. Check the link and try again."
      );

      setServerError(normalized.message);
    }
  };

  const handleReset = () => {
    setShortUrl(null);
    setServerError(null);

    reset({
      url: "",
      alias: "",
    });
  };

  /* ------------------------------------------------------------------------ */
  /* UI                                                                       */
  /* ------------------------------------------------------------------------ */

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      <MarketingNavbar />

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-[1120px] px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-20">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
            <div>
              <h1 className="mt-5 text-[40px] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[54px]">
                Short links built for teams that ship.
              </h1>

              <p className="mt-4 max-w-[520px] text-[16px] leading-[1.6] text-[var(--text-secondary)]">
                Turn long URLs into clean short links in seconds. Sign in when you need custom
                aliases, click counts, and a searchable link workspace.
              </p>

              {/* Shorten box */}
              <Card className="mt-8 p-3 sm:p-4">
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                  <div className="space-y-3">
                    {/* Destination URL */}
                    <div>
                      <label
                        htmlFor="hero-url-input"
                        className="sr-only"
                      >
                        Paste a long URL
                      </label>

                      <Input
                        id="hero-url-input"
                        type="url"
                        inputMode="url"
                        autoComplete="off"
                        spellCheck={false}
                        placeholder="https://example.com/your-long-url"
                        error={Boolean(errors.url)}
                        className="h-10 w-full"
                        {...register("url")}
                      />

                      {errors.url && (
                        <p
                          role="alert"
                          className="mt-1.5 text-[13px] text-[var(--danger)]"
                        >
                          {errors.url.message}
                        </p>
                      )}
                    </div>

                    {/* Custom alias - authenticated users only */}
                    {isAuthenticated && (
                      <div>
                        <div className="mb-1.5 flex items-center justify-between">
                          <label
                            htmlFor="hero-alias-input"
                            className="text-[13px] font-medium text-[var(--text-primary)]"
                          >
                            Custom alias
                          </label>

                          <span className="text-[11px] text-[var(--text-muted)]">
                            Optional
                          </span>
                        </div>

                        <div className="flex w-full items-center overflow-hidden rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)]">
                          <span className="shrink-0 border-r border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2.5 font-mono text-[12px] text-[var(--text-secondary)]">
                            {SHORT_DOMAIN_HOST}/
                          </span>

                          <Input
                            id="hero-alias-input"
                            type="text"
                            autoComplete="off"
                            spellCheck={false}
                            placeholder="my-custom-link"
                            maxLength={50}
                            error={Boolean(errors.alias)}
                            className="h-10 min-w-0 flex-1 border-0 shadow-none focus-visible:ring-0"
                            {...register("alias")}
                          />
                        </div>

                        {errors.alias && (
                          <p
                            role="alert"
                            className="mt-1.5 text-[12px] text-[var(--danger)]"
                          >
                            {errors.alias.message}
                          </p>
                        )}

                        <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
                          Choose a memorable path for your short link.
                        </p>
                      </div>
                    )}

                    {/* Shorten button */}
                    <Button
                      type="submit"
                      size="lg"
                      loading={isSubmitting}
                      disabled={isSubmitting}
                      className="w-full"
                    >
                      {isSubmitting ? "Shortening..." : "Shorten link"}
                    </Button>
                  </div>

                  {/* Server error */}
                  {serverError && (
                    <p
                      role="alert"
                      className="mt-2.5 rounded-[var(--radius-control)] border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3 py-2 text-[13px] text-[var(--danger)]"
                    >
                      {serverError}
                    </p>
                  )}
                </form>

                {/* Generated link */}
                {shortUrl && (
                  <div
                    aria-live="polite"
                    className="mt-3 flex flex-col justify-between gap-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)] p-3 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[var(--text-muted)]">
                        Ready to share
                      </p>

                      <a
                        href={shortUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 block break-all font-mono text-[14px] font-medium text-[var(--accent)] hover:underline"
                      >
                        {shortUrl}
                      </a>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      <CopyButton
                        value={shortUrl}
                        label="Copy"
                        size="sm"
                      />

                      <Button asChild variant="secondary" size="sm">
                        <a
                          href={shortUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Open
                          <IconExternalLink
                            className="h-3.5 w-3.5"
                            stroke={1.75}
                            aria-hidden="true"
                          />
                        </a>
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleReset}
                      >
                        Reset
                      </Button>
                    </div>
                  </div>
                )}
              </Card>

              <p className="mt-3 text-[13px] text-[var(--text-muted)]">
                No account required for instant links.{" "}
                {isAuthenticated ? (
                  <Link
                    to="/app/dashboard"
                    className="font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent)]"
                  >
                    Go to your dashboard
                  </Link>
                ) : (
                  <Link
                    to="/sign-up"
                    className="font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent)]"
                  >
                    Create a free workspace
                  </Link>
                )}{" "}
                for custom aliases and link history.
              </p>
            </div>

            {/* Product preview */}
            <Card className="overflow-hidden border-[var(--border)] bg-[var(--surface)]">
              <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-subtle)]/60 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[12px] font-medium text-[var(--text-primary)]">
                    {SHORT_DOMAIN_HOST}
                  </span>

                  <Badge variant="success">Live</Badge>
                </div>

                <span className="text-[11px] font-medium text-[var(--text-muted)]">
                  Workspace preview
                </span>
              </div>

              <div className="divide-y divide-[var(--border)]">
                {PREVIEW_LINKS.map((item) => (
                  <div
                    key={item.short}
                    className="flex items-center justify-between gap-4 px-4 py-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-mono text-[13px] font-medium text-[var(--text-primary)]">
                          {item.short}
                        </span>

                        {item.custom && (
                          <Badge variant="accent">Custom</Badge>
                        )}
                      </div>

                      <p className="mt-0.5 truncate font-mono text-[12px] text-[var(--text-muted)]">
                        {item.destination}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <span className="font-mono text-[13px] font-medium tabular-nums text-[var(--text-primary)]">
                        {item.clicks}
                      </span>

                      <p className="text-[11px] text-[var(--text-muted)]">
                        clicks
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-[12px] text-[var(--text-secondary)]">
                <span>Search by code, alias, or destination</span>

                <Link
                  to={isAuthenticated ? "/app/links" : "/features"}
                  className="font-medium text-[var(--text-primary)] hover:underline"
                >
                  {isAuthenticated ? "Open links" : "See features"}
                </Link>
              </div>
            </Card>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="border-t border-[var(--border)] bg-[var(--surface)] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-[520px]">
                <p className="text-[12px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                  Workflow
                </p>

                <h2 className="mt-2 text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[34px]">
                  Three steps from paste to redirect.
                </h2>
              </div>

              <Button asChild variant="secondary" size="sm">
                <Link to="/features">Explore all features</Link>
              </Button>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
              {WORKFLOW_STEPS.map((item) => (
                <Card
                  key={item.step}
                  className="flex flex-col justify-between bg-[var(--bg)] p-6"
                >
                  <div>
                    <span className="font-mono text-[12px] font-medium text-[var(--accent)]">
                      {item.step}
                    </span>

                    <h3 className="mt-3 text-[17px] font-semibold tracking-[-0.015em]">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-[var(--border)] pt-3.5">
                    <code className="font-mono text-[12px] text-[var(--text-secondary)]">
                      {item.spec}
                    </code>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Capabilities overview */}
        <section className="border-t border-[var(--border)] py-16 sm:py-24">
          <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
            <div className="max-w-[560px]">
              <p className="text-[12px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                Capabilities
              </p>

              <h2 className="mt-2 text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[34px]">
                Built for speed, clarity, and control.
              </h2>

              <p className="mt-3 text-[15px] leading-relaxed text-[var(--text-secondary)]">
                Start anonymously on the home page, then scale into a signed-in workspace with
                custom slugs, filtering, and link inspection.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Custom aliases */}
              <Card className="flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[17px] font-semibold tracking-[-0.015em]">
                      Custom aliases
                    </h3>

                    <Badge variant="accent">Account</Badge>
                  </div>

                  <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                    Claim memorable paths for campaigns, docs, and product launches with built-in
                    conflict detection.
                  </p>
                </div>

                <div className="mt-6 flex items-center overflow-hidden rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)]">
                  <span className="border-r border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 font-mono text-[12px] text-[var(--text-secondary)]">
                    {SHORT_DOMAIN_HOST}/
                  </span>

                  <span className="px-3 py-2 font-mono text-[13px] font-medium text-[var(--text-primary)]">
                    spring-launch
                  </span>
                </div>
              </Card>

              {/* Searchable links */}
              <Card className="flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[17px] font-semibold tracking-[-0.015em]">
                      Searchable link index
                    </h3>

                    <Badge variant="neutral">Workspace</Badge>
                  </div>

                  <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                    Filter by custom or auto-generated codes, sort by date or destination, and copy
                    any link in one click.
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 text-[12px] font-medium text-[var(--text-primary)]">
                    All links
                  </span>

                  <span className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[12px] text-[var(--text-secondary)]">
                    Custom
                  </span>

                  <span className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[12px] text-[var(--text-secondary)]">
                    Auto
                  </span>

                  <span className="ml-auto font-mono text-[12px] text-[var(--text-muted)]">
                    Newest · Code A–Z
                  </span>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* FAQ preview */}
        <section
          id="faq"
          className="border-t border-[var(--border)] bg-[var(--surface)] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.8fr]">
              <div>
                <p className="text-[12px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                  FAQs
                </p>

                <h2 className="mt-2 text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[34px]">
                  Common questions.
                </h2>

                <p className="mt-3 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                  Quick answers on link limits, custom aliases, redirects, and account sessions.
                </p>

                <Button
                  asChild
                  variant="secondary"
                  size="sm"
                  className="mt-5"
                >
                  <Link to="/faqs">View all FAQs</Link>
                </Button>
              </div>

              <Accordion type="single" defaultValue="account-required">
                {CORE_FAQS.map((item) => (
                  <AccordionItem
                    key={item.id}
                    value={item.id}
                  >
                    <AccordionTrigger>
                      {item.question}
                    </AccordionTrigger>

                    <AccordionContent>
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <MarketingFooter />
    </div>
  );
}
