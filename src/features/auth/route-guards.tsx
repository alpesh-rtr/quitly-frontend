import { Navigate, Outlet, useLocation } from "react-router-dom";
import { IconLoader2 } from "@tabler/icons-react";
import { useAuth } from "./use-auth";

function FullPageAuthLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4">
      <div className="flex items-center gap-2.5 text-[14px] text-[var(--text-secondary)]">
        <IconLoader2 className="h-4 w-4 animate-spin text-[var(--primary)]" stroke={1.75} aria-hidden="true" />
        <span>Checking session...</span>
      </div>
    </div>
  );
}

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <FullPageAuthLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/sign-in" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <FullPageAuthLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to="/app/dashboard" replace />;
  }

  return <Outlet />;
}
