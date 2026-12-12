import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { IconSearch } from "@tabler/icons-react";
import { MarketingFooter } from "@/components/layout/marketing-footer";
import { MarketingNavbar } from "@/components/layout/marketing-navbar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/features/auth/use-auth";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { SHORT_DOMAIN_HOST } from "@/lib/env";

type FaqCategory = "all" | "getting-started" | "links" | "security" | "configuration";

interface FaqEntry {
  id: string;
  category: Exclude<FaqCategory, "all">;
  question: string;
  answer: string;
}

const CATEGORIES: { key: FaqCategory; label: string }[] = [
  { key: "all", label: "All" },
  { key: "getting-started", label: "Getting started" },
  { key: "links", label: "Links & aliases" },
  { key: "security", label: "Account & security" },
  { key: "configuration", label: "Configuration" },
];

const FAQ_ENTRIES: FaqEntry[] = [
  {
    id: "no-account",
    category: "getting-started",
    question: "Do I need an account to shorten a link?",
    answer:
      "No. Anyone can paste a standard HTTP or HTTPS URL on the home page and generate a short link immediately. A free account is only required when you want custom aliases, saved link history, and click counts.",
  },
  {
    id: "how-to-start",
    category: "getting-started",
    question: "What happens when I paste a URL without https://?",
    answer:
      "Quitly normalizes URLs missing a protocol by prepending https:// before validating and submitting them, so pasted domains like example.com/docs work cleanly.",
  },
  {
    id: "custom-alias-rules",
    category: "links",
    question: "What characters are allowed in a custom alias?",
    answer:
      "Custom aliases can be up to 50 characters long and may use letters, numbers, hyphens, and underscores. Leaving the alias field blank lets Quitly generate a compact code automatically.",
  },
  {
    id: "duplicate-alias",
    category: "links",
    question: "What if the custom alias I want is already taken?",
    answer:
      "If another link already uses that alias, the API rejects the request and the form displays an inline error on the alias field so you can choose a different slug without losing your destination URL.",
  },
  {
    id: "redirect-speed",
    category: "links",
    question: "Do Quitly links show an ad or preview page before redirecting?",
    answer:
      "No. Every short URL resolves through the backend redirect endpoint directly to your destination URL using a standard HTTP redirect.",
  },
  {
    id: "delete-link",
    category: "links",
    question: "What happens when I delete a link from my workspace?",
    answer:
      "Deleting a link removes the short code from your account and immediately stops redirecting visitors who open that URL. Because this cannot be undone, Quitly asks for confirmation before deleting.",
  },
  {
    id: "session-protection",
    category: "security",
    question: "How is my Quitly session protected?",
    answer:
      "Quitly stores short-lived access tokens in memory rather than local storage and refreshes sessions through HttpOnly cookies. Accounts can sign in with verified email credentials or Google OAuth.",
  },
  {
    id: "verification-email",
    category: "security",
    question: "Why do I need to verify my email address?",
    answer:
      "Email verification confirms that you own the address tied to your saved links and enables secure password resets. If an email does not arrive, you can resend it from the verification screen after a short cooldown.",
  },
  {
    id: "custom-domain-env",
    category: "configuration",
    question: "Can I use my own short domain with Quitly?",
    answer: `Yes. The frontend reads the VITE_SHORT_DOMAIN environment variable (currently displaying ${SHORT_DOMAIN_HOST}) so every generated link and preview reflects the domain your backend serves.`,
  },
  {
    id: "api-base",
    category: "configuration",
    question: "How does the frontend connect to the backend service?",
    answer:
      "All shortening, authentication, and workspace link queries route through the configured VITE_API_BASE_URL endpoint with credentialed requests for session cookies.",
  },
];

export function FaqsPage() {
  useDocumentTitle("FAQs — Quitly");
  const { isAuthenticated } = useAuth();
  const [category, setCategory] = useState<FaqCategory>("all");
  const [search, setSearch] = useState("");

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAQ_ENTRIES.filter((entry) => {
      if (category !== "all" && entry.category !== category) return false;
      if (!q) return true;
      return (
        entry.question.toLowerCase().includes(q) || entry.answer.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      <MarketingNavbar />

      <main>
        {/* Header */}
        <section className="mx-auto max-w-[1120px] px-4 pb-10 pt-12 sm:px-6 sm:pb-12 sm:pt-20">
          <div className="max-w-[640px]">
            <Badge variant="outline" className="px-2.5 py-1 text-[12px] text-[var(--text-secondary)]">
              FAQs
            </Badge>
            <h1 className="mt-4 text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[48px]">
              Answers to common questions.
            </h1>
            <p className="mt-4 text-[16px] leading-[1.6] text-[var(--text-secondary)]">
              Everything you need to know about shortening URLs, claiming custom aliases, and
              managing links in Quitly.
            </p>
          </div>

          {/* Search and category filter */}
          <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <Tabs value={category} onValueChange={(v) => setCategory(v as FaqCategory)} className="w-auto">
              <TabsList className="w-full overflow-x-auto sm:w-auto">
                {CATEGORIES.map((cat) => (
                  <TabsTrigger key={cat.key} value={cat.key}>
                    {cat.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <div className="relative w-full lg:w-72">
              <IconSearch
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                stroke={1.75}
                aria-hidden="true"
              />
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search questions..."
                aria-label="Search frequently asked questions"
                className="pl-9"
              />
            </div>
          </div>
        </section>

        {/* Accordion list */}
        <section className="mx-auto max-w-[1120px] px-4 pb-16 sm:px-6 sm:pb-24">
          {filteredFaqs.length === 0 ? (
            <Card className="p-10 text-center">
              <p className="text-[15px] font-medium text-[var(--text-primary)]">
                No matching questions
              </p>
              <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                Try another search term or view all categories.
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                }}
              >
                Reset filters
              </Button>
            </Card>
          ) : (
            <Card className="px-6 py-2">
              <Accordion
                type="multiple"
                defaultValue={[filteredFaqs[0].id]}
                className="border-y-0"
              >
                {filteredFaqs.map((item) => (
                  <AccordionItem key={item.id} value={item.id}>
                    <AccordionTrigger>{item.question}</AccordionTrigger>
                    <AccordionContent>{item.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Card>
          )}

          {/* Support / Next action */}
          <Card className="mt-10 flex flex-col items-start justify-between gap-5 bg-[var(--surface-subtle)]/50 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-[17px] font-semibold tracking-[-0.015em]">
                Ready to try it for yourself?
              </h2>
              <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
                Shorten a link on the home page or inspect the full feature breakdown.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button asChild variant="secondary">
                <Link to="/features">Explore features</Link>
              </Button>
              <Button asChild>
                <Link to={isAuthenticated ? "/app/dashboard" : "/sign-up"}>
                  {isAuthenticated ? "Open workspace" : "Create free account"}
                </Link>
              </Button>
            </div>
          </Card>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
