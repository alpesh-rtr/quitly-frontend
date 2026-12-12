import { useState } from "react";
import { Link } from "react-router-dom";
import { IconCheck, IconMinus } from "@tabler/icons-react";
import { MarketingFooter } from "@/components/layout/marketing-footer";
import { MarketingNavbar } from "@/components/layout/marketing-navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/features/auth/use-auth";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { SHORT_DOMAIN_HOST } from "@/lib/env";

const COMPARISON_ROWS = [
  {
    feature: "Instant short URLs",
    anonymous: true,
    account: true,
    detail: "Generate compact links with URL validation.",
  },
  {
    feature: "Direct 302 redirects",
    anonymous: true,
    account: true,
    detail: "No interstitial pages or countdown screens.",
  },
  {
    feature: "Custom link aliases",
    anonymous: false,
    account: true,
    detail: `Claim readable paths on ${SHORT_DOMAIN_HOST}/...`,
  },
  {
    feature: "Saved link workspace",
    anonymous: false,
    account: true,
    detail: "Access every link across sessions and devices.",
  },
  {
    feature: "Search, filter, and sort",
    anonymous: false,
    account: true,
    detail: "Filter custom vs. auto codes and sort by date or URL.",
  },
  {
    feature: "Click counters",
    anonymous: false,
    account: true,
    detail: "Inspect total redirects from your dashboard and table.",
  },
  {
    feature: "Link deletion",
    anonymous: false,
    account: true,
    detail: "Remove active links immediately with confirmation.",
  },
];

