import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, ArrowUpRight, Link2, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { createPublicShortLink } from "@/api/links";
import { normalizeApiError } from "@/api/errors";
import { MarketingNavbar } from "@/components/layout/marketing-navbar";
import { MarketingFooter } from "@/components/layout/marketing-footer";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { SHORT_DOMAIN_HOST } from "@/lib/env";
import { normalizeUrlInput } from "@/lib/utils";

const publicShortenSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "Enter a URL to shorten.")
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

type PublicShortenValues = z.infer<typeof publicShortenSchema>;

const STEPS = [
  {
    step: "01",
    title: "Paste your destination",
    description:
      "Drop any long URL into Quitly. We validate the destination so broken links never go live.",
  },
  {
    step: "02",
    title: "Generate a clean link",
    description:
      "Get an instant short URL right here, or sign in to claim a custom alias on your domain.",
  },
  {
    step: "03",
    title: "Share and manage",
    description:
      "Copy in one click, search every link you have created, and keep your workspace organized.",
  },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: "Custom aliases",
    description:
      "Sign in to replace opaque strings with memorable paths like /launch or /docs.",
    sample: `${SHORT_DOMAIN_HOST}/launch`,
  },
  {
    icon: Zap,
    title: "Instant redirects",
    description:
      "Every short link resolves directly through the backend redirect service without interstitial pages.",
    sample: "GET /{code} -> 302",
  },
  {
    icon: Link2,
    title: "Link management",
    description:
      "Search destinations, sort by date or short code, copy with one click, and audit your saved links.",
    sample: "Search · Sort · Copy",
  },
  {
    icon: ShieldCheck,
    title: "Secure accounts",
    description:
      "Email verification, Google sign-in, password reset flows, and HttpOnly refresh cookie sessions.",
    sample: "Verified sessions",
  },
];

const FAQS = [
  {
    question: "Do I need an account to shorten a link?",
    answer:
      "No. Anyone can shorten standard URLs directly from the home page. A free account is only needed for custom aliases and managing saved links in the dashboard.",
  },
  {
    question: "How do short links redirect?",
    answer:
      "When someone opens a Quitly link, the backend resolves the short code and redirects directly to your destination URL.",
  },
  {
    question: "Can I use my own domain?",
    answer:
      "The frontend reads the configured VITE_SHORT_DOMAIN environment variable so your short links match whichever domain your backend serves.",
  },
  {
    question: "How is my session protected?",
    answer:
      "Quitly uses verified accounts, short-lived in-memory access tokens, and HttpOnly refresh cookies rather than storing credentials in local storage.",
  },
];

