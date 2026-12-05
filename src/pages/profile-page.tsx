import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, RefreshCw } from "lucide-react";
import { getErrorMessage } from "@/api/errors";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/use-auth";
import { ChangePasswordForm } from "@/features/profile/change-password-form";
import { useUserProfileQuery } from "@/features/profile/use-user";
import { useDocumentTitle } from "@/hooks/use-document-title";

export function ProfilePage() {
  useDocumentTitle("Profile");
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  const { data: profile, isLoading, isError, error, refetch, isFetching } = useUserProfileQuery();
  const account = profile ?? user;

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await logout();
      navigate("/sign-in", { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <AppShell title="Profile">
      <div className="max-w-2xl space-y-6">
        {/* Account details */}
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>
              Details loaded from your Quitly profile.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {isLoading && !account ? (
              <div className="space-y-3">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-5 w-32" />
              </div>
            ) : isError && !account ? (
              <div className="space-y-3">
                <p role="alert" className="text-[14px] text-[var(--danger)]">
                  {getErrorMessage(error, "Unable to load profile details.")}
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  loading={isFetching}
                  onClick={() => refetch()}
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry
                </Button>
              </div>
            ) : (
              <dl className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
                <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <dt className="text-[13px] font-medium text-[var(--text-secondary)]">Email</dt>
                  <dd className="break-all font-mono text-[13px] text-[var(--text-primary)]">
                    {account?.email || "Unavailable"}
                  </dd>
                </div>

                {account?.id !== undefined && account?.id !== null && (
                  <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <dt className="text-[13px] font-medium text-[var(--text-secondary)]">
                      Account ID
                    </dt>
                    <dd className="break-all font-mono text-[13px] text-[var(--text-primary)]">
                      {String(account.id)}
                    </dd>
                  </div>
                )}

                {account?.provider && (
                  <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <dt className="text-[13px] font-medium text-[var(--text-secondary)]">
                      Provider
                    </dt>
                    <dd className="text-[13px] capitalize text-[var(--text-primary)]">
                      {account.provider}
                    </dd>
                  </div>
                )}

                {account?.emailVerified !== undefined && (
                  <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <dt className="text-[13px] font-medium text-[var(--text-secondary)]">
                      Verification
                    </dt>
                    <dd>
                      <Badge variant={account.emailVerified ? "success" : "warning"}>
                        {account.emailVerified ? "Verified" : "Unverified"}
                      </Badge>
                    </dd>
                  </div>
                )}
              </dl>
            )}
          </CardContent>
        </Card>

        {/* Password management (omitted for Google OAuth accounts) */}
        {account?.provider?.toLowerCase() === "google" ? (
          <Card>
            <CardHeader>
              <CardTitle>Authentication</CardTitle>
              <CardDescription>
                You sign in with Google. No Quitly password is required for your account.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <ChangePasswordForm />
        )}

        {/* Session / Sign out */}
        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                Session
              </h3>
              <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
                Sign out of Quitly on this browser.
              </p>
            </div>

            <Button
              type="button"
              variant="secondary"
              loading={signingOut}
              onClick={handleSignOut}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {signingOut ? "Signing out..." : "Sign out"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
