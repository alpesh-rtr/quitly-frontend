import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { IconAlertCircle, IconCheck } from "@tabler/icons-react";
import { completePasswordReset } from "@/api/auth";
import { normalizeApiError } from "@/api/errors";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/features/auth/auth-shell";
import { PasswordInput } from "@/features/auth/password-input";
import { getPasswordStrength, passwordFieldSchema } from "@/features/auth/password-validation";
import { useDocumentTitle } from "@/hooks/use-document-title";

const resetPasswordSchema = z
  .object({
    newPassword: passwordFieldSchema,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

export function ResetPasswordPage() {
  useDocumentTitle("Reset password");
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPasswordValue = useWatch({ control, name: "newPassword" }) ?? "";
  const strength = useMemo(() => getPasswordStrength(newPasswordValue), [newPasswordValue]);

  const onSubmit = async (values: ResetPasswordValues) => {
    if (!token) return;
    setServerError(null);
    try {
      const msg = await completePasswordReset({
        token,
        newPassword: values.newPassword,
      });
      setSuccessMessage(msg);
    } catch (err) {
      const normalized = normalizeApiError(
        err,
        "This reset link is invalid or has expired. Request a new one."
      );
      setServerError(normalized.message);
    }
  };

  return (
    <AuthShell
      title="Set a new password"
      description="Choose a new password for your Quitly account."
      footer={
        !successMessage ? (
          <>
            Need a new link?{" "}
            <Link
              to="/forgot-password"
              className="font-medium text-[var(--accent)] hover:underline"
            >
              Request password reset
            </Link>
          </>
        ) : undefined
      }
    >
      {!token ? (
        <div className="space-y-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)]">
            <IconAlertCircle className="h-5 w-5" stroke={1.75} aria-hidden="true" />
          </div>
          <p role="alert" className="text-[14px] text-[var(--danger)]">
            This password reset link is missing a token. Request a fresh reset link.
          </p>
          <Button asChild className="w-full">
            <Link to="/forgot-password">Request reset link</Link>
          </Button>
        </div>
      ) : successMessage ? (
        <div className="space-y-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border border-[var(--success-border)] bg-[var(--success-soft)] text-[var(--success)]">
            <IconCheck className="h-5 w-5" stroke={2} aria-hidden="true" />
          </div>
          <p className="text-[14px] text-[var(--text-primary)]">{successMessage}</p>
          <Button asChild className="w-full">
            <Link to="/sign-in">Continue to sign in</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="reset-new-password">New password</Label>
            <PasswordInput
              id="reset-new-password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              error={Boolean(errors.newPassword)}
              className="mt-1.5"
              {...register("newPassword")}
            />

            <div className="mt-2 grid grid-cols-4 gap-1" aria-hidden="true">
              {[1, 2, 3, 4].map((segment) => (
                <span
                  key={segment}
                  className="h-1 rounded-full transition-colors duration-150"
                  style={{
                    backgroundColor:
                      strength.score >= segment
                        ? strength.score >= 3
                          ? "var(--success)"
                          : strength.score === 2
                            ? "var(--warning)"
                            : "var(--danger)"
                        : "var(--border)",
                  }}
                />
              ))}
            </div>

            {errors.newPassword ? (
              <p role="alert" className="mt-1.5 text-[12px] text-[var(--danger)]">
                {errors.newPassword.message}
              </p>
            ) : (
              <p className="mt-1.5 text-[12px] text-[var(--text-secondary)]">
                {strength.label}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="reset-confirm-password">Confirm new password</Label>
            <PasswordInput
              id="reset-confirm-password"
              autoComplete="new-password"
              placeholder="Re-enter your new password"
              error={Boolean(errors.confirmPassword)}
              className="mt-1.5"
              {...register("confirmPassword")}
            />
            {errors.confirmPassword && (
              <p role="alert" className="mt-1.5 text-[12px] text-[var(--danger)]">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {serverError && (
            <div
              role="alert"
              className="rounded-[8px] border border-[#fecaca] bg-[var(--danger-soft)] px-3 py-2.5 text-[13px] text-[var(--danger)]"
            >
              <p>{serverError}</p>
              <Link
                to="/forgot-password"
                className="mt-1.5 inline-block font-medium underline underline-offset-4"
              >
                Request a new reset link
              </Link>
            </div>
          )}

          <Button type="submit" className="w-full" loading={isSubmitting}>
            {isSubmitting ? "Updating password..." : "Update password"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