export function LandingPage() {
  useDocumentTitle("Quitly — Short links without the noise");
  const [shortUrl, setShortUrl] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PublicShortenValues>({
    resolver: zodResolver(publicShortenSchema),
    defaultValues: { url: "" },
  });

  const onSubmit = async (values: PublicShortenValues) => {
    setServerError(null);
    setShortUrl(null);
    try {
      const result = await createPublicShortLink(normalizeUrlInput(values.url));
      setShortUrl(result.shortUrl);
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
    reset({ url: "" });
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      <MarketingNavbar />

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-[1120px] px-4 pb-20 pt-16 sm:px-6 sm:pb-28 sm:pt-24">
          <div className="max-w-[760px]">
            <p className="text-[12px] font-medium uppercase tracking-wider text-[var(--accent)]">
              URL Shortener
            </p>

            <h1 className="mt-4 text-[48px] font-semibold leading-[1.1] tracking-[-0.02em] text-[var(--text-primary)] sm:text-[64px]">
              Short links,{" "}
              <em className="font-serif font-normal italic text-[var(--accent)]">
                quietly
              </em>{" "}
              reliable.
            </h1>

            <p className="mt-5 max-w-[560px] text-[16px] leading-[1.5] text-[var(--text-secondary)]">
              Turn unwieldy URLs into clean, memorable links in seconds, with custom aliases and link management when you sign in.
            </p>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-8 max-w-[580px]"
              noValidate
            >
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="min-w-0 flex-1">
                  <label htmlFor="hero-url-input" className="sr-only">
                    Paste a long URL
                  </label>
                  <Input
                    id="hero-url-input"
                    type="url"
                    inputMode="url"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="Paste a long URL (https://example.com/your-link)"
                    error={Boolean(errors.url)}
                    className="h-11 bg-[var(--surface)]"
                    {...register("url")}
                  />
                </div>

                <Button type="submit" size="lg" loading={isSubmitting} className="shrink-0">
                  <span>{isSubmitting ? "Shortening..." : "Shorten URL"}</span>
                  {!isSubmitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                </Button>
              </div>

              {errors.url && (
                <p role="alert" className="mt-2 text-[13px] text-[var(--danger)]">
                  {errors.url.message}
                </p>
              )}

              {serverError && (
                <p
                  role="alert"
                  className="mt-3 rounded-[8px] border border-[#fecaca] bg-[var(--danger-soft)] px-3.5 py-2.5 text-[13px] text-[var(--danger)]"
                >
                  {serverError}
                </p>
              )}
            </form>

            {shortUrl && (
              <div
                aria-live="polite"
                className="mt-4 flex max-w-[580px] flex-col justify-between gap-3 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-subtle)] sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-[var(--text-secondary)]">
                    Your short URL
                  </p>
                  <a
                    href={shortUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 block break-all font-mono text-[15px] font-medium text-[var(--accent)] hover:underline"
                  >
                    {shortUrl}
                  </a>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <CopyButton value={shortUrl} label="Copy" size="sm" />
                  <Button asChild variant="secondary" size="sm">
                    <a href={shortUrl} target="_blank" rel="noopener noreferrer">
                      Open
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
                    New link
                  </Button>
                </div>
              </div>
            )}

            <p className="mt-3 text-[12px] text-[var(--text-secondary)]">
              No account needed for standard links.{" "}
              <Link to="/sign-up" className="font-medium text-[var(--accent)] hover:underline">
                Create a free account
              </Link>{" "}
              for custom aliases and link history.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="border-t border-[var(--border)] bg-[var(--surface)] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
            <div className="max-w-[520px]">
              <p className="text-[12px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                How it works
              </p>
              <h2 className="mt-2 text-[32px] font-semibold leading-[1.15] tracking-[-0.02em]">
                Three steps from paste to share.
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-[12px] border border-[var(--border)] bg-[var(--bg)] p-6"
                >
                  <span className="font-mono text-[12px] font-medium text-[var(--accent)]">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-[20px] font-semibold tracking-[-0.02em]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[16px] leading-[1.5] text-[var(--text-secondary)]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-t border-[var(--border)] py-20 sm:py-24">
          <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
            <div className="max-w-[540px]">
              <p className="text-[12px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Features
              </p>
              <h2 className="mt-2 text-[32px] font-semibold leading-[1.15] tracking-[-0.02em]">
                Everything you need, nothing extra.
              </h2>
              <p className="mt-3 text-[16px] leading-[1.5] text-[var(--text-secondary)]">
                Designed around speed, predictable behavior, and clear organization.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2">
              {FEATURES.map(({ icon: Icon, title, description, sample }) => (
                <article
                  key={title}
                  className="flex flex-col justify-between rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-6"
                >
                  <div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[var(--accent-soft)] text-[var(--accent)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-5 text-[20px] font-semibold tracking-[-0.02em]">
                      {title}
                    </h3>
                    <p className="mt-2 text-[16px] leading-[1.5] text-[var(--text-secondary)]">
                      {description}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-[var(--border)] pt-4">
                    <code className="font-mono text-[12px] text-[var(--text-secondary)]">
                      {sample}
                    </code>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="border-t border-[var(--border)] bg-[var(--surface)] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_2fr]">
              <div>
                <p className="text-[12px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  FAQ
                </p>
                <h2 className="mt-2 text-[32px] font-semibold leading-[1.15] tracking-[-0.02em]">
                  Common questions.
                </h2>
              </div>

              <dl className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
                {FAQS.map((item) => (
                  <div key={item.question} className="py-6">
                    <dt className="text-[16px] font-semibold text-[var(--text-primary)]">
                      {item.question}
                    </dt>
                    <dd className="mt-2 text-[16px] leading-[1.5] text-[var(--text-secondary)]">
                      {item.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-[var(--border)] py-20 sm:py-24">
          <div className="mx-auto flex max-w-[1120px] flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-[32px] font-semibold leading-[1.15] tracking-[-0.02em]">
                Ready for cleaner links.
              </h2>
              <p className="mt-2 text-[16px] text-[var(--text-secondary)]">
                Create your account to claim custom aliases and manage all your links.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Button asChild variant="secondary" size="lg">
                <Link to="/sign-in">Sign in</Link>
              </Button>
              <Button asChild size="lg">
                <Link to="/sign-up">
                  Get started
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
