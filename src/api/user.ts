import { apiClient } from "./client";
import type { ApiResponse, UserProfile } from "./types";

function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function extractEmailFromJwt(token: string | null | undefined): string | null {
  if (!token) return null;
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded)) as Record<string, unknown>;

    const candidate = payload.email ?? payload.sub ?? payload.username;
    if (typeof candidate === "string" && looksLikeEmail(candidate)) {
      return candidate.trim();
    }
  } catch {
    return null;
  }
  return null;
}

export async function getUserProfile(fallbackEmail?: string | null): Promise<UserProfile> {
  const response = await apiClient.get("/user/profile");
  const body = response.data as ApiResponse<unknown> | UserProfile | string;

  const candidate =
    body && typeof body === "object" && "data" in body && body.data !== undefined && body.data !== null
      ? body.data
      : body;

  if (typeof candidate === "string" && looksLikeEmail(candidate)) {
    return { email: candidate.trim() };
  }

  if (candidate && typeof candidate === "object") {
    const record = candidate as Record<string, unknown>;
    const rawEmail =
      (typeof record.email === "string" && record.email.trim()) ||
      (typeof record.username === "string" && looksLikeEmail(record.username) ? record.username.trim() : "") ||
      (fallbackEmail?.trim() ?? "");

    if (rawEmail) {
      return {
        id: (record.id ?? record.userId ?? null) as string | number | null,
        email: rawEmail,
        provider: typeof record.provider === "string" ? record.provider : undefined,
        emailVerified: typeof record.emailVerified === "boolean" ? record.emailVerified : undefined,
        isPremium: typeof record.isPremium === "boolean" ? record.isPremium : undefined,
        createdAt: typeof record.createdAt === "string" ? record.createdAt : undefined,
      };
    }
  }

  if (fallbackEmail && fallbackEmail.trim()) {
    return { email: fallbackEmail.trim() };
  }

  throw new Error("Invalid user profile response.");
}
