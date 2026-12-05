import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { updateLoggedInPassword } from "@/api/auth";
import { normalizeApiError } from "@/api/errors";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/features/auth/password-input";

const changePasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters."),
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

export function ChangePasswordForm() {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: ChangePasswordValues) => {
    setServerError(null);
    try {
      const message = await updateLoggedInPassword({
        newPassword: values.newPassword,
      });
      toast.success(message);
      reset();
    } catch (err) {
      const normalized = normalizeApiError(
        err,
        "Unable to update password. Please try again."
      );
      setServerError(normalized.message);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Change password</CardTitle>
        <CardDescription>
          Choose a strong password of at least 8 characters for your account.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="max-w-md space-y-4" noValidate>
          <div>
            <Label htmlFor="profile-new-password">New password</Label>
            <PasswordInput
              id="profile-new-password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              error={Boolean(errors.newPassword)}
              className="mt-1.5"
              {...register("newPassword")}
            />
            {errors.newPassword && (
              <p role="alert" className="mt-1.5 text-[12px] text-[var(--danger)]">
                {errors.newPassword.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="profile-confirm-password">Confirm new password</Label>
            <PasswordInput
              id="profile-confirm-password"
              autoComplete="new-password"
              placeholder="Re-enter new password"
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
            <p
              role="alert"
              className="rounded-[8px] border border-[#fecaca] bg-[var(--danger-soft)] px-3 py-2 text-[13px] text-[var(--danger)]"
            >
              {serverError}
            </p>
          )}

          <Button type="submit" loading={isSubmitting}>
            {isSubmitting ? "Updating..." : "Update password"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
