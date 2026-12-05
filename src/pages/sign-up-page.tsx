import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { refreshSession, signUp } from "@/api/auth";
import { normalizeApiError } from "@/api/errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/features/auth/use-auth";
import { AuthShell } from "@/features/auth/auth-shell";
import { AuthDivider, GoogleButton } from "@/features/auth/google-button";
import { PasswordInput } from "@/features/auth/password-input";
import { getPasswordStrength, passwordFieldSchema } from "@/features/auth/password-validation";
import { useDocumentTitle } from "@/hooks/use-document-title";

const signUpSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .email("Enter a valid email address."),
  password: passwordFieldSchema,
});

type SignUpValues = z.infer<typeof signUpSchema>;

export function SignUpPage() {
  useDocumentTitle("Sign up");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const prefilledUrl = searchParams.get("url");

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const passwordValue = useWatch({ control, name: "password" }) ?? "";
  const strength = useMemo(() => getPasswordStrength(passwordValue), [passwordValue]);

  const onSubmit = async (values: SignUpValues) => {
    setServerError(null);
    const cleanEmail = values.email.trim();
    try {
      const signUpSession = await signUp({ email: cleanEmail, password: values.password });

      // Automatically log in via the refreshToken cookie set by /auth/v1/sign-up.
      try {
        const refreshed = await refreshSession();
        await refreshUser(refreshed.email ?? signUpSession.email ?? cleanEmail);
        navigate(
          prefilledUrl ? `/app/dashboard?url=${encodeURIComponent(prefilledUrl)}` : "/app/dashboard",
          { replace: true }
        );
        return;
      } catch {
        // If backend returned a direct session token/email without needing /refresh, enter dashboard.
        if (signUpSession.accessToken || signUpSession.email) {
          await refreshUser(signUpSession.email ?? cleanEmail);
          navigate(
            prefilledUrl ? `/app/dashboard?url=${encodeURIComponent(prefilledUrl)}` : "/app/dashboard",
            { replace: true }
          );
          return;
        }
        // Otherwise, email verification is required before signing in.
        navigate(`/check-email?email=${encodeURIComponent(cleanEmail)}`, { replace: true });
      }
    } catch (err) {
      const normalized = normalizeApiError(
        err,
        "We could not create your account. Please try again."
      );
      if (normalized.fieldErrors?.email) {
        setError("email", { message: normalized.fieldErrors.email });
      }
      if (normalized.fieldErrors?.password) {
        setError("password", { message: normalized.fieldErrors.password });
      }
      if (!normalized.fieldErrors) {
        setServerError(normalized.message);
      }
    }
  };

  return (
    <AuthShell
      title="Create your account"
      description={
        prefilledUrl
          ? "Create an account to shorten and manage your link."
          : "Start shortening and managing your links in seconds."
      }
      footer={
        <>
          Already have an account?{" "}
          <Link to="/sign-in" className="font-medium text-[var(--accent)] hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <GoogleButton label="Continue with Google" />
      <AuthDivider />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="signup-email">Email</Label>
          <Input
            id="signup-email"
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

        <div>
          <Label htmlFor="signup-password">Password</Label>
          <PasswordInput
            id="signup-password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            error={Boolean(errors.password)}
            className="mt-1.5"
            {...register("password")}
          />

          {/* Strength meter */}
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

          {errors.password ? (
            <p role="alert" className="mt-1.5 text-[12px] text-[var(--danger)]">
              {errors.password.message}
            </p>
          ) : (
            <p className="mt-1.5 text-[12px] text-[var(--text-secondary)]">{strength.label}</p>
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
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthShell>
  );
}
