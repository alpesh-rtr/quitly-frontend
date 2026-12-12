import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { IconCheck } from "@tabler/icons-react";
import { forgotPassword } from "@/api/auth";
import { normalizeApiError } from "@/api/errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/features/auth/auth-shell";
import { useDocumentTitle } from "@/hooks/use-document-title";

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .email("Enter a valid email address."),
});

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordPage() {
  useDocumentTitle("Forgot password");
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordValues) => {
    setServerError(null);
    try {
      const msg = await forgotPassword(values.email);
      setSentMessage(msg);
    } catch (err) {
      const normalized = normalizeApiError(
        err,
        "We could not send the reset link. Please try again."
      );
      setServerError(normalized.message);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      description="Enter your account email and we will send a password reset link."
      footer={
        <>
          Remembered it?{" "}
          <Link to="/sign-in" className="font-medium text-[var(--accent)] hover:underline">
            Back to sign in
          </Link>
        </>
      }
    >
      {sentMessage ? (
        <div className="space-y-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border border-[var(--success-border)] bg-[var(--success-soft)] text-[var(--success)]">
            <IconCheck className="h-5 w-5" stroke={2} aria-hidden="true" />
          </div>
          <p className="text-[14px] text-[var(--text-primary)]">{sentMessage}</p>
          <Button asChild className="w-full">
            <Link to="/sign-in">Back to sign in</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="forgot-email">Email</Label>
            <Input
              id="forgot-email"
              type="email"
              autoComplete="email"
              inputMode="email"
              spellCheck={false}
              placeholder="you@company.com"
              error={Boolean(errors.email)}
              className="mt-1.5"
              {...register("email")}
            />
            {errors.email && (
              <p role="alert" className="mt-1.5 text-[12px] text-[var(--danger)]">
                {errors.email.message}
              </p>
            )}
          </div>

          {serverError && (
            <p
              role="alert"
              className="rounded-[8px] border border-[#fecaca] bg-[var(--danger-soft)] px-3 py-2 text-[13px] text-[var(--danger)]"
            >
              {serverError}
            </p>
          )}

          <Button type="submit" className="w-full" loading={isSubmitting}>
            {isSubmitting ? "Sending reset link..." : "Send reset link"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
