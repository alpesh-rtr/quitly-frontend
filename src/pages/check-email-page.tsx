import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { IconMail } from "@tabler/icons-react";
import { resendVerificationEmail } from "@/api/auth";
import { getErrorMessage } from "@/api/errors";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/features/auth/auth-shell";
import { useDocumentTitle } from "@/hooks/use-document-title";

const RESEND_COOLDOWN_SECONDS = 30;

const MAIL_PROVIDERS: Record<string, { name: string; url: string }> = {
  "gmail.com": { name: "Gmail", url: "https://mail.google.com" },
  "googlemail.com": { name: "Gmail", url: "https://mail.google.com" },
  "outlook.com": { name: "Outlook", url: "https://outlook.live.com/mail" },
  "hotmail.com": { name: "Outlook", url: "https://outlook.live.com/mail" },
  "live.com": { name: "Outlook", url: "https://outlook.live.com/mail" },
  "yahoo.com": { name: "Yahoo Mail", url: "https://mail.yahoo.com" },
  "icloud.com": { name: "iCloud Mail", url: "https://www.icloud.com/mail" },
  "proton.me": { name: "Proton Mail", url: "https://mail.proton.me" },
  "protonmail.com": { name: "Proton Mail", url: "https://mail.proton.me" },
};

function getMailProvider(email: string) {
  const domain = email.split("@")[1]?.toLowerCase();
  return domain ? MAIL_PROVIDERS[domain] ?? null : null;
}

export function CheckEmailPage() {
  useDocumentTitle("Check your email");
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email") || "";
  const provider = email ? getMailProvider(email) : null;

  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (!email || resending || cooldown > 0) return;
    setResending(true);
    setStatus(null);
    try {
      const message = await resendVerificationEmail(email);
      setStatus({ type: "success", message });
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setStatus({
        type: "error",
        message: getErrorMessage(err, "Couldn't resend the email. Try again in a moment."),
      });
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthShell
      title="Check your email"
      description="One step left before you can sign in."
      footer={
        <>
          Wrong address?{" "}
          <Link to="/sign-up" className="font-medium text-[var(--accent)] hover:underline">
            Sign up again
          </Link>
        </>
      }
    >
      <div className="space-y-8">
        {/* Message */}
        <div>
          <IconMail
            className="h-8 w-8 text-[var(--primary)]"
            stroke={1.75}
            aria-hidden="true"
          />

          {email ? (
            <>
              <p className="mt-6 text-[14px] text-[var(--text-secondary)]">
                We sent a verification link to
              </p>
              <p className="mt-1 break-all text-[18px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                {email}
              </p>
            </>
          ) : (
            <p className="mt-6 text-[16px] font-medium text-[var(--text-primary)]">
              We sent a verification link to your email.
            </p>
          )}

          <p className="mt-4 text-[13px] leading-[1.6] text-[var(--text-secondary)]">
            Open the link to activate your account. It can take a minute to arrive. If it's
            missing, check spam or promotions.
          </p>
        </div>

        {/* Actions */}
        <div className="space-y-4">
          {provider ? (
            <Button asChild className="h-11 w-full">
              <a href={provider.url} target="_blank" rel="noopener noreferrer">
                Open {provider.name}
              </a>
            </Button>
          ) : (
            <Button asChild className="h-11 w-full">
              <Link to="/sign-in">Back to sign in</Link>
            </Button>
          )}

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[13px]">
            {provider ? (
              <Link
                to="/sign-in"
                className="font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
              >
                Back to sign in
              </Link>
            ) : (
              <span />
            )}

            {email && (
              <p className="text-[var(--text-secondary)]">
                Didn't get it?{" "}
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resending || cooldown > 0}
                  className="cursor-pointer font-medium tabular-nums text-[var(--accent)] hover:underline disabled:cursor-not-allowed disabled:text-[var(--text-muted)] disabled:no-underline"
                >
                  {resending ? "Sending…" : cooldown > 0 ? `Resend in ${cooldown}s` : "Resend"}
                </button>
              </p>
            )}
          </div>

          {/* Status: plain text, no box */}
          <p
            role={status?.type === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`min-h-[20px] text-[13px] ${status?.type === "error" ? "text-[var(--danger)]" : "text-[var(--success)]"
              }`}
          >
            {status?.message}
          </p>
        </div>
      </div>
    </AuthShell>
  );
}