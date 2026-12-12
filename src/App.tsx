import { Navigate, Route, Routes } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/features/auth/auth-context";
import { ProtectedRoute, PublicOnlyRoute } from "@/features/auth/route-guards";
import { queryClient } from "@/lib/query-client";
import { AppErrorBoundary } from "@/pages/error-page";
import { LandingPage } from "@/pages/landing-page";
import { FeaturesPage } from "@/pages/features-page";
import { FaqsPage } from "@/pages/faqs-page";
import { SignUpPage } from "@/pages/sign-up-page";
import { SignInPage } from "@/pages/sign-in-page";
import { CheckEmailPage } from "@/pages/check-email-page";
import { ForgotPasswordPage } from "@/pages/forgot-password-page";
import { ResetPasswordPage } from "@/pages/reset-password-page";
import { DashboardPage } from "@/pages/dashboard-page";
import { LinksPage } from "@/pages/links-page";
import { ProfilePage } from "@/pages/profile-page";
import { NotFoundPage } from "@/pages/not-found-page";

export function App() {
  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider delayDuration={250}>
          <AuthProvider>
            <Routes>
              {/* Public marketing */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/faqs" element={<FaqsPage />} />
              <Route path="/faq" element={<Navigate to="/faqs" replace />} />

              {/* Public-only auth routes */}
              <Route element={<PublicOnlyRoute />}>
                <Route path="/sign-up" element={<SignUpPage />} />
                <Route path="/sign-in" element={<SignInPage />} />
                <Route path="/check-email" element={<CheckEmailPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              </Route>

              {/* Token-driven password reset route */}
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Protected app workspace */}
              <Route element={<ProtectedRoute />}>
                <Route path="/app" element={<Navigate to="/app/dashboard" replace />} />
                <Route path="/app/dashboard" element={<DashboardPage />} />
                <Route path="/app/links" element={<LinksPage />} />
                <Route path="/app/profile" element={<ProfilePage />} />
              </Route>

              {/* Legacy & OAuth callback redirects */}
              <Route path="/login" element={<Navigate to="/sign-in" replace />} />
              <Route path="/signup" element={<Navigate to="/sign-up" replace />} />
              <Route path="/email-sent" element={<Navigate to="/check-email" replace />} />
              <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
              <Route path="/oauth2/redirect" element={<Navigate to="/app/dashboard" replace />} />
              <Route path="/oauth2/callback" element={<Navigate to="/app/dashboard" replace />} />

              {/* 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            <Toaster />
          </AuthProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}

export default App;
