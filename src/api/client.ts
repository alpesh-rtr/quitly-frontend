import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL } from "@/lib/env";
import type { ApiResponse } from "./types";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

/**
 * Short-lived access token kept in memory only (never stored in localStorage).
 * Long-lived refreshToken is managed by the backend as an HttpOnly cookie.
 */
let accessToken: string | null = null;
let onUnauthorizedHandler: (() => void) | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function registerUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorizedHandler = handler;
}

const PUBLIC_AUTH_PATHS = [
  "/auth/v1/sign-in",
  "/auth/v1/sign-up",
  "/auth/v1/sign-out",
  "/auth/v1/forgot-password",
  "/auth/v1/update-password",
  "/auth/v1/refresh",
];

function isPublicAuthPath(url: string): boolean {
  return PUBLIC_AUTH_PATHS.some((path) => url.includes(path));
}

function isHtmlPayload(data: unknown): boolean {
  return typeof data === "string" && /<!doctype html|<html/i.test(data);
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  // Spring controllers may return HttpStatus.FOUND (302) with a JSON ApiResponse body.
  validateStatus: (status) => (status >= 200 && status < 300) || status === 302,
});

apiClient.interceptors.request.use((config) => {
  const url = config.url ?? "";

  if (url.includes("/refresh") || isPublicAuthPath(url)) {
    if (config.headers && "Authorization" in config.headers) {
      delete config.headers.Authorization;
    }
    return config;
  }

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

function extractTokenFromRefresh(payload: unknown): string | null {
  if (typeof payload === "string" && payload.split(".").length === 3) {
    return payload.trim();
  }
  if (!payload || typeof payload !== "object") return null;
  const wrapped = payload as ApiResponse<unknown> & Record<string, unknown>;
  if (typeof wrapped.data === "string" && wrapped.data.split(".").length === 3) {
    return wrapped.data.trim();
  }
  const inner =
    wrapped.data && typeof wrapped.data === "object"
      ? (wrapped.data as Record<string, unknown>)
      : wrapped;
  return (
    (inner.accessToken as string | undefined) ??
    (inner.access_token as string | undefined) ??
    (inner.token as string | undefined) ??
    (inner.jwt as string | undefined) ??
    null
  );
}

async function handleUnauthorized(originalRequest: RetryableRequestConfig | undefined) {
  const requestUrl = originalRequest?.url ?? "";

  if (!originalRequest || originalRequest._retry || isPublicAuthPath(requestUrl)) {
    return Promise.reject(
      new AxiosError("Unauthorized", "ERR_UNAUTHORIZED", originalRequest)
    );
  }

  originalRequest._retry = true;

  try {
    if (!refreshPromise) {
      refreshPromise = apiClient
        .get("/auth/v1/refresh")
        .then((response) => {
          const nextToken = extractTokenFromRefresh(response.data);
          setAccessToken(nextToken);
          return nextToken;
        })
        .finally(() => {
          refreshPromise = null;
        });
    }

    const nextToken = await refreshPromise;

    if (nextToken) {
      originalRequest.headers.Authorization = `Bearer ${nextToken}`;
    }

    return apiClient(originalRequest);
  } catch (refreshError) {
    setAccessToken(null);
    onUnauthorizedHandler?.();
    return Promise.reject(refreshError);
  }
}

apiClient.interceptors.response.use(
  async (response) => {
    // If Spring Security redirected an unauthenticated API request to an HTML login page,
    // treat it as 401 so refresh/auth handling runs instead of parsing HTML as JSON.
    if (isHtmlPayload(response.data)) {
      return handleUnauthorized(response.config as RetryableRequestConfig);
    }
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (error.response?.status !== 401) {
      return Promise.reject(error);
    }

    return handleUnauthorized(originalRequest);
  }
);