export function FeaturesPage() {
  useDocumentTitle("Features — Quitly");
  const { isAuthenticated } = useAuth();
  const [slugPreview, setSlugPreview] = useState("spring-launch");

  const sanitizedSlug = slugPreview
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      <MarketingNavbar />

      <main>
        {/* Header */}
        <section className="mx-auto max-w-[1120px] px-4 pb-12 pt-12 sm:px-6 sm:pb-16 sm:pt-20">
          <div className="max-w-[680px]">
            <Badge variant="outline" className="px-2.5 py-1 text-[12px] text-[var(--text-secondary)]">
              Platform features
            </Badge>
            <h1 className="mt-4 text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[48px]">
              Focused tooling from first link to full catalog.
            </h1>
            <p className="mt-4 text-[16px] leading-[1.6] text-[var(--text-secondary)]">
              Everything in Quitly is built around fast link creation, readable custom aliases, and
              a structured workspace that stays quick as your link library grows.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              {isAuthenticated ? (
                <Button asChild size="lg">
                  <Link to="/app/dashboard">Open workspace</Link>
                </Button>
              ) : (
                <Button asChild size="lg">
                  <Link to="/sign-up">Create free account</Link>
                </Button>
              )}
              <Button asChild variant="secondary" size="lg">
                <Link to="/faqs">Read FAQs</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Tabbed deep dives */}
        <section className="border-t border-[var(--border)] bg-[var(--surface)] py-14 sm:py-20">
          <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
            <Tabs defaultValue="creation">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-[24px] font-semibold tracking-[-0.02em] sm:text-[28px]">
                    Core capabilities
                  </h2>
                  <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
                    Switch tabs to inspect creation, organization, and security details.
                  </p>
                </div>

                <TabsList className="w-full overflow-x-auto sm:w-auto">
                  <TabsTrigger value="creation">Link creation</TabsTrigger>
                  <TabsTrigger value="workspace">Workspace</TabsTrigger>
                  <TabsTrigger value="security">Security & routing</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="creation" className="mt-8">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <Card className="bg-[var(--bg)] p-6">
                    <Badge variant="accent">Custom aliases</Badge>
                    <h3 className="mt-3 text-[19px] font-semibold tracking-[-0.02em]">
                      Predictable, human-readable paths
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                      Replace opaque generated strings with memorable slugs up to 50 characters.
                      Validation prevents malformed characters and catches duplicate aliases before
                      publishing.
                    </p>

                    <div className="mt-6 space-y-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface)] p-4">
                      <label
                        htmlFor="feature-slug-preview"
                        className="block text-[12px] font-medium text-[var(--text-secondary)]"
                      >
                        Try an alias preview
                      </label>
                      <Input
                        id="feature-slug-preview"
                        value={slugPreview}
                        onChange={(e) => setSlugPreview(e.target.value)}
                        placeholder="spring-launch"
                        className="font-mono text-[13px]"
                      />
                      <p className="pt-1 font-mono text-[13px] text-[var(--text-primary)]">
                        {SHORT_DOMAIN_HOST}/
                        <span className="text-[var(--accent)]">{sanitizedSlug || "my-link"}</span>
                      </p>
                    </div>
                  </Card>

                  <Card className="flex flex-col justify-between bg-[var(--bg)] p-6">
                    <div>
                      <Badge variant="neutral">Validation & normalization</Badge>
                      <h3 className="mt-3 text-[19px] font-semibold tracking-[-0.02em]">
                        Clean destinations every time
                      </h3>
                      <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                        URLs entered without a protocol are normalized automatically and verified as
                        valid HTTP or HTTPS destinations before reaching the API.
                      </p>
                    </div>

                    <div className="mt-6 space-y-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-[12px]">
                      <div className="flex items-center justify-between text-[var(--text-muted)]">
                        <span>Input</span>
                        <span>Normalized</span>
                      </div>
                      <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-2">
                        <span className="truncate text-[var(--text-secondary)]">
                          docs.quitly.site/guide
                        </span>
                        <span className="truncate text-[var(--text-primary)]">
                          https://docs.quitly.site/guide
                        </span>
                      </div>
                    </div>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="workspace" className="mt-8">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <Card className="bg-[var(--bg)] p-6">
                    <Badge variant="neutral">Search & filtering</Badge>
                    <h3 className="mt-3 text-[19px] font-semibold tracking-[-0.02em]">
                      Find any link in milliseconds
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                      Filter across All, Custom, and Auto-generated links, search by short code,
                      alias, or destination hostname, and sort chronologically or alphabetically.
                    </p>
                    <ul className="mt-5 space-y-2 text-[13px] text-[var(--text-secondary)]">
                      <li>• Instant client-side search across short URLs and destinations</li>
                      <li>• Tabular click counters and creation timestamps</li>
                      <li>• Responsive table on desktop, compact cards on mobile</li>
                    </ul>
                  </Card>

                  <Card className="bg-[var(--bg)] p-6">
                    <Badge variant="neutral">Inspection & control</Badge>
                    <h3 className="mt-3 text-[19px] font-semibold tracking-[-0.02em]">
                      One-click copy and safe deletion
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                      Inspect full destination URLs in a dedicated details dialog, copy either the
                      short link or original target, and confirm permanent deletion through an
                      accessible alert dialog.
                    </p>
                    <ul className="mt-5 space-y-2 text-[13px] text-[var(--text-secondary)]">
                      <li>• Optimistic clipboard feedback with toast notifications</li>
                      <li>• Keyboard-navigable dropdown action menus</li>
                      <li>• Confirmation safeguard before retiring an active code</li>
                    </ul>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="security" className="mt-8">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <Card className="bg-[var(--bg)] p-6">
                    <Badge variant="success">Direct 302 routing</Badge>
                    <h3 className="mt-3 text-[19px] font-semibold tracking-[-0.02em]">
                      Zero interstitial friction
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                      Visitors clicking a Quitly short URL are redirected directly by the backend
                      service with no splash screens or third-party tracking wrappers.
                    </p>
                    <div className="mt-6 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-[12px] text-[var(--text-secondary)]">
                      GET /launch → 302 Found → Location: https://...
                    </div>
                  </Card>

                  <Card className="bg-[var(--bg)] p-6">
                    <Badge variant="outline">Session architecture</Badge>
                    <h3 className="mt-3 text-[19px] font-semibold tracking-[-0.02em]">
                      Verified accounts & cookie refresh
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                      Sign up with email verification or Google OAuth. Short-lived access tokens stay
                      in memory while sessions renew through HttpOnly refresh cookies.
                    </p>
                    <div className="mt-6 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-[12px] text-[var(--text-secondary)]">
                      Email verification · Google OAuth · Password reset
                    </div>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </section>

        {/* Comparison matrix */}
        <section className="border-t border-[var(--border)] py-14 sm:py-20">
          <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
            <div className="max-w-[540px]">
              <h2 className="text-[24px] font-semibold tracking-[-0.02em] sm:text-[28px]">
                Instant shortening vs. Workspace account
              </h2>
              <p className="mt-2 text-[14px] text-[var(--text-secondary)]">
                Use the home page shortener immediately, or sign in for full link lifecycle
                management.
              </p>
            </div>

            <Card className="mt-8 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[var(--surface-subtle)]/60 hover:bg-[var(--surface-subtle)]/60">
                    <TableHead>Capability</TableHead>
                    <TableHead className="w-[150px] text-center">No account</TableHead>
                    <TableHead className="w-[180px] text-center">Free account</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {COMPARISON_ROWS.map((row) => (
                    <TableRow key={row.feature}>
                      <TableCell>
                        <p className="font-medium text-[var(--text-primary)]">{row.feature}</p>
                        <p className="text-[12px] text-[var(--text-secondary)]">{row.detail}</p>
                      </TableCell>
                      <TableCell className="text-center">
                        {row.anonymous ? (
                          <IconCheck
                            className="mx-auto h-4 w-4 text-[var(--success)]"
                            stroke={2}
                            aria-label="Included"
                          />
                        ) : (
                          <IconMinus
                            className="mx-auto h-4 w-4 text-[var(--text-muted)]"
                            stroke={1.75}
                            aria-label="Not included"
                          />
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {row.account ? (
                          <IconCheck
                            className="mx-auto h-4 w-4 text-[var(--success)]"
                            stroke={2}
                            aria-label="Included"
                          />
                        ) : (
                          <IconMinus
                            className="mx-auto h-4 w-4 text-[var(--text-muted)]"
                            stroke={1.75}
                            aria-label="Not included"
                          />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-[var(--border)] bg-[var(--surface)] py-14 sm:py-18">
          <div className="mx-auto flex max-w-[1120px] flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-[24px] font-semibold tracking-[-0.02em] sm:text-[28px]">
                Start shortening in seconds.
              </h2>
              <p className="mt-1.5 text-[14px] text-[var(--text-secondary)]">
                Create a free workspace or test a public short link directly on the home page.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button asChild variant="secondary">
                <Link to="/">Try shortener</Link>
              </Button>
              <Button asChild>
                <Link to={isAuthenticated ? "/app/dashboard" : "/sign-up"}>
                  {isAuthenticated ? "Open dashboard" : "Get started"}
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
