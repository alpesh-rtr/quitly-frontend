import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { refreshSession, signOut as apiSignOut } from "@/api/auth";
import { getAccessToken, registerUnauthorizedHandler, setAccessToken } from "@/api/client";
import { extractEmailFromJwt, getUserProfile } from "@/api/user";
import type { UserProfile } from "@/api/types";
import { AuthContext } from "./auth-context-value";
import { OAUTH_PENDING_KEY } from "./google-button";

// Refresh proactively every 5 minutes (safely before the 15-minute refresh token window expires).
const PROACTIVE_REFRESH_INTERVAL_MS = 5 * 60 * 1000;

interface BootstrapResult {
  user: UserProfile | null;
  oauthPending: boolean;
}

// Prevents duplicate refresh requests during React StrictMode mount/unmount/remount.
let bootstrapPromise: Promise<BootstrapResult> | null = null;

function consumeTokenFromUrl(): string | null {
  try {
    const url = new URL(window.location.href);
    const queryToken = url.searchParams.get("token") ?? url.searchParams.get("accessToken");
    const hashParams = new URLSearchParams(url.hash.replace(/^#/, ""));
    const hashToken = hashParams.get("token") ?? hashParams.get("accessToken");
    const token = queryToken || hashToken;

    if (token) {
      url.searchParams.delete("token");
      url.searchParams.delete("accessToken");
      if (hashToken) {
        hashParams.delete("token");
        hashParams.delete("accessToken");
        const nextHash = hashParams.toString();
        url.hash = nextHash ? `#${nextHash}` : "";
      }
      window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
      return token;
    }
  } catch {
    return null;
  }
  return null;
}

function isOAuthPending(): boolean {
  try {
    return sessionStorage.getItem(OAUTH_PENDING_KEY) === "1";
  } catch {
    return false;
  }
}

function clearOAuthPending(): void {
  try {
    sessionStorage.removeItem(OAUTH_PENDING_KEY);
  } catch {
    // Ignore storage errors.
  }
}

async function runBootstrapAuth(): Promise<BootstrapResult> {
  const urlToken = consumeTokenFromUrl();
  const oauthPending = isOAuthPending();
  if (urlToken) {
    setAccessToken(urlToken);
  }

  try {
    const session = await refreshSession();
    const token = session.accessToken ?? session.token ?? getAccessToken();
    const email = session.email ?? extractEmailFromJwt(token);

    if (email) {
      return {
        user: {
          id: session.id ?? session.userId ?? null,
          email,
        },
        oauthPending,
      };
    }

    if (token) {
      const profile = await getUserProfile(null);
      return { user: profile, oauthPending };
    }
  } catch {
    // Missing, invalid, or expired refreshToken cookie -> unauthenticated.
  }

  setAccessToken(null);
  return { user: null, oauthPending };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  useEffect(() => {
    navigateRef.current = navigate;
  }, [navigate]);
  const lastRefreshAtRef = useRef<number>(0);

  const refreshUser = useCallback(
    async (
      fallbackEmail?: string | null,
      fallbackId?: string | number | null
    ): Promise<UserProfile> => {
      const jwtEmail = extractEmailFromJwt(getAccessToken());
      const resolvedFallback = fallbackEmail ?? jwtEmail;

      try {
        const profile = await getUserProfile(resolvedFallback);
        const merged: UserProfile = {
          ...profile,
          id: profile.id ?? fallbackId ?? null,
        };
        lastRefreshAtRef.current = Date.now();
        setUser(merged);
        return merged;
      } catch (err) {
        if (resolvedFallback) {
          const minimal: UserProfile = {
            id: fallbackId ?? null,
            email: resolvedFallback,
          };
          lastRefreshAtRef.current = Date.now();
          setUser(minimal);
          return minimal;
        }
        throw err;
      }
    },
    []
  );

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setAccessToken(null);
      setUser(null);
      queryClient.clear();
    });

    return () => {
      registerUnauthorizedHandler(null);
    };
  }, [queryClient]);

  // Run ONCE on mount (never on route changes — useNavigate() in BrowserRouter changes identity on navigation!).
  useEffect(() => {
    let active = true;

    if (!bootstrapPromise) {
      bootstrapPromise = runBootstrapAuth().finally(() => {
        window.setTimeout(() => {
          bootstrapPromise = null;
        }, 1000);
      });
    }

    bootstrapPromise.then((result) => {
      if (!active) return;

      clearOAuthPending();

      if (result.user) {
        lastRefreshAtRef.current = Date.now();
        setUser(result.user);
        if (result.oauthPending && window.location.pathname === "/") {
          navigateRef.current("/app/dashboard", { replace: true });
        }
      } else {
        setAccessToken(null);
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  // Keep user logged in across the 15-minute refresh token expiry window
  useEffect(() => {
    if (!user) return;

    const runKeepAlive = async () => {
      try {
        const session = await refreshSession();
        lastRefreshAtRef.current = Date.now();
        if (session.email || session.id) {
          setUser((prev) =>
            prev
              ? {
                  ...prev,
                  id: session.id ?? session.userId ?? prev.id,
                  email: session.email ?? prev.email,
                }
              : session.email
                ? { id: session.id ?? session.userId ?? null, email: session.email }
                : prev
          );
        }
      } catch {
        // Keep the current in-memory access token active until an API request receives 401
        // and reactive refresh in client.ts handles session expiry.
      }
    };

    const intervalId = window.setInterval(runKeepAlive, PROACTIVE_REFRESH_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      const elapsed = Date.now() - lastRefreshAtRef.current;
      if (elapsed >= PROACTIVE_REFRESH_INTERVAL_MS) {
        void runKeepAlive();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [user]);

  const logout = useCallback(async () => {
    bootstrapPromise = null;
    clearOAuthPending();
    try {
      await apiSignOut();
    } finally {
      setAccessToken(null);
      setUser(null);
      queryClient.clear();
    }
  }, [queryClient]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
