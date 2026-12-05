import { Component, type ErrorInfo, type ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorPage({ message, onRetry }: ErrorPageProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-4 py-16 text-center">
      <Logo to="/" imgClassName="h-8" />
      <p className="mt-10 font-mono text-[12px] font-medium uppercase tracking-wider text-[var(--danger)]">
        Error
      </p>
      <h1 className="mt-2 text-[32px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-[14px] text-[var(--text-secondary)]">
        {message || "An unexpected error occurred while rendering this view."}
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            if (onRetry) {
              onRetry();
            } else {
              window.location.reload();
            }
          }}
        >
          Reload page
        </Button>
        <Button asChild>
          <a href="/">Go home</a>
        </Button>
      </div>
    </div>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage?: string;
}

export class AppErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorPage
          message={this.state.errorMessage}
          onRetry={() => {
            this.setState({ hasError: false, errorMessage: undefined });
            window.location.reload();
          }}
        />
      );
    }
    return this.props.children;
  }
}
