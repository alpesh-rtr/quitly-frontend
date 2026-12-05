import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { refreshSession, signIn } from "@/api/auth";
import { normalizeApiError } from "@/api/errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/features/auth/use-auth";
import { AuthShell } from "@/features/auth/auth-shell";
import { AuthDivider, GoogleButton } from "@/features/auth/google-button";
import { PasswordInput } from "@/features/auth/password-input";
import { useDocumentTitle } from "@/hooks/use-document-title";

const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

type SignInValues = z.infer<typeof signInSchema>;

export function SignInPage() {
  useDocumentTitle("Sign in");
  const navigate = useNavigate();
  const location = useLocation();
  const { refreshUser } = useAuth();
  const [serverError, setServerError] = useState<{
    message: string;
    isUnverified?: boolean;
  } | null>(null);

  const fromPath =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || "/app/dashboard";

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const currentEmail = useWatch({ control, name: "email" }) ?? "";

  const onSubmit = async (values: SignInValues) => {
    setServerError(null);
    try {
      const cleanEmail = values.email.trim();
      let session = await signIn({
        email: cleanEmail,
        password: values.password,
      });
      if (!session.accessToken && !session.token) {
        try {
          const refreshed = await refreshSession();
          session = { ...session, ...refreshed };
        } catch {
          // Sign-in may use session cookies without a separate accessToken body.
        }
      }
      await refreshUser(session.email ?? cleanEmail, session.id ?? session.userId ?? null);
      navigate(fromPath, { replace: true });
    } catch (err) {
      const normalized = normalizeApiError(
        err,
        "Incorrect email or password. Check your details and try again."
      );
      const isUnverified =
        normalized.status === 403 ||
        /verif|not verified|unverified|confirm your email/i.test(normalized.message);

      setServerError({
        message: isUnverified
          ? "Your email address is not verified yet. Open the verification link sent to your inbox before signing in."
          : normalized.status === 401
            ? "Incorrect email or password. Try again or reset your password."
            : normalized.message,
        isUnverified,
      });
    }
  };

  return (
    <AuthShell
      title="Sign in to Quitly"
      description="Enter your credentials to access your links."
      footer={
        <>
          New to Quitly?{" "}
          <Link to="/sign-up" className="font-medium text-[var(--accent)] hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <GoogleButton label="Continue with Google" />
      <AuthDivider />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="signin-email">Email</Label>
          <Input
            id="signin-email"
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
          <div className="flex items-center justify-between">
            <Label htmlFor="signin-password">Password</Label>
            <Link
              to="/forgot-password"
              className="text-[12px] font-medium text-[var(--accent)] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="signin-password"
            autoComplete="current-password"
            placeholder="Your password"
            error={Boolean(errors.password)}
            className="mt-1.5"
            {...register("password")}
          />
          {errors.password && (
            <p role="alert" className="mt-1.5 text-[12px] text-[var(--danger)]">
              {errors.password.message}
            </p>
          )}
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-[8px] border px-3 py-2.5 text-[13px]"
            style={{
              borderColor: serverError.isUnverified ? "#fde68a" : "#fecaca",
              backgroundColor: serverError.isUnverified
                ? "var(--warning-soft)"
                : "var(--danger-soft)",
              color: serverError.isUnverified ? "var(--warning)" : "var(--danger)",
            }}
          >
            <p>{serverError.message}</p>
            {serverError.isUnverified && (
              <Link
                to={
                  currentEmail.trim()
                    ? `/check-email?email=${encodeURIComponent(currentEmail.trim())}`
                    : "/check-email"
                }
                className="mt-1.5 inline-block font-medium underline underline-offset-4"
              >
                Open verification instructions
              </Link>
            )}
          </div>
        )}

        <Button type="submit" className="w-full" loading={isSubmitting}>
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>
    </AuthShell>
  );
}
